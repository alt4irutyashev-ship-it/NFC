// Card storage: Supabase (PostgREST) when configured, otherwise a local JSON file.
const fs = require("fs");
const path = require("path");

const clean = (v) => String(v || "").replace(/\s+/g, "").replace(/^["'`]+|["'`]+$/g, "");
const SB_URL = clean(process.env.SUPABASE_URL).replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const SB_KEY = clean(process.env.SUPABASE_SERVICE_KEY).replace(/^Bearer/i, "");

/* Safe description of the configured key: never the key itself. */
function keyInfo() {
  const urlRef = (SB_URL.match(/^https:\/\/([a-z0-9]+)\.supabase\.co$/i) || [])[1] || "";
  const info = { url_ok: !!urlRef, url_project: urlRef || SB_URL.slice(0, 40), key_length: SB_KEY.length };
  if (SB_KEY.startsWith("sb_secret_")) info.key_type = "secret (новый, подходит)";
  else if (SB_KEY.startsWith("sb_publishable_")) info.key_type = "publishable (НЕ подходит, нужен secret)";
  else if (SB_KEY.startsWith("eyJ")) {
    try {
      const p = JSON.parse(Buffer.from(SB_KEY.split(".")[1], "base64url").toString());
      info.key_type = p.role === "service_role" ? "service_role (подходит)" : "role=" + p.role + " (НЕ подходит, нужен service_role)";
      info.key_project = p.ref || "?";
      info.same_project = !!urlRef && p.ref === urlRef;
    } catch { info.key_type = "похож на JWT, но не читается (ключ скопирован не целиком?)"; }
  } else info.key_type = SB_KEY ? "неизвестный формат (это не API-ключ Supabase?)" : "пусто";
  return info;
}
function keyAdvice() {
  const i = keyInfo();
  const out = ["Тип ключа: " + i.key_type + "."];
  if (!i.url_ok) out.push("SUPABASE_URL не похож на https://xxxx.supabase.co.");
  if (i.key_project && i.url_ok && !i.same_project) out.push("Ключ от проекта " + i.key_project + ", а адрес от проекта " + i.url_project + ": они должны совпадать.");
  return " " + out.join(" ");
}

function hint(msg, detail) {
  const e = new Error(msg + (detail ? " Ответ: " + String(detail).slice(0, 300) : ""));
  e.expose = true;
  return e;
}

function supabaseStore() {
  const base = SB_URL + "/rest/v1/cards";
  // Legacy service_role keys are JWTs (eyJ...) and also go in Authorization.
  // New secret keys (sb_secret_...) are not JWTs and must be sent only as apikey.
  const headers = { apikey: SB_KEY, "Content-Type": "application/json" };
  if (SB_KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + SB_KEY;
  async function call(url, init = {}) {
    let res;
    try {
      res = await fetch(url, { ...init, headers: { ...headers, ...(init.headers || {}) } });
    } catch (e) {
      throw hint("Не удалось связаться с Supabase. Проверьте SUPABASE_URL (вида https://xxxx.supabase.co).", e.message);
    }
    if (!res.ok) {
      const body = await res.text();
      if (res.status === 404 || /PGRST205|42P01|does not exist|schema cache/i.test(body))
        throw hint("В Supabase нет таблицы cards. Выполните supabase/schema.sql в SQL Editor.", body);
      if (/42501|permission denied/i.test(body))
        throw hint("Ключ подходит, но у него нет прав на таблицу cards. В Supabase → SQL Editor выполните: grant usage on schema public to service_role; grant select, insert, update, delete on table public.cards to service_role;", body);
      if (res.status === 401 || res.status === 403 || /row-level security|Invalid API key|JWT/i.test(body))
        throw hint("Supabase не принял ключ." + keyAdvice() + " Нужен ключ service_role или sb_secret_ из того же проекта, что и SUPABASE_URL.", body);
      throw hint("Supabase вернул ошибку " + res.status + ".", body);
    }
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  return {
    kind: "supabase",
    async get(slug) {
      const rows = await call(base + "?slug=eq." + encodeURIComponent(slug) + "&select=slug,template,data");
      return rows[0] || null;
    },
    async list() {
      return call(base + "?select=slug,template,updated_at,name:data->>name&order=updated_at.desc");
    },
    async save(card) {
      const row = { slug: card.slug, template: card.template, data: card.data, updated_at: new Date().toISOString() };
      const rows = await call(base + "?on_conflict=slug", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=representation" },
        body: JSON.stringify(row)
      });
      return rows[0];
    },
    async remove(slug) {
      await call(base + "?slug=eq." + encodeURIComponent(slug), { method: "DELETE" });
    }
  };
}

function fileStore() {
  const file = process.env.DATA_FILE || path.join(__dirname, "..", "data", "cards.json");
  const read = () => { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return {}; } };
  const write = (all) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(all, null, 2)); };
  return {
    kind: "file",
    async get(slug) { return read()[slug] || null; },
    async list() {
      return Object.values(read())
        .map((c) => ({ slug: c.slug, template: c.template, updated_at: c.updated_at, name: c.data && c.data.name }))
        .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    },
    async save(card) {
      const all = read();
      all[card.slug] = { ...card, updated_at: new Date().toISOString() };
      write(all);
      return all[card.slug];
    },
    async remove(slug) { const all = read(); delete all[slug]; write(all); }
  };
}

module.exports = SB_URL && SB_KEY ? supabaseStore() : fileStore();
module.exports.keyInfo = keyInfo;
