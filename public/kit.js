/* Shared by the admin and the owner's edit page: image upload helpers and the link preview picture. */
(function () {
function loadImage(file) {
  return new Promise(function (resolve, reject) {
    var fr = new FileReader();
    fr.onload = function () { var im = new Image(); im.onload = function () { resolve({ im: im, url: fr.result }); }; im.onerror = reject; im.src = fr.result; };
    fr.onerror = reject; fr.readAsDataURL(file);
  });
}
function scaled(im, max) {
  var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
  var tw = Math.max(1, Math.round(w * k)), th = Math.max(1, Math.round(h * k));
  var src = im, cw = w, ch = h;
  while (cw / 2 >= tw && ch / 2 >= th) {          // halve step by step for a clean downscale
    var c2 = document.createElement("canvas"); c2.width = Math.round(cw / 2); c2.height = Math.round(ch / 2);
    var g2 = c2.getContext("2d"); g2.imageSmoothingQuality = "high"; g2.drawImage(src, 0, 0, c2.width, c2.height);
    src = c2; cw = c2.width; ch = c2.height;
  }
  var c = document.createElement("canvas"); c.width = tw; c.height = th;
  var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, tw, th);
  return c;
}
function encode(c, alpha, q) {
  if (alpha) {
    var webp = c.toDataURL("image/webp", q);
    if (/^data:image\/webp/.test(webp)) { var png = c.toDataURL("image/png"); return png.length <= webp.length * 1.15 ? png : webp; }
    return c.toDataURL("image/png");
  }
  return c.toDataURL("image/jpeg", q);
}
function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ""; }).join("").toUpperCase() || "?"; }
function cssColor(v, fb) {
  var el = document.createElement("i"); el.style.color = fb; el.style.color = v; document.body.appendChild(el);
  var c = getComputedStyle(el).color; el.remove(); return c;
}
function rgbOf(c) { var m = /(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(c) || [0, 255, 255, 255]; return [+m[1], +m[2], +m[3]]; }
function lumOf(c) { var r = rgbOf(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]; }
function imgEl(src) { return new Promise(function (res) { if (!src) return res(null); var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
function wrapText(g, text, maxW, maxLines) {
  var words = String(text || "").split(/\s+/).filter(Boolean), lines = [], cur = "";
  words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += "…"; }
  return lines;
}
function makeOg(d, o) {
  var st = o.stage, cs = getComputedStyle(st), h1 = st.querySelector("h1");
  var fam = h1 ? getComputedStyle(h1).fontFamily : cs.fontFamily, body = cs.fontFamily;
  var acc = cssColor(cs.getPropertyValue("--acc").trim(), "#2f5bea"), page = cs.backgroundColor;
  var t = o.tpl || {};
  if (t.corp) acc = cssColor(d.company.c1 || "#1d3fa8", "#1d3fa8");
  var bg = lumOf(page) < 0.25 ? page : acc, fg = lumOf(bg) > 0.45 ? "#14181f" : "#ffffff";
  var fonts = document.fonts ? Promise.all([document.fonts.load("800 60px " + fam, d.name), document.fonts.load("500 30px " + body, d.role || "a")]).catch(function () {}) : Promise.resolve();
  var logoSrc = d.company.logo_full || (t.preset === "halyk" ? "/static/brand/halyk-full.png" : "");
  return Promise.all([fonts, imgEl(d.photo), imgEl(logoSrc)]).then(function (r) {
    var W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
    var g = c.getContext("2d"), ph = r[1], logo = r[2], x0 = 0;
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = fg === "#ffffff" ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.05)";
    g.beginPath(); g.arc(W - 40, -40, 300, 0, 7); g.fill();
    if (ph) {
      var S = 630, k = Math.max(S / ph.naturalWidth, S / ph.naturalHeight), w = ph.naturalWidth * k, hh = ph.naturalHeight * k;
      g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip();
      if (d.photo_cut) { g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, 0, S, S); }
      g.drawImage(ph, (S - w) / 2, d.photo_cut ? S - hh : Math.min(0, (S - hh) * 0.25), w, hh); g.restore();
      x0 = S;
    } else {
      g.fillStyle = fg === "#ffffff" ? "rgba(255,255,255,.16)" : "rgba(0,0,0,.08)";
      g.beginPath(); g.arc(190, 315, 130, 0, 7); g.fill();
      g.fillStyle = fg; g.font = "800 96px " + fam; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(initials(d.name), 190, 320); g.textAlign = "left"; x0 = 380;
    }
    var pad = 60, x = x0 + pad, maxW = W - x - pad, y = 150;
    if (logo) { var lh = 64, lw = Math.min(maxW, logo.naturalWidth * lh / logo.naturalHeight); g.drawImage(logo, x, 60, lw, lw * logo.naturalHeight / logo.naturalWidth); y = 200; }
    g.textBaseline = "alphabetic"; g.fillStyle = fg;
    var size = 64; g.font = "800 " + size + "px " + fam;
    var lines = wrapText(g, d.name, maxW, 3);
    while (lines.some(function (l) { return g.measureText(l).width > maxW; }) && size > 40) { size -= 4; g.font = "800 " + size + "px " + fam; lines = wrapText(g, d.name, maxW, 3); }
    lines.forEach(function (l) { y += size * 1.08; g.fillText(l, x, y); });
    y += 26;
    g.globalAlpha = 0.86; g.font = "600 30px " + body;
    wrapText(g, d.role, maxW, 2).forEach(function (l) { y += 40; g.fillText(l, x, y); });
    var sub = [d.company.name || d.dept, d.city].filter(Boolean).join(" · ");
    g.globalAlpha = 0.7; g.font = "500 26px " + body;
    if (sub) wrapText(g, sub, maxW, 1).forEach(function (l) { y += 44; g.fillText(l, x, y); });
    g.globalAlpha = 0.6; g.font = "600 24px " + body;
    g.fillText(String(o.link || "").replace(/^https?:\/\//, "").slice(0, 48), x, H - 56);
    g.globalAlpha = 1;
    var q = 0.86, out = c.toDataURL("image/jpeg", q);
    while (out.length > 390000 && q > 0.5) { q -= 0.08; out = c.toDataURL("image/jpeg", q); }
    return out.length <= 390000 ? out : "";
  }).catch(function () { return ""; });
}

window.KIT = { loadImage: loadImage, scaled: scaled, encode: encode, makeOg: makeOg };
})();
