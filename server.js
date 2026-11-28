const express = require("express");
const crypto = require("crypto");
const path = require("path");
const store = require("./lib/store");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const PUBLIC_URL = (process.env.PUBLIC_URL || "").replace(/\/$/, "");
const QR_LIB = "/static/qrcode.js";
const RESERVED = new Set(["admin", "api", "static", "favicon.ico", "robots.txt", "health"]);
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;

if (!ADMIN_PASSWORD) console.warn("ADMIN_PASSWORD is not set: the admin page will refuse every request.");
console.log("Storage:", store.kind);

app.disable("x-powered-by");
app.use(express.json({ limit: "16mb" }));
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
const hex = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : "");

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
    company: { name: str(co.name, 80), logo_full: img(co.logo_full), logo_mark: img(co.logo_mark), c1: hex(co.c1), c2: hex(co.c2) }
  };
  // Constructor settings (all optional; unknown values are dropped).
  const cu = d.custom || {}, pick = (v, list) => (list.includes(v) ? v : "");
  data.custom = {
    intro: pick(cu.intro, ["none", "stack", "blur", "zoom", "slide", "flip", "nfc", "curtain", "ink", "ring", "wipe", "bars", "counter", "type", "dots", "logo"]),
    layout: pick(cu.layout, ["list", "frame", "bento", "hero", "photo", "cwave", "chead", "cbadge"]),
    bg: pick(cu.bg, ["solid", "gradient", "pattern", "mesh", "grid", "photo"]), bg1: hex(cu.bg1), bg2: hex(cu.bg2),
    accent: hex(cu.accent), font: pick(cu.font, Object.keys(FONT_CSS)), fontb: pick(cu.fontb, Object.keys(FONT_CSS)),
    icons: pick(cu.icons, ["accent", "mono"]),
    photo: pick(cu.photo, ["circle", "square", "left", "xl", "big", "bg", "none"]),
    logo: pick(cu.logo, ["left", "center", "right", "bottom", "none"]),
    shape: pick(cu.shape, ["soft", "pill", "square", "cards", "outline", "shadow"]),
    icshape: pick(cu.icshape, ["round", "square", "plain", "outline"]),
    bar: pick(cu.bar, ["bottom", "inline"]), barBtns: pick(cu.barBtns, ["call", "wa"]), save: pick(cu.save, ["on", "off"]),
    labels: pick(cu.labels, ["short"]), align: pick(cu.align, ["left", "center"]), frame: pick(cu.frame, ["ring", "shadow"]),
    order: Array.isArray(cu.order) ? cu.order.filter((k, i, a) => ["wa", "gis", "ig", "tt", "mail"].includes(k) && a.indexOf(k) === i) : []
  };
  if (data.email && !data.email.includes("@")) data.email = "";
  if (!data.name) throw new Error("Укажите имя");
  return { slug, template, data };
}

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
    await store.save(card);
    if (req.body.original && req.body.original !== card.slug) await store.remove(req.body.original);
    res.json({ ok: true, url: baseUrl(req) + "/" + card.slug });
  } catch (e) { next(e); }
});
app.delete("/api/cards/:slug", requireAdmin, async (req, res, next) => {
  try { await store.remove(req.params.slug); res.json({ ok: true }); } catch (e) { next(e); }
});

/* ---------- Pages ---------- */
app.get("/health", (req, res) => res.send("ok"));
// Setup check (admin only): storage type and key format, never the key itself.
app.get("/api/diag", requireAdmin, (req, res) => res.json({ storage: store.kind, ...(store.kind === "supabase" ? store.keyInfo() : {}) }));
app.get("/", (req, res) => res.redirect("/admin"));
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "public", "admin.html")));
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
    const card = await store.get(slug);
    if (!card) return res.status(404).send(notFound());
    const url = baseUrl(req) + "/" + slug;
    const payload = JSON.stringify({ ...card.data, template: card.template }).replace(/</g, "\\u003c");
    const d = card.data;
    res.set("Cache-Control", "public, max-age=60");
    res.send(`<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(d.name)}${d.role ? " · " + esc(d.role) : ""}</title>
<meta name="description" content="${esc([d.role, d.city].filter(Boolean).join(", "))}">
<meta property="og:title" content="${esc(d.name)}"><meta property="og:description" content="${esc(d.role)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="${esc(fontLink(d.custom))}">
<link rel="stylesheet" href="/static/card.css?v=12">
</head><body>
<main id="stage" class="stage"></main>
<script src="/static/card.js?v=12"></script>
<script>NFC.render(document.getElementById("stage"), ${payload}, {url: ${JSON.stringify(url)}, onBg: function (c) { document.body.style.background = c; }});</script>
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
