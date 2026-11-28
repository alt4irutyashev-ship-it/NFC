// Card storage: Supabase (PostgREST) when configured, otherwise a local JSON file.
const fs = require("fs");
const path = require("path");

const SB_URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const SB_KEY = process.env.SUPABASE_SERVICE_KEY || "";

function supabaseStore() {
  const base = SB_URL + "/rest/v1/cards";
  const headers = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json" };
  async function call(url, init = {}) {
    const res = await fetch(url, { ...init, headers: { ...headers, ...(init.headers || {}) } });
    if (!res.ok) throw new Error("Supabase " + res.status + ": " + (await res.text()));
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
