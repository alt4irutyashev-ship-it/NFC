const express = require("express");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const zlib = require("zlib");
const store = require("./lib/store");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const PUBLIC_URL = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
const QR_LIB = "/static/qrcode.js";
const RESERVED = new Set(["admin", "api", "static", "favicon.ico", "robots.txt", "health", "e", "m", "sw", "manifest"]);
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

if (!ADMIN_PASSWORD) console.warn("ADMIN_PASSWORD is not set: the admin page will refuse every request.");
console.log("Storage:", store.kind);

app.disable("x-powered-by");
app.use(express.json({ limit: "32mb" }));
// Scripts and styles: gzip once in memory (about 3x smaller on the phone). Versioned links (?v=) are cached for a year,
// so a returning visitor opens a card without downloading anything again.
const gzCache = new Map();
app.get(/^\/static\/[\w-]+\.(js|css)$/, (req, res, next) => {
  const file = path.join(__dirname, "public", path.basename(req.path));
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return next();
    const key = file + ":" + st.mtimeMs;
    let e = gzCache.get(key);
    if (!e) {
      const raw = fs.readFileSync(file);
      e = { raw, gz: zlib.gzipSync(raw, { level: 9 }), etag: '"' + st.size.toString(36) + "-" + Math.round(st.mtimeMs).toString(36) + '"' };
      for (const k of gzCache.keys()) if (k.startsWith(file + ":")) gzCache.delete(k);
      gzCache.set(key, e);
    }
    res.type(path.extname(file));
    res.set("Vary", "Accept-Encoding");
    res.set("ETag", e.etag);
    res.set("Cache-Control", req.query.v ? "public, max-age=31536000, immutable" : "no-cache");
    if (req.fresh) return res.status(304).end();
    if (/\bgzip\b/.test(req.headers["accept-encoding"] || "")) { res.set("Content-Encoding", "gzip"); return res.end(e.gz); }
    res.end(e.raw);
  });
});
app.use("/static", express.static(path.join(__dirname, "public"), { maxAge: 0 }));
app.get("/static/qrcode.js", (req, res) => res.sendFile(require.resolve("qrcode-generator/qrcode.js")));

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const baseUrl = (req) => PUBLIC_URL || req.protocol + "://" + req.get("host");

function requireAdmin(req, res, next) {
  let raw = String(req.get("x-admin-key") || "");
  try { raw = decodeURIComponent(raw); } catch { raw = ""; }
  const given = Buffer.from(raw);
  const want = Buffer.from(ADMIN_PASSWORD);
  if (!ADMIN_PASSWORD || given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return res.status(401).json({ error: "Неверный пароль" });
  }
  next();
}

// Google Fonts families per constructor font (all checked for Kazakh, Russian and English letters).
const FONT_CSS = {
  manrope: "Manrope:wght@400;500;700;800", unbounded: "Unbounded:wght@400;600;700", rubik: "Rubik:wght@400;500;700;800",
  playfair: "Playfair+Display:wght@600;700", mono: "JetBrains+Mono:wght@400;600", montserrat: "Montserrat:wght@400;500;700;800",
  inter: "Inter:wght@400;500;700;800", golos: "Golos+Text:wght@400;500;700;800", onest: "Onest:wght@400;500;700;800",
  raleway: "Raleway:wght@400;500;700;800", nunito: "Nunito:wght@400;600;800", comfortaa: "Comfortaa:wght@500;700",
  oswald: "Oswald:wght@400;500;600", exo: "Exo+2:wght@400;600;800", tektur: "Tektur:wght@400;600;800", lora: "Lora:wght@500;700",
  ptserif: "PT+Serif:wght@400;700", cormorant: "Cormorant+Garamond:wght@500;700", prata: "Prata", yeseva: "Yeseva+One",
  philosopher: "Philosopher:wght@400;700", plexmono: "IBM+Plex+Mono:wght@400;600"
};
// Base set used by the templates, plus full-coverage fallbacks for Kazakh (Onest, Montserrat, Playfair, IBM Plex Mono).
const FONT_BASE = ["manrope", "unbounded", "rubik", "comfortaa", "mono", "playfair", "onest", "montserrat", "plexmono"];
function fontLink(cu) {
  const keys = new Set(FONT_BASE);
  if (cu && FONT_CSS[cu.font]) keys.add(cu.font);
  if (cu && FONT_CSS[cu.fontb]) keys.add(cu.fontb);
  return "https://fonts.googleapis.com/css2?" + [...keys].map((k) => "family=" + FONT_CSS[k]).concat(["family=Playfair:wght@600;700"]).join("&") + "&display=swap";
}
const str = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const img = (v) => (typeof v === "string" && /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(v) && v.length < 5_000_000 ? v : "");
const imgSm = (v) => (typeof v === "string" && /^data:image\/(png|jpeg);base64,/i.test(v) && v.length < 400_000 ? v : "");
const vid = (v) => (typeof v === "string" && /^data:video\/(mp4|webm|quicktime);base64,/i.test(v) && v.length < 6_200_000 ? v : "");
const pdf = (v) => (typeof v === "string" && /^data:application\/pdf;base64,/.test(v) && v.length < 4_500_000 ? v : "");
const text = (v, max) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, max) : "");
const LINK_TYPES = ["site", "telegram", "pay", "doc", "menu", "youtube", "link"];
const hex = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "");

// Size sliders are stored as whole percents ("115"); 100 or anything out of range means "as in the template".
function pct(v, min, max) { const n = Math.round(Number(v)); return Number.isFinite(n) && n !== 100 && n >= min && n <= max ? String(n) : ""; }

function cleanCard(body) {
  const slug = str(body.slug, 40).toLowerCase();
  if (!SLUG_RE.test(slug)) throw new Error("Ссылка: только латиница, цифры и дефис, от 1 до 40 символов");
  if (RESERVED.has(slug)) throw new Error("Адрес /" + slug + " занят системой, выберите другой");
  const template = /^[a-z0-9-]{2,30}$/.test(String(body.template || "")) ? body.template : "minimal";
  const d = body.data || {};
  const co = d.company || {};
  const data = {
    name: str(d.name, 80), role: str(d.role, 120), dept: str(d.dept, 160), city: str(d.city, 60),
    addr: str(d.addr, 160), tag: str(d.tag, 60), phone: str(d.phone, 30), whatsapp: str(d.whatsapp, 30),
    gis: /^https?:\/\//i.test(str(d.gis, 400)) ? str(d.gis, 400) : "",
    instagram: str(d.instagram, 120), tiktok: str(d.tiktok, 120), email: /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(str(d.email, 120)) ? str(d.email, 120) : "", photo: img(d.photo), photo_sm: img(d.photo) ? imgSm(d.photo_sm) : "", photo_cut: !!d.photo_cut && !!img(d.photo),
    company: { name: str(co.name, 80), logo_full: img(co.logo_full), logo_mark: img(co.logo_mark), c1: hex(co.c1), c2: hex(co.c2) },
    video: vid(d.video), og: imgSm(d.og),
    about: text(d.about, 600), hours: text(d.hours, 300)
  };
  // Own buttons: up to 6, each with a type, a title and an https link (or a PDF file for the price list).
  const ids = new Set();
  data.links = (Array.isArray(d.links) ? d.links : []).slice(0, 6).map((l) => {
    l = l || {};
    let id = /^c[0-5]$/.test(l.id) && !ids.has(l.id) ? l.id : "";
    for (let n = 0; !id && n < 6; n++) if (!ids.has("c" + n)) id = "c" + n;
    const type = LINK_TYPES.includes(l.type) ? l.type : "link";
    const file = type === "doc" ? pdf(l.file) : "";
    let url = str(l.url, 400);
    if (type === "telegram" && /^@?[a-z0-9_]{4,32}$/i.test(url)) url = "https://t.me/" + url.replace(/^@/, "");
    if (/^(t\.me|wa\.me|kaspi\.kz|www\.)/i.test(url) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(url)) url = "https://" + url;
    if (!/^https?:\/\/[^\s<>"']+$/i.test(url)) url = "";
    if (!url && !file) return null;
    ids.add(id);
    return { id, type, title: str(l.title, 40), url: file ? "" : url, file };
  }).filter(Boolean);
  data.gallery = (Array.isArray(d.gallery) ? d.gallery : []).map((g) => (typeof g === "string" && g.length < 1_500_000 ? img(g) : "")).filter(Boolean).slice(0, 6);
  data.reviews = (Array.isArray(d.reviews) ? d.reviews : []).slice(0, 5).map((r) => ({ name: str((r || {}).name, 60), text: text((r || {}).text, 400) })).filter((r) => r.text);
  // Translations of the person's own texts for the language switch.
  const tr = d.tr || {};
  data.tr = {};
  for (const lg of ["kz", "en", "ru"]) {
    const x = tr[lg] || {}, o = { role: str(x.role, 120), dept: str(x.dept, 160), city: str(x.city, 60), about: text(x.about, 600), hours: text(x.hours, 300) };
    if (Object.values(o).some(Boolean)) data.tr[lg] = o;
  }
  // Constructor settings (all optional; unknown values are dropped).
  const cu = d.custom || {}, pick = (v, list) => (list.includes(v) ? v : "");
  data.custom = {
    intro: pick(cu.intro, ["none", "stack", "blur", "zoom", "slide", "flip", "reveal", "nfc", "curtain", "ink", "ring", "wipe", "bars", "counter", "type", "letters", "dots", "logo", "swarm", "orbit", "galaxy"]),
    layout: pick(cu.layout, ["list", "frame", "bento", "hero", "photo", "cwave", "chead", "cbadge"]),
    bg: pick(cu.bg, ["solid", "gradient", "pattern", "mesh", "grid", "photo"]), bg1: hex(cu.bg1), bg2: hex(cu.bg2),
    accent: hex(cu.accent), font: pick(cu.font, Object.keys(FONT_CSS)), fontb: pick(cu.fontb, Object.keys(FONT_CSS)),
    icons: pick(cu.icons, ["accent", "mono", "brand"]), tsize: pick(cu.tsize, ["l", "m", "s", "xs"]),
    photo: pick(cu.photo, ["avatar", "left", "big", "half", "card", "bg", "none", "circle", "square", "xl"]),
    pshape: pick(cu.pshape, ["circle", "rounded", "square", "arch", "blob", "hex"]), psize: pick(cu.psize, ["s", "m", "l", "xl"]),
    icsize: pick(cu.icsize, ["s", "m", "l"]), logoanim: pick(cu.logoanim, ["appear", "float", "shine", "pulse", "glow", "swing", "coin", "orbit"]),
    logo: pick(cu.logo, ["left", "center", "right", "phl", "phc", "bottom", "none"]),
    shape: pick(cu.shape, ["soft", "pill", "square", "cards", "outline", "shadow"]),
    icshape: pick(cu.icshape, ["round", "square", "squircle", "soft", "gradient", "raised", "glass", "badge", "hex", "plain", "outline"]),
    bar: pick(cu.bar, ["bottom", "inline"]), barBtns: pick(cu.barBtns, ["call", "wa"]), save: pick(cu.save, ["on", "off"]),
    labels: pick(cu.labels, ["short"]), align: pick(cu.align, ["left", "center"]), frame: pick(cu.frame, ["ring", "shadow", "story", "glow"]),
    anim: pick(cu.anim, ["none", "blobs", "aurora", "particles", "waves", "stars", "bokeh", "petals", "snow", "newyear", "orbits", "stream"]),
    zn: pct(cu.zn, 70, 160), zt: pct(cu.zt, 85, 130), zi: pct(cu.zi, 70, 160), zl: pct(cu.zl, 50, 200), zp: pct(cu.zp, 70, 150),
    dark: pick(cu.dark, ["auto", "on"]), lang: pick(cu.lang, ["ru", "kz", "en"]), langsw: pick(cu.langsw, ["on"]),
    order: Array.isArray(cu.order) ? cu.order.filter((k, i, a) => /^(wa|gis|ig|tt|mail|c[0-5])$/.test(k) && a.indexOf(k) === i) : []
  };
  if (data.email && !data.email.includes("@")) data.email = "";
  if (!data.name) throw new Error("Укажите имя");
  return { slug, template, data };
}

/* ---------- Media: photos, video, logos, gallery and PDFs are served as files, not inside the page ---------- */
// Small in-memory cache so a card with a video is not fetched from the database for every byte range.
const cache = new Map();
async function cachedCard(slug) {
  const hit = cache.get(slug);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit;
  const card = await store.get(slug);
  if (!card) return null;
  const entry = { card, at: Date.now(), files: new Map(), hashes: new Map() };
  cache.set(slug, entry);
  while (cache.size > 12) cache.delete(cache.keys().next().value);
  return entry;
}
const dropCache = (slug) => slug && cache.delete(String(slug).toLowerCase());
function mediaValue(d, f) {
  if (["photo", "photo_sm", "video", "og"].includes(f)) return d[f];
  if (f === "logo_full" || f === "logo_mark") return (d.company || {})[f];
  let m = /^g([0-5])$/.exec(f);
  if (m) return (d.gallery || [])[+m[1]];
  m = /^f([0-5])$/.exec(f);
  if (m) { const l = (d.links || []).find((x) => x.id === "c" + m[1]); return l && l.file; }
  return "";
}
function mediaUrl(entry, slug, f) {
  const v = mediaValue(entry.card.data, f);
  if (!v || !/^data:/.test(v)) return v || "";
  if (!entry.hashes.has(f)) entry.hashes.set(f, crypto.createHash("sha1").update(v).digest("hex").slice(0, 10));
  return "/m/" + slug + "/" + f + "?h=" + entry.hashes.get(f);
}
// What the public page gets: the same data, but files are links (the page loads fast, images load in parallel).
function publicData(entry, slug) {
  const d = entry.card.data, u = (f) => mediaUrl(entry, slug, f);
  const out = { ...d, photo: u("photo"), video: u("video"), photo_sm: undefined, og: undefined, edit: undefined,
    company: { ...(d.company || {}), logo_full: u("logo_full"), logo_mark: u("logo_mark") },
    gallery: (d.gallery || []).map((g, i) => u("g" + i)),
    links: (d.links || []).map((l) => ({ id: l.id, type: l.type, title: l.title, url: l.file ? u("f" + l.id.slice(1)) : l.url })) };
  return { ...out, template: entry.card.template };
}
app.get("/m/:slug/:field", async (req, res, next) => {
  const slug = String(req.params.slug).toLowerCase(), f = String(req.params.field);
  if (!SLUG_RE.test(slug) || !/^[a-z0-9_]{1,12}$/.test(f)) return res.status(404).end();
  try {
    const entry = await cachedCard(slug);
    if (!entry) return res.status(404).end();
    let file = entry.files.get(f);
    if (!file) {
      const m = /^data:([a-z0-9.+/-]+);base64,(.+)$/is.exec(mediaValue(entry.card.data, f) || "");
      if (!m) return res.status(404).end();
      let type = m[1].toLowerCase();
      if (type === "video/quicktime") type = "video/mp4";   // iPhone .mov with H.264 plays as mp4 on Android too
      file = { type, buf: Buffer.from(m[2], "base64") };
      entry.files.set(f, file);
    }
    res.set("Content-Type", file.type);
    res.set("Cache-Control", req.query.h ? "public, max-age=31536000, immutable" : "public, max-age=300");
    res.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Accept-Ranges", "bytes");
    if (file.type === "application/pdf") res.set("Content-Disposition", 'inline; filename="' + slug + '.pdf"');
    const size = file.buf.length, r = /^bytes=(\d*)-(\d*)$/.exec(req.get("range") || "");
    if (r && (r[1] || r[2])) {
      // Video on iPhone is streamed in byte ranges.
      const start = r[1] ? +r[1] : Math.max(0, size - +r[2]), end = r[1] && r[2] ? Math.min(+r[2], size - 1) : size - 1;
      if (start >= size || start > end) { res.set("Content-Range", "bytes */" + size); return res.status(416).end(); }
      res.status(206).set("Content-Range", "bytes " + start + "-" + end + "/" + size).set("Content-Length", String(end - start + 1));
      return res.end(file.buf.subarray(start, end + 1));
    }
    res.set("Content-Length", String(size));
    res.end(file.buf);
  } catch (e) { next(e); }
});

/* ---------- Admin API ---------- */
app.get("/api/cards", requireAdmin, async (req, res, next) => {
  try { res.json({ cards: await store.list(), base: baseUrl(req) }); } catch (e) { next(e); }
});
app.get("/api/cards/:slug", requireAdmin, async (req, res, next) => {
  try { const c = await store.get(req.params.slug); c ? res.json(c) : res.status(404).json({ error: "Не найдено" }); } catch (e) { next(e); }
});
app.post("/api/cards", requireAdmin, async (req, res, next) => {
  let card;
  try { card = cleanCard(req.body || {}); } catch (e) { return res.status(400).json({ error: e.message }); }
  try {
    const existing = await store.get(card.slug);
    if (existing && req.body.original !== card.slug) return res.status(409).json({ error: "Ссылка /" + card.slug + " уже занята" });
    // An open edit link for the owner survives the admin's own saves.
    if (existing && existing.data && existing.data.edit && req.body.original === card.slug) card.data.edit = existing.data.edit;
    await store.save(card);
    dropCache(card.slug); dropCache(req.body.original);
    if (req.body.original && req.body.original !== card.slug) await store.remove(req.body.original);
    res.json({ ok: true, url: baseUrl(req) + "/" + card.slug });
  } catch (e) { next(e); }
});
app.delete("/api/cards/:slug", requireAdmin, async (req, res, next) => {
  try { await store.remove(req.params.slug); dropCache(req.params.slug); res.json({ ok: true }); } catch (e) { next(e); }
});

/* ---------- Edit link for the card owner ----------
   The admin makes a link /e/<slug>.<secret>. Only a hash of the secret is stored. The owner can change texts, contacts
   and photos (not the design); after one save, or when the time runs out, the link stops working. */
const tokenHash = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const SELF_FIELDS = ["name", "role", "dept", "city", "addr", "tag", "phone", "whatsapp", "gis", "instagram", "tiktok", "email",
  "about", "hours", "photo", "photo_sm", "photo_cut", "video", "og", "links", "gallery", "reviews", "tr"];
async function selfCard(token) {
  const m = /^([a-z0-9-]{1,40})\.([A-Za-z0-9_-]{20,64})$/.exec(String(token || ""));
  if (!m) return null;
  const card = await store.get(m[1]);
  const e = card && card.data && card.data.edit;
  if (!e || !e.h || !(e.exp > Date.now())) return null;
  const a = Buffer.from(tokenHash(m[2])), b = Buffer.from(String(e.h));
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? card : null;
}
app.post("/api/cards/:slug/edit-link", requireAdmin, async (req, res, next) => {
  try {
    const card = await store.get(String(req.params.slug).toLowerCase());
    if (!card) return res.status(404).json({ error: "Сначала сохраните визитку" });
    const days = [1, 3, 7, 30].includes(+(req.body || {}).days) ? +req.body.days : 7;
    const secret = crypto.randomBytes(18).toString("base64url");
    card.data.edit = { h: tokenHash(secret), exp: Date.now() + days * 86400000 };
    await store.save(card); dropCache(card.slug);
    res.json({ url: baseUrl(req) + "/e/" + card.slug + "." + secret, exp: card.data.edit.exp });
  } catch (e) { next(e); }
});
app.delete("/api/cards/:slug/edit-link", requireAdmin, async (req, res, next) => {
  try {
    const card = await store.get(String(req.params.slug).toLowerCase());
    if (card && card.data.edit) { delete card.data.edit; await store.save(card); dropCache(card.slug); }
    res.json({ ok: true });
  } catch (e) { next(e); }
});
const GONE = "Ссылка для правки больше не работает: её уже использовали, срок вышел или её отозвали. Попросите новую.";
app.get("/api/self/:token", async (req, res, next) => {
  try {
    const card = await selfCard(req.params.token);
    if (!card) return res.status(410).json({ error: GONE });
    const { edit, ...data } = card.data;
    res.set("Cache-Control", "no-store");
    res.json({ slug: card.slug, template: card.template, data, exp: edit.exp, url: baseUrl(req) + "/" + card.slug });
  } catch (e) { next(e); }
});
app.post("/api/self/:token", async (req, res, next) => {
  try {
    const card = await selfCard(req.params.token);
    if (!card) return res.status(410).json({ error: GONE });
    const body = (req.body && req.body.data) || {}, merged = { ...card.data };
    for (const f of SELF_FIELDS) if (Object.prototype.hasOwnProperty.call(body, f)) merged[f] = body[f];
    delete merged.edit;
    let clean;
    try { clean = cleanCard({ slug: card.slug, template: card.template, data: merged }); } catch (e) { return res.status(400).json({ error: e.message }); }
    await store.save(clean); dropCache(card.slug);
    res.json({ ok: true, url: baseUrl(req) + "/" + card.slug });
  } catch (e) { next(e); }
});

/* ---------- Pages ---------- */
app.get("/health", (req, res) => res.send("ok"));
// Setup check (admin only): storage type and key format, never the key itself.
app.get("/api/diag", requireAdmin, (req, res) => res.json({ storage: store.kind, ...(store.kind === "supabase" ? store.keyInfo() : {}) }));
app.get("/", (req, res) => res.redirect("/admin"));
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
app.get("/e/:token", (req, res) => { res.set("Cache-Control", "no-store"); res.set("Referrer-Policy", "no-referrer"); res.set("X-Robots-Tag", "noindex"); res.sendFile(path.join(__dirname, "public", "edit.html")); });
// Admin as a phone app: manifest + service worker must live at the site root to cover /admin.
app.get("/sw.js", (req, res) => { res.set("Cache-Control", "no-cache"); res.set("Service-Worker-Allowed", "/"); res.sendFile(path.join(__dirname, "public", "sw.js")); });
app.get("/manifest.webmanifest", (req, res) => { res.type("application/manifest+json"); res.sendFile(path.join(__dirname, "public", "manifest.webmanifest")); });

/* "Save contact": a vCard the phone opens straight into its address book. */
app.get("/:slug.vcf", async (req, res, next) => {
  const slug = String(req.params.slug).toLowerCase();
  if (!SLUG_RE.test(slug)) return res.status(404).end();
  try {
    const card = await store.get(slug);
    if (!card) return res.status(404).end();
    const d = card.data, v = (x) => String(x || "").replace(/([,;\\])/g, "\\$1").replace(/\r?\n/g, " ");
    const parts = String(d.name || "").trim().split(/\s+/);
    const tel = String(d.phone || "").replace(/[^\d+]/g, "");
    const lines = ["BEGIN:VCARD", "VERSION:3.0",
      "N:" + v(parts.slice(1).join(" ")) + ";" + v(parts[0]) + ";;;", "FN:" + v(d.name)];
    if (d.role) lines.push("TITLE:" + v(d.role));
    const org = (d.company && d.company.name) || "";
    if (org) lines.push("ORG:" + v(org));
    if (tel) lines.push("TEL;TYPE=CELL:" + tel);
    if (d.email) lines.push("EMAIL;TYPE=WORK:" + v(d.email));
    if (d.addr || d.city) lines.push("ADR;TYPE=WORK:;;" + v(d.addr) + ";" + v(d.city) + ";;;");
    lines.push("URL:" + baseUrl(req) + "/" + slug);
    const m = /^data:image\/(jpeg|png);base64,(.+)$/.exec(d.photo_sm || d.photo || "");
    if (m && m[2].length < 400000) lines.push("PHOTO;ENCODING=b;TYPE=" + m[1].toUpperCase() + ":" + m[2]);
    lines.push("END:VCARD");
    res.set("Content-Type", "text/vcard; charset=utf-8");
    res.set("Content-Disposition", 'attachment; filename="' + slug + '.vcf"');
    res.send(lines.join("\r\n"));
  } catch (e) { next(e); }
});

app.get("/:slug", async (req, res, next) => {
  const slug = String(req.params.slug).toLowerCase();
  if (!SLUG_RE.test(slug)) return res.status(404).send(notFound());
  try {
    const entry = await cachedCard(slug);
    if (!entry) return res.status(404).send(notFound());
    const card = entry.card, base = baseUrl(req), url = base + "/" + slug;
    const payload = JSON.stringify(publicData(entry, slug)).replace(/</g, "\\u003c");
    const d = card.data, cu = d.custom || {};
    // Link preview in WhatsApp / Telegram: picture with photo and name made in the admin, else the photo or the logo.
    const ogImg = mediaUrl(entry, slug, "og") || mediaUrl(entry, slug, "photo_sm") || mediaUrl(entry, slug, "logo_full");
    const ogDesc = [d.role, (d.company || {}).name || d.dept, d.city].filter(Boolean).join(" · ");
    const lang = cu.lang === "kz" ? "kk" : cu.lang === "en" ? "en" : "ru";
    res.set("Cache-Control", "public, max-age=60");
    res.send(`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(d.name)}${d.role ? " · " + esc(d.role) : ""}</title>
<meta name="description" content="${esc([d.role, d.city].filter(Boolean).join(", "))}">
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="profile"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(d.name)}"><meta property="og:description" content="${esc(ogDesc)}">
${ogImg ? `<meta property="og:image" content="${esc(/^\//.test(ogImg) ? base + ogImg : ogImg)}">${d.og ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : ""}<meta name="twitter:card" content="${d.og ? "summary_large_image" : "summary"}">` : ""}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="${esc(fontLink(d.custom))}">
<link rel="stylesheet" href="/static/card.css?v=22">
</head><body>
<main id="stage" class="stage"></main>
<script src="/static/card.js?v=22"></script>
<script>NFC.render(document.getElementById("stage"), ${payload}, {url: ${JSON.stringify(url)}, onBg: function (c) { document.body.style.background = c; var m = document.querySelector("meta[name=theme-color]"); if (m) m.content = c; }});</script>
</body></html>`);
  } catch (e) { next(e); }
});

function notFound() {
  return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Визитка не найдена</title></head>
<body style="font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f3f5f8;color:#151a24"><p>Такой визитки нет. Проверьте ссылку.</p></body></html>`;
}

app.use((err, req, res, next) => {
  console.error(err);
  // Admin API: show the real cause so setup problems are easy to fix. Public pages stay generic.
  if (req.path.startsWith("/api/")) return res.status(500).json({ error: err.expose ? err.message : "Ошибка сервера: " + err.message });
  res.status(500).send("Ошибка сервера. Попробуйте ещё раз.");
});

app.listen(PORT, () => console.log("NFC cards on http://localhost:" + PORT));
