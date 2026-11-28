/* NFC card renderer: shared by the public card page and the admin preview. */
(function () {
  var SPRITE = "<svg aria-hidden=\"true\" width=\"0\" height=\"0\">\n  <symbol id=\"i-phone\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.570a1 1 0 0 1-.25 1z\"/></symbol>\n  <symbol id=\"i-wa\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8s-.39-.12-.56.12-.64.8-.78.97-.29.18-.54.06a6.7 6.7 0 0 1-3.3-2.9c-.25-.43.25-.4.71-1.330a.45.45 0 0 0-.02-.42c-.06-.12-.56-1.34-.76-1.84s-.4-.42-.56-.43h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.86 4.86 0 0 0 1.02 2.58 11.1 11.1 0 0 0 4.25 3.75c1.58.68 2.2.74 2.990.62a2.55 2.55 0 0 0 1.68-1.18 2.08 2.08 0 0 0 .14-1.18c-.06-.1-.23-.16-.48-.28z\"/></symbol>\n  <symbol id=\"i-pin\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z\"/></symbol>\n  <symbol id=\"i-ig\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" d=\"M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"17.3\" cy=\"6.7\" r=\"1.2\" fill=\"currentColor\"/></symbol>\n  <symbol id=\"i-tt\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M16.6 3c.4 2.2 1.9 3.8 4.2 4v3.1a7.4 7.4 0 0 1-4.1-1.3v6.4A5.8 5.8 0 1 1 11 9.4v3.2a2.7 2.7 0 1 0 2.5 2.7V3z\"/></symbol>\n  <symbol id=\"i-user\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0M19 3v4m-2-2h4\"/></symbol><symbol id=\"i-chev\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"m9 6 6 6-6 6\"/></symbol>\n  <symbol id=\"i-orn\" viewBox=\"0 0 120 24\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M0 12h38M82 12h38\"/><path d=\"M60 4c-4 0-7 3-7 6 0 2 1.5 3.5 3.5 3.5S60 12 60 10c0 2 1.5 3.5 3.5 3.5S67 12 67 10c0-3-3-6-7-6z\"/><path d=\"M53 10c-3 0-6 1.5-8 4 2 .5 4 0 5.5-1.5M67 10c3 0 6 1.5 8 4-2 .5-4 0-5.5-1.5\"/><path d=\"M60 13.5V20m-3 0h6\"/></g></symbol>\n</svg>";

  var TEMPLATES = [
    { id: "minimal", n: "Минимал", L: "list" },
    { id: "oyu", n: "Ою", L: "frame", orn: 1 },
    { id: "tiles", n: "Плитки", L: "bento" },
    { id: "graphite", n: "Графит", L: "list" },
    { id: "pastel", n: "Пастель", L: "bento" },
    { id: "step", n: "Небо", L: "hero" },
    { id: "neon", n: "Неон", L: "frame" },
    { id: "cwave", n: "Корп. Волна", L: "cwave", corp: 1 },
    { id: "chead", n: "Корп. Шапка", L: "chead", corp: 1 },
    { id: "cbadge", n: "Корп. Бейдж", L: "cbadge", corp: 1 },
    { id: "cover", n: "Обложка", L: "photo", ph: 1 },
    { id: "cinema", n: "Кино", L: "photo", ph: 1 },
    { id: "glass", n: "Стекло", L: "photo", ph: 1 },
    { id: "sunset", n: "Закат", L: "photo", ph: 1 },
    { id: "mono", n: "Монохром", L: "photo", ph: 1 },
    { id: "duo", n: "Дуотон", L: "photo", ph: 1 },
    { id: "sheet", n: "Лист", L: "photo", ph: 1 },
    { id: "ccover", n: "Корп. Обложка", L: "photo", ph: 1, corp: 1 },
    { id: "csheet", n: "Корп. Лист", L: "photo", ph: 1, corp: 1 },
    { id: "cglass", n: "Корп. Стекло", L: "photo", ph: 1, corp: 1 }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }
  function safeImg(u) { return /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(u || "") || /^https:\/\//i.test(u || "") ? u : ""; }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function handle(s) { s = String(s || "").trim().replace(/^https?:\/\/[^/]+\//i, "").replace(/\/.*$/, "").replace(/^@/, ""); return s; }
  function initials(name) { return String(name || "").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase(); }
  function hexOk(c) { return /^#[0-9a-f]{6}$/i.test(c || "") ? c : ""; }
  function darken(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var f = function (x) { return ("0" + Math.round(x * (1 - k)).toString(16)).slice(-2); };
    return "#" + f(r) + f(g) + f(b);
  }

  /* Contrast helpers: company colours are user-chosen, so text/icon colours are derived from them. */
  function lum(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  // Prefer white text (brand look); switch to dark only when white would be hard to read.
  function onColor(bg) { return contrast(bg, "#ffffff") >= 3 ? "#ffffff" : "#14231d"; }
  function ink(c1, c2) {
    if (contrast(c1, "#ffffff") >= 4.5) return c1;
    if (contrast(c2, "#ffffff") >= 4.5) return c2;
    for (var k = 0.1; k < 1; k += 0.05) { var d = darken(c1, k); if (contrast(d, "#ffffff") >= 4.5) return d; }
    return "#14231d";
  }
  function corpTokens(el, c1, c2) {
    var on1 = onColor(c1), deep = ink(c1, c2);
    el.style.setProperty("--c1", c1);
    el.style.setProperty("--c2", c2);
    el.style.setProperty("--on-c1", on1);
    el.style.setProperty("--on-c2", onColor(c2));
    el.style.setProperty("--c1-deep", deep);
    el.style.setProperty("--c1-ink", deep);
    el.style.setProperty("--c2-on-c1", contrast(c2, c1) >= 2.5 ? c2 : on1);
  }

  function I(id, s) { s = s || 22; return '<svg width="' + s + '" height="' + s + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }

  /* Normalise raw card data into what templates use. */
  function model(d, url) {
    var phoneDigits = digits(d.phone);
    var p = {
      name: esc(d.name), role: esc(d.role), dept: esc(d.dept || ""), city: esc(d.city || ""),
      addr: esc(d.addr || ""), tag: esc(d.tag || ""), phone: esc(d.phone || ""),
      tel: phoneDigits ? "+" + phoneDigits : "",
      ini: esc(initials(d.name)), photo: safeImg(d.photo), cut: !!d.photo_cut,
      first: esc(String(d.name || "").trim().split(/\s+/)[0] || ""), waDigits: digits(d.whatsapp || d.phone),
      url: url, short: esc(url.replace(/^https?:\/\//, ""))
    };
    p.links = [];
    var wa = digits(d.whatsapp || d.phone);
    if (wa) p.links.push({ k: "wa", t: "WhatsApp", s: "Написать", sub: esc(d.whatsapp || d.phone), h: "https://wa.me/" + wa });
    var gis = safeUrl(d.gis);
    if (gis) p.links.push({ k: "gis", icon: "pin", t: "2GIS", s: "Как доехать", sub: p.addr || "Открыть на карте", h: gis });
    var ig = handle(d.instagram);
    if (ig) p.links.push({ k: "ig", t: "Instagram", s: "@" + esc(ig), sub: "@" + esc(ig), h: "https://instagram.com/" + encodeURIComponent(ig) });
    var tt = handle(d.tiktok);
    if (tt) p.links.push({ k: "tt", t: "TikTok", s: "@" + esc(tt), sub: "@" + esc(tt), h: "https://www.tiktok.com/@" + encodeURIComponent(tt) });
    var co = d.company || {};
    p.co = {
      name: esc(co.name || ""),
      full: safeImg(co.logo_full), mark: safeImg(co.logo_mark) || safeImg(co.logo_full),
      c1: hexOk(co.c1) || "#1d3fa8", c2: hexOk(co.c2) || "#ffb547"
    };
    return p;
  }

  function ava(p) { return p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : p.ini; }
  function logoFull(p) {
    if (p.co.full) return '<img src="' + esc(p.co.full) + '" alt="' + p.co.name + '">';
    return '<span class="corp-name">' + (p.co.name || "Логотип") + "</span>";
  }

  function build(t, p) {
    var n = 0;
    function R() { return ' rise" style="--i:' + (n++) + '"'; }
    function telA() { return p.tel ? 'href="tel:' + p.tel + '"' : ""; }
    // QR and personal link live in the admin only; the public card shows contacts.
    function share() { return ""; }
    function shareOld(plain) {
      return '<div class="share' + (plain ? '"' : R()) + '><div class="qr" data-qr="' + esc(p.url) + '"></div><div class="info"><small>Личная ссылка</small><b>' + p.short +
        '</b><button class="copy" type="button" data-c="' + esc(p.url) + '">Скопировать</button></div></div>';
    }
    function rows() {
      return p.links.map(function (l) {
        return '<a class="row" href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="ic ' + l.k + '">' + I(l.icon || l.k) + '</span><span class="txt"><b>' + l.t + "</b><span>" + l.sub +
          '</span></span><svg class="chev" width="18" height="18"><use href="#i-chev"/></svg></a>';
      }).join("");
    }
    var list = p.links.length ? '<div class="list' + R() + ">" + rows() + "</div>" : "";
    var L = {
      list: function () {
        return '<div class="head' + R() + '><div class="ava">' + ava(p) + "</div><h1>" + p.name + '</h1><p class="mute">' + p.role + "</p>" +
          (p.city ? '<span class="city">' + I("pin", 14) + p.city + "</span>" : "") + "</div>" +
          (p.tel ? '<a class="primary' + R() + " " + telA() + ">" + I("phone", 20) + "Позвонить</a>" : "") +
          (p.links.length ? '<div class="list' + R() + ">" + rows() + "</div>" : "") + share();
      },
      frame: function () {
        var o = t.orn ? '<div class="orn"><svg width="120" height="24" aria-hidden="true"><use href="#i-orn"/></svg></div>' : "";
        return '<div class="frame' + R() + ">" + o + '<div class="ava"><div>' + ava(p) + '</div></div><p class="role">' + p.role + "</p><h1>" + p.name + '</h1><p class="city">' +
          [p.city, p.addr].filter(Boolean).join(" · ") + "</p>" +
          (p.tel ? '<a class="phone" ' + telA() + "><small>Позвонить</small>" + p.phone + "</a>" : "") +
          '<div class="grid">' + p.links.map(function (l) { return '<a class="btn" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(l.icon || l.k) + l.t + "</a>"; }).join("") + "</div>" +
          share(true) + "</div>";
      },
      bento: function () {
        var tags = [p.city, p.tag].filter(Boolean);
        return '<div class="top' + R() + '><div class="ava">' + ava(p) + "</div><div><h1>" + p.name + '</h1><p class="role">' + p.role + "</p></div></div>" +
          (tags.length ? '<div class="tags' + R() + ">" + tags.map(function (x) { return '<span class="tag">' + x + "</span>"; }).join("") + "</div>" : "") +
          '<div class="bento' + R() + ">" +
          (p.tel ? '<a class="t call" ' + telA() + '><div><span>Позвонить</span><div class="num">' + p.phone + '</div></div><span class="go">' + I("phone", 24) + "</span></a>" : "") +
          p.links.map(function (l) {
            var ic = l.icon || l.k;
            return '<a class="t ' + l.k + '" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(ic, 28) + "<div><b>" + l.t + "</b><br><span>" + l.s + '</span></div><svg class="big" width="90" height="90" aria-hidden="true"><use href="#i-' + ic + '"/></svg></a>';
          }).join("") + "</div>" + share();
      },
      hero: function () {
        return '<div class="hero' + R() + '><div class="sun"></div><div class="ava">' + ava(p) + "</div><h1>" + p.name + "</h1><p>" + [p.role, p.city].filter(Boolean).join(" · ") + "</p>" +
          (p.tel ? '<a class="call" ' + telA() + ">" + p.phone + "<span>" + I("phone", 20) + "</span></a>" : "") + "</div>" + list + share();
      },
      cwave: function () {
        return '<div class="rise" style="--i:' + (n++) + '"><div class="cover"><div class="logo-full">' + logoFull(p) + "</div>" +
          '<svg class="wave" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C90 70 150 10 250 30 S360 60 400 20 V80 H0Z" fill="var(--c2)"/><path d="M0 58 C100 80 170 34 260 50 S360 76 400 44 V80 H0Z" fill="#fff"/></svg></div>' +
          '<div class="card"><div class="ava">' + ava(p) + "</div><h1>" + p.name + '</h1><p class="mute">' + p.role + '</p><p class="dept">' + p.dept + "</p></div></div>" +
          (p.tel ? '<a class="primary' + R() + " " + telA() + ">" + I("phone", 20) + "Позвонить · " + p.phone + "</a>" : "") + list + share();
      },
      chead: function () {
        return '<div class="logo-full' + R() + ">" + logoFull(p) + '</div><div class="who' + R() + "><h1>" + p.name + '</h1><p class="r">' + p.role + '</p><p class="d">' + p.dept + "</p></div>" +
          '<div class="sheet' + R() + ">" +
          (p.tel ? '<a class="call" ' + telA() + '><div><small>Позвонить</small><div class="n">' + p.phone + '</div></div><span class="ph">' + I("phone", 22) + "</span></a>" : "") +
          '<div class="grid">' + p.links.map(function (l) { return '<a class="btn" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(l.icon || l.k, 24) + "<div>" + l.t + "<span>" + l.s + "</span></div></a>"; }).join("") +
          "</div>" + share(true) + "</div>";
      },
      cbadge: function () {
        var items = (p.tel ? ['<a ' + telA() + '><span class="c">' + I("phone") + "</span>Звонок</a>"] : []).concat(p.links.map(function (l) {
          return '<a href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="c">' + I(l.icon || l.k) + "</span>" + l.t.replace("Instagram", "Insta") + "</a>";
        }));
        return '<div class="badge' + R() + '><div class="strap"><div class="slot"></div><div class="logo-full">' + logoFull(p) + '</div></div><div class="photo">' + ava(p) + "</div><h1>" + p.name +
          '</h1><p class="r">' + p.role + '</p><p class="d">' + p.dept + '</p><div class="idrow"><span>СОТРУДНИК</span><span>' + (p.co.name || "") + "</span></div></div>" +
          '<div class="round' + R() + '>' + items.join("") + "</div>" + share();
      }
    };
    L.photo = function () {
      var big = p.first.toUpperCase();
      var fs = Math.max(46, Math.min(120, Math.round(560 / Math.max(big.length, 3))));
      var sub = [p.dept || "", p.city].filter(Boolean).join(" · ");
      var hero = '<header class="ph-hero' + (p.photo && p.cut ? " cut" : "") + (p.photo ? "" : " nophoto") + '">' +
        '<div class="ph-bg"></div>' +
        (t.corp ? '<div class="ph-logo">' + logoFull(p) + "</div>" : "") +
        '<div class="ph-big" aria-hidden="true" style="font-size:' + fs + 'px">' + big + "</div>" +
        (p.photo ? '<img class="ph-img" src="' + esc(p.photo) + '" alt="' + p.name + '">' : '<div class="ph-ini">' + p.ini + "</div>") +
        '<div class="ph-fade"></div>' +
        '<div class="ph-title"><p class="ph-role">' + p.role + "</p><h1>" + p.name + "</h1>" + (sub ? '<p class="ph-sub">' + sub + "</p>" : "") + "</div></header>";
      var btns = p.links.map(function (l) {
        return '<a class="ph-btn" href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="ic ' + l.k + '">' + I(l.icon || l.k) + '</span><span class="txt"><b>' + l.t + "</b><span>" + l.sub +
          '</span></span><svg class="chev" width="18" height="18" aria-hidden="true"><use href="#i-chev"/></svg></a>';
      }).join("");
      var body = '<section class="ph-body"><div class="ph-handle"></div>' +
        (p.tel ? '<a class="ph-call' + R() + " " + telA() + '><span class="l"><small>Позвонить</small><b>' + p.phone + '</b></span><span class="r">' + I("phone", 24) + "</span></a>" : "") +
        (btns ? '<div class="ph-list' + R() + ">" + btns + "</div>" : "") +
        '<a class="ph-save' + R() + ' href="' + esc(p.url) + '.vcf">' + I("user", 20) + "Сохранить в контакты</a>" +
        share() + "</section>";
      var bar = p.tel || p.waDigits ? '<nav class="ph-bar">' +
        (p.tel ? '<a class="b1" ' + telA() + ">" + I("phone", 20) + "Позвонить</a>" : "") +
        (p.waDigits ? '<a class="b2" href="https://wa.me/' + p.waDigits + '" target="_blank" rel="noopener">' + I("wa", 20) + "WhatsApp</a>" : "") + "</nav>" : "";
      return hero + body + bar;
    };
    return L[t.L]();
  }

  function drawQR(root) {
    root.querySelectorAll("[data-qr]").forEach(function (el) {
      if (typeof qrcode !== "function") return;
      var q = qrcode(0, "M"); q.addData(el.getAttribute("data-qr")); q.make();
      var m = q.getModuleCount(), d = "";
      for (var r = 0; r < m; r++) for (var c = 0; c < m; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
      el.innerHTML = '<svg viewBox="0 0 ' + m + " " + m + '" shape-rendering="crispEdges"><path fill="currentColor" d="' + d + '"/></svg>';
    });
  }

  function ensureSprite() {
    if (document.getElementById("nfc-sprite")) return;
    var div = document.createElement("div");
    div.id = "nfc-sprite"; div.innerHTML = SPRITE; div.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    document.body.insertBefore(div, document.body.firstChild);
  }

  /* render(stageEl, data, {url, inBox, onBg}) */
  function render(stage, data, opts) {
    opts = opts || {};
    ensureSprite();
    var t = TEMPLATES.filter(function (x) { return x.id === data.template; })[0] || TEMPLATES[0];
    var p = model(data, opts.url || location.href);
    stage.className = "stage t-" + t.id + " L-" + t.L;
    corpTokens(stage, p.co.c1, p.co.c2);
    stage.innerHTML = '<div class="wrap">' + build(t, p) + "</div>";
    bindParallax(stage, t, opts);
    drawQR(stage);
    if (opts.onBg) opts.onBg(getComputedStyle(stage).backgroundColor);

    var old = stage.parentNode.querySelector(":scope > .splash");
    if (old) old.remove();
    clearTimeout(stage._t);
    stage.style.visibility = "";
    if (t.corp) {
      var sp = document.createElement("div");
      sp.className = "splash" + (opts.inBox ? " inbox" : "");
      sp.setAttribute("aria-hidden", "true");
      corpTokens(sp, p.co.c1, p.co.c2);
      sp.innerHTML = '<div class="mk logo-mark">' + (p.co.mark ? '<img src="' + esc(p.co.mark) + '" alt="">' : '<span class="corp-name">' + (p.co.name || "") + "</span>") +
        '</div><div class="bar"><i></i></div><small>Загрузка визитки</small>';
      stage.parentNode.insertBefore(sp, stage.nextSibling);
      stage.style.visibility = "hidden";
      stage._t = setTimeout(function () {
        sp.classList.add("gone"); stage.style.visibility = "";
        stage.querySelectorAll(".rise").forEach(function (e) { e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; });
        setTimeout(function () { sp.remove(); }, 600);
      }, 1800);
    }

    if (!stage._copyBound) {
      stage._copyBound = true;
      stage.addEventListener("click", function (e) {
        var b = e.target.closest(".copy"); if (!b) return;
        var done = function () { b.textContent = "Скопировано"; setTimeout(function () { b.textContent = "Скопировать"; }, 1500); };
        try { navigator.clipboard.writeText(b.getAttribute("data-c")).then(done, function () {}); } catch (err) {}
      });
    }
    return t;
  }

  /* Photo templates: hero height follows the screen, photo drifts slower than the page. */
  function bindParallax(stage, t, opts) {
    var sc = opts.scroller || window;
    if (stage._px) { stage._px.sc.removeEventListener("scroll", stage._px.fn); window.removeEventListener("resize", stage._px.fn); stage._px = null; }
    if (t.L !== "photo") return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var img = stage.querySelector(".ph-img, .ph-ini"), big = stage.querySelector(".ph-big"), title = stage.querySelector(".ph-title");
    function vh() { return sc === window ? window.innerHeight : sc.clientHeight; }
    function fit() {
      if (!big || !big.parentNode) return;
      big.style.fontSize = "140px";
      var w = big.parentNode.clientWidth * 0.94, sw = big.scrollWidth;
      if (sw > 0) big.style.fontSize = Math.max(36, Math.min(140, Math.floor(140 * w / sw))) + "px";
    }
    function fn(e) {
      stage.style.setProperty("--vh", vh() + "px");
      if (!e || e.type === "resize") fit();
      var y = Math.max(0, sc === window ? window.scrollY : sc.scrollTop);
      if (title) title.style.opacity = String(Math.max(0, 1 - y / (vh() * 0.3)));
      if (reduce || t.id === "glass" || t.id === "cglass") return;
      if (img) img.style.transform = "translate3d(0," + (y * 0.35) + "px,0) scale(" + (1 + y * 0.0004) + ")";
      if (big) big.style.transform = "translate3d(0," + (y * 0.15) + "px,0)";
    }
    if (big) { big.style.left = "0"; big.style.right = "0"; }
    sc.addEventListener("scroll", fn, { passive: true });
    window.addEventListener("resize", fn);
    stage._px = { sc: sc, fn: fn };
    fn();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  }

  window.NFC = { templates: TEMPLATES, render: render };
})();
