(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "nfc-admin-key", LAST = "nfc-last-design";
  var key = "";
  try { key = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ""; } catch (e) {}
  var base = location.origin;
  var current = null;           // slug being edited (null = new card)
  var template = "minimal";
  var img = { photo: "", logo_full: "", logo_mark: "", video: "" }, photoCut = false, posterAuto = false;
  var links = [], gallery = [], reviews = [];   // own buttons, gallery pictures, reviews
  var cu = {};                   // constructor choices, see CU_KEYS
  var SIMPLE_KEYS = ["intro", "layout", "bg", "accent", "font", "fontb", "icons", "photo", "logo", "shape", "icshape", "bar", "barBtns", "save", "labels", "align", "frame", "dark", "lang", "langsw", "anim", "pshape", "psize", "icsize", "logoanim", "zn", "zt", "zi", "zl", "zp", "tsize"];
  var CU_KEYS = SIMPLE_KEYS.concat(["bg1", "bg2", "order"]);
  var step = 1, cat = "min", thumbsDirty = true, allCards = [], visited = {};
  var STEPS = 9;
  var FIELDS = ["name", "role", "city", "dept", "tag", "phone", "whatsapp", "gis", "addr", "instagram", "tiktok", "email", "about", "hours"];
  var TR_LANGS = ["kz", "en"], TR_KEYS = ["role", "dept", "city", "about", "hours"];
  var SAMPLE = { name: "Айгерим Сапарова", role: "Дизайнер интерьеров", city: "Алматы", phone: "+7 701 234 56 78",
    gis: "https://2gis.kz/almaty", addr: "пр. Абая, 150", instagram: "@aigerim.interior", tiktok: "@aigerim.design" };
  var phone = function () { return matchMedia("(max-width:820px)").matches; };
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  function api(method, url, body) {
    return fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json", "x-admin-key": encodeURIComponent(key) },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) { showLogin("Неверный пароль"); throw new Error("auth"); }
        if (!r.ok) throw new Error(j.error || "Ошибка " + r.status);
        return j;
      });
    });
  }

  /* ---------- login (remembered on this device, so the home-screen app opens straight away) ---------- */
  function showLogin(err) { $("app").hidden = true; $("login").hidden = false; $("loginErr").textContent = err || ""; }
  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    key = $("pw").value;
    try { sessionStorage.setItem(KEY, key); localStorage.setItem(KEY, key); } catch (err) {}
    start();
  });
  $("logout").onclick = function () { key = ""; try { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } catch (e) {} showLogin(); };

  function start() {
    api("GET", "/api/cards").then(function (j) {
      base = j.base || base;
      $("login").hidden = true; $("app").hidden = false;
      $("base").textContent = base.replace(/^https?:\/\//, "") + "/";
      allCards = j.cards || []; renderList();
      buildSteps(); buildTiles();
      if (!current) blank();
    }).catch(function (e) { if (e.message !== "auth") showLogin(e.message); });
  }

  /* ---------- steps ---------- */
  function buildSteps() {
    if ($("steps").childElementCount) return;
    $("steps").innerHTML = Array.prototype.map.call(document.querySelectorAll(".step"), function (s) {
      var n = s.getAttribute("data-step");
      return '<button type="button" data-s="' + n + '"><b>' + n + "</b>" + s.getAttribute("data-name") + "</button>";
    }).join("");
  }
  function go(n) {
    step = Math.max(1, Math.min(STEPS, n));
    visited[step] = true;
    document.querySelectorAll("#steps button").forEach(function (b) {
      var s = +b.getAttribute("data-s");
      b.classList.toggle("on", s === step);
      b.classList.toggle("done", s !== step && !!visited[s]);
    });
    document.querySelectorAll(".step").forEach(function (s) { s.hidden = +s.getAttribute("data-step") !== step; });
    $("prog").style.width = Math.round(step / STEPS * 100) + "%";
    $("nextBtn").hidden = step === STEPS;
    $("backBtn").disabled = step === 1;
    $("nextBtn").textContent = step === STEPS - 1 ? "К ссылке" : "Далее";
    if (step === 1 && thumbsDirty) drawThumbs();
    if (step === 7) drawOrder();
    if (step === STEPS && !$("slug").value.trim()) $("slug").placeholder = slugify($("name").value) || "aigerim";
    var on = $("steps").querySelector(".on"), bar = $("steps");
    if (on) bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
    var f = $("f"), top = f.getBoundingClientRect().top + window.scrollY - (phone() ? 0 : 70);
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top) });
  }
  $("steps").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(+b.getAttribute("data-s")); });
  $("nextBtn").onclick = function () { go(step + 1); };
  $("backBtn").onclick = function () { go(step - 1); };

  /* ---------- card list (drawer on small screens) ---------- */
  function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ""; }).join("").toUpperCase() || "?"; }
  function renderList() {
    var ul = $("cardList"), q = $("search").value.trim().toLowerCase();
    var list = allCards.filter(function (c) { return !q || (String(c.name || "") + " " + c.slug).toLowerCase().indexOf(q) >= 0; });
    if (!allCards.length) { ul.innerHTML = '<li class="empty">Пока нет визиток. Пройдите шаги и нажмите «Сохранить».</li>'; return; }
    if (!list.length) { ul.innerHTML = '<li class="empty">Ничего не найдено.</li>'; return; }
    ul.innerHTML = "";
    list.forEach(function (c) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = c.slug === current ? "on" : "";
      b.innerHTML = '<span class="av"></span><span class="nm"><b></b><small></small></span>';
      b.querySelector(".av").textContent = initials(c.name);
      b.querySelector("b").textContent = c.name || c.slug;
      b.querySelector("small").textContent = "/" + c.slug;
      b.onclick = function () { load(c.slug); closeList(); };
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function refreshList() { api("GET", "/api/cards").then(function (j) { allCards = j.cards || []; renderList(); }).catch(function () {}); }
  $("search").addEventListener("input", renderList);
  function closeList() { document.body.classList.remove("list-open"); }
  $("listBtn").onclick = function () { document.body.classList.add("list-open"); };
  $("listClose").onclick = closeList;
  $("scrim").onclick = closeList;

  /* ---------- step 1: templates as live thumbnails ---------- */
  function tplOf(id) { return NFC.templates.filter(function (x) { return x.id === id; })[0]; }
  function drawThumbs() {
    thumbsDirty = false;
    $("cats").innerHTML = NFC.cats.map(function (c) { return '<button type="button" role="tab" data-c="' + c.id + '" class="' + (c.id === cat ? "on" : "") + '">' + c.n + "</button>"; }).join("");
    var box = $("thumbs"), data = previewData();
    data.custom = { intro: "none" };
    box.innerHTML = "";
    NFC.templates.filter(function (t) { return t.cat === cat; }).forEach(function (t, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "thumb" + (t.id === template ? " on" : ""); b.setAttribute("data-t", t.id);
      b.innerHTML = '<span class="win"><span class="mini"><main class="stage"></main></span></span><span></span>';
      b.lastChild.textContent = (i + 1) + ". " + t.n;
      box.appendChild(b);
      var mini = b.firstChild.firstChild, st = mini.firstChild;
      var d = {}; for (var k in data) d[k] = data[k]; d.template = t.id;
      try { NFC.render(st, d, { url: base + "/imya", inBox: true, scroller: mini }); } catch (e) {}
      st.querySelectorAll(".rise").forEach(function (el) { el.style.animation = "none"; });
    });
    scaleThumbs();
  }
  function scaleThumbs() {
    document.querySelectorAll("#thumbs .win").forEach(function (w) { w.firstChild.style.transform = "scale(" + (w.clientWidth / 390) + ")"; });
  }
  window.addEventListener("resize", scaleThumbs);
  $("cats").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    cat = b.getAttribute("data-c"); drawThumbs();
  });
  $("thumbs").addEventListener("click", function (e) {
    var b = e.target.closest(".thumb"); if (!b) return;
    template = b.getAttribute("data-t");
    document.querySelectorAll("#thumbs .thumb").forEach(function (x) { x.classList.toggle("on", x === b); });
    syncTpl(); syncCu(); preview(true, true);
    flash("Шаблон «" + tplOf(template).n + "» выбран");
  });
  function syncTpl() {
    var t = tplOf(template) || NFC.templates[0];
    template = t.id;
    $("halykNote").hidden = !t.preset;
    $("halykNote").textContent = "Логотип и цвета " + (t.preset === "euss" ? "EUSS" : "Halyk Bank") + " подставляются сами. Можно ничего не менять.";
    $("coColors").hidden = !!t.preset;
    $("logoSub").textContent = t.corp ? "Логотип и цвета компании для этого шаблона." : "Необязательно. Если загрузить логотип и выбрать место, он появится на визитке.";
  }

  /* ---------- tiles ---------- */
  var INTRO_N = { stack: ["Плавно", "↑"], blur: ["Из размытия", "◌"], zoom: ["Приближение", "⤢"], slide: ["Снизу вверх", "⇡"], flip: ["Переворот", "⟲"],
    nfc: ["NFC-волна", ")))"], curtain: ["Шторка", "▤"], ink: ["Клякса", "●"], ring: ["Кольцо", "◯"], wipe: ["Полоса", "▶"], bars: ["Жалюзи", "▥"],
    counter: ["Счётчик", "%"], type: ["Печать имени", "Аа|"], dots: ["Точки", "•••"], logo: ["Логотип", "★"], swarm: ["Сборка из частиц", "⁘"], orbit: ["Орбиты", "◎"], galaxy: ["Частицы и орбиты", "✺"],
    reveal: ["Раскрытие кругом", "◎"], letters: ["Имя по буквам", "A↑"] };
  var LAYOUT_G = { list: "☰", frame: "▢", bento: "▦", hero: "▀", photo: "◩", cwave: "〰", chead: "▬", cbadge: "◉" };
  var BG_N = { solid: ["Цвет", "■"], gradient: ["Градиент", "◐"], mesh: ["Мягкие пятна", "◍"], pattern: ["Точки", "▩"], grid: ["Сетка", "▦"], photo: ["Размытое фото", "◫"] };
  var FONT_N = { manrope: "Manrope", unbounded: "Unbounded", rubik: "Rubik", playfair: "Playfair", mono: "JetBrains Mono", montserrat: "Montserrat",
    inter: "Inter", golos: "Golos", onest: "Onest", raleway: "Raleway", nunito: "Nunito", comfortaa: "Comfortaa", oswald: "Oswald", exo: "Exo 2",
    tektur: "Tektur", lora: "Lora", ptserif: "PT Serif", cormorant: "Cormorant", prata: "Prata", yeseva: "Yeseva", philosopher: "Philosopher", plexmono: "Plex Mono" };
  var ACC = ["#2f5bea", "#0e9f6e", "#009772", "#d63031", "#e67e22", "#8e44ad", "#e84393", "#111827"];
  var PHOTO_G = {
    avatar: '<span class="g-av" style="width:20px;height:20px"></span>',
    half: '<span style="position:absolute;inset:0;background:linear-gradient(#9aa6bd 42%,#fff 42%)"></span>',
    card: '<span style="width:20px;height:26px;border-radius:5px;background:#9aa6bd;box-shadow:0 2px 4px rgba(0,0,0,.25)"></span>',
    left: '<span style="display:flex;gap:3px;align-items:center"><span class="g-av"></span><span class="g-row"><i style="width:16px"></i><i style="width:11px"></i></span></span>',
    xl: '<span class="g-av" style="width:28px;height:28px"></span>',
    big: '<span style="position:absolute;inset:0;background:linear-gradient(#9aa6bd 60%,#fff 60%)"></span>',
    bg: '<span style="position:absolute;inset:0;background:#9aa6bd;filter:blur(2px)"></span><span class="g-av" style="position:relative;background:#fff"></span>',
    none: "—"
  };
  var LOGO_G = { left: "◧", center: "◫", right: "◨", bottom: "▁", none: "—",
    phl: '<span style="position:relative;width:26px;height:20px;border-radius:4px;background:#9aa6bd;display:block"><i style="position:absolute;left:3px;top:3px;width:9px;height:5px;border-radius:2px;background:#fff"></i></span>',
    phc: '<span style="position:relative;width:26px;height:20px;border-radius:4px;background:#9aa6bd;display:block"><i style="position:absolute;left:8px;top:3px;width:10px;height:5px;border-radius:2px;background:#fff"></i></span>' };
  var SHAPE_G = {
    soft: '<span class="g-row"><i style="border-radius:3px"></i><i style="border-radius:3px"></i></span>',
    pill: '<span class="g-row"><i style="border-radius:9px"></i><i style="border-radius:9px"></i></span>',
    square: '<span class="g-row"><i></i><i></i></span>',
    cards: '<span class="g-row" style="gap:5px"><i style="border-radius:2px"></i><i style="border-radius:2px"></i></span>',
    outline: '<span class="g-row"><i style="background:none;border:1.5px solid #9aa6bd;border-radius:3px;height:8px"></i><i style="background:none;border:1.5px solid #9aa6bd;border-radius:3px;height:8px"></i></span>',
    shadow: '<span class="g-row"><i style="background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.35);border-radius:3px"></i><i style="background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.35);border-radius:3px"></i></span>'
  };
  var ICS_G = {
    round: '<span class="g-ic" style="border-radius:50%"></span>', square: '<span class="g-ic" style="border-radius:3px"></span>',
    squircle: '<span class="g-ic" style="border-radius:6px"></span>',
    soft: '<span class="g-ic" style="background:#d6f2e0;border-radius:5px;display:grid;place-items:center"><svg width="11" height="11" style="color:#25a95a"><use href="#i-wa"/></svg></span>',
    gradient: '<span class="g-ic" style="background:linear-gradient(140deg,#8be0a8,#25a95a);border-radius:5px"></span>',
    raised: '<span class="g-ic" style="border-radius:5px;box-shadow:0 3px 6px rgba(37,169,90,.5)"></span>',
    hex: '<span class="g-ic" style="clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)"></span>',
    plain: '<svg width="20" height="20" style="color:#25a95a"><use href="#i-wa"/></svg>',
    outline: '<span class="g-ic" style="background:none;border:2px solid #25a95a;border-radius:6px"></span>',
    glass: '<span class="g-ic" style="background:linear-gradient(160deg,#e3f6ea,#c4ebd3);box-shadow:inset 0 0 0 1px #fff;border-radius:6px;display:grid;place-items:center"><svg width="11" height="11" style="color:#1f8f4c"><use href="#i-wa"/></svg></span>',
    badge: '<span class="g-ic" style="background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);border-radius:50%;display:grid;place-items:center"><svg width="11" height="11" style="color:#25a95a"><use href="#i-wa"/></svg></span>'
  };
  var SAME = ["", "Как в шаблоне", "✓"];

  function tiles(id, prop, items) {
    $(id).innerHTML = items.map(function (it) {
      return '<button type="button" class="tile ' + (it[3] || "") + '" data-v="' + it[0] + '"><span class="gl"' + (it[4] ? ' style="' + it[4] + '"' : "") + ">" + it[2] + "</span>" + it[1] + "</button>";
    }).join("");
    $(id).setAttribute("data-prop", prop);
  }
  function fromMap(map, glyphs) { return Object.keys(map).map(function (k) { return [k, map[k], glyphs[k] || "•"]; }); }
  var TILE_IDS = ["tIntro", "tLayout", "tBg", "tFont", "tFontB", "tIcons", "tPhoto", "tLogo", "tShape", "tIcShape", "tAlign", "tFrame", "tBar", "tBarBtns", "tLabels", "tSave", "tDark", "tLang", "tLangSw", "tAnim", "tPShape", "tPSize", "tIcSize", "tLogoAnim", "tTSize"];
  function buildTiles() {
    if ($("tIntro").childElementCount) return;
    tiles("tIntro", "intro", [SAME, ["none", "Без анимации", "—"]].concat(NFC.intros.map(function (k) { return [k, (INTRO_N[k] || [k])[0], (INTRO_N[k] || ["", "•"])[1]]; })));
    tiles("tLayout", "layout", [SAME].concat(Object.keys(NFC.layouts).map(function (k) { return [k, NFC.layouts[k], LAYOUT_G[k] || "▢"]; })));
    tiles("tBg", "bg", [SAME].concat(Object.keys(BG_N).map(function (k) { return [k, BG_N[k][0], BG_N[k][1]]; })));
    var fontTiles = Object.keys(NFC.fonts).map(function (k) { return [k, FONT_N[k] || k, "Әқ Aa", "font-tile", "font-family:" + NFC.fonts[k].replace(/"/g, "'")]; });
    tiles("tFont", "font", [SAME].concat(fontTiles));
    tiles("tFontB", "fontb", [SAME].concat(fontTiles));
    tiles("tAlign", "align", [SAME, ["left", "По левому краю", "⫷"], ["center", "По центру", "☰"]]);
    tiles("tFrame", "frame", [SAME, ["ring", "Цветное кольцо", '<span class="g-av" style="width:20px;height:20px;box-shadow:0 0 0 2px #fff,0 0 0 4px #2f5bea"></span>'], ["shadow", "С тенью", '<span class="g-av" style="width:20px;height:20px;box-shadow:0 4px 8px rgba(0,0,0,.35)"></span>'],
      ["story", "Как в сторис", '<span class="g-av" style="width:20px;height:20px;box-shadow:0 0 0 2px #fff,0 0 0 4px #d62976"></span>'],
      ["glow", "Свечение", '<span class="g-av" style="width:20px;height:20px;box-shadow:0 0 10px 3px rgba(47,91,234,.55)"></span>']]);
    tiles("tBar", "bar", [SAME, ["bottom", "Закреплены внизу экрана", "▁"], ["inline", "Внутри визитки", "☰"]]);
    tiles("tBarBtns", "barBtns", [["", "Внизу оба", "☎ ◉"], ["call", "Внизу только звонок", "☎"], ["wa", "Внизу только WhatsApp", "◉"]]);
    tiles("tLabels", "labels", [["", "Название и подпись", '<span class="g-row"><i style="width:22px"></i><i style="width:14px;height:4px"></i></span>'], ["short", "Только название", '<span class="g-row"><i style="width:22px"></i></span>']]);
    tiles("tSave", "save", [SAME, ["on", "Показывать", "＋"], ["off", "Скрыть", "—"]]);
    tiles("tIcons", "icons", [SAME, ["brand", "Оригинальные цвета сервисов", '<span style="display:flex;gap:2px"><i style="width:8px;height:16px;border-radius:3px;background:#25d366"></i><i style="width:8px;height:16px;border-radius:3px;background:linear-gradient(45deg,#fa7e1e,#d62976,#4f5bd5)"></i><i style="width:8px;height:16px;border-radius:3px;background:#229ed9"></i></span>'],
      ["accent", "Цветом акцента", "◆"], ["mono", "Одним цветом", "◇"]]);
    var TS_G = { l: '<span class="g-row" style="gap:2px;flex-direction:row;width:auto;align-items:center"><i style="width:14px;height:16px;border-radius:3px"></i><i style="width:14px;height:16px;border-radius:3px"></i></span>',
      m: '<span class="g-row" style="gap:2px;flex-direction:row;width:auto;align-items:center"><i style="width:14px;height:11px;border-radius:3px"></i><i style="width:14px;height:11px;border-radius:3px"></i></span>',
      s: '<span class="g-row" style="gap:2px;flex-direction:row;width:auto;align-items:center"><i style="width:14px;height:6px;border-radius:2px"></i><i style="width:14px;height:6px;border-radius:2px"></i></span>',
      xs: '<span class="g-row" style="gap:2px;flex-direction:row;width:auto;align-items:center"><i style="width:8px;height:8px;border-radius:2px"></i><i style="width:8px;height:8px;border-radius:2px"></i><i style="width:8px;height:8px;border-radius:2px"></i></span>' };
    tiles("tTSize", "tsize", [SAME].concat(fromMap(NFC.tileSizes, TS_G)));
    var ANIM_G = { blobs: "◍", aurora: "≋", particles: "∴", waves: "〰", stars: "✦", bokeh: "◌", petals: "❀", snow: "❄", newyear: "🎄", orbits: "◎", stream: "⁖" };
    tiles("tAnim", "anim", [["", "Без анимации", "—"]].concat(Object.keys(NFC.anims).map(function (k) { return [k, NFC.anims[k], ANIM_G[k] || "•"]; })));
    tiles("tDark", "dark", [["", "Не включать", "☀"], ["auto", "Как на телефоне", "◐"], ["on", "Всегда тёмная", "●"]]);
    tiles("tLang", "lang", [["", "Русский", "РУС", "", "font-size:12px;font-weight:800"], ["kz", "Қазақша", "ҚАЗ", "", "font-size:12px;font-weight:800"], ["en", "English", "ENG", "", "font-size:12px;font-weight:800"]]);
    tiles("tLangSw", "langsw", [["", "Без переключателя", "—"], ["on", "Показывать на визитке", "Aa", "", "font-size:13px;font-weight:800"]]);
    tiles("tPhoto", "photo", [SAME].concat(fromMap(NFC.photoPos, PHOTO_G)));
    var SH_G = { circle: "border-radius:50%", rounded: "border-radius:28%", square: "border-radius:3px", arch: "border-radius:99px 99px 4px 4px",
      blob: "border-radius:42% 58% 63% 37%/41% 44% 56% 59%", hex: "clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)" };
    tiles("tPShape", "pshape", [SAME].concat(Object.keys(NFC.photoShapes).map(function (k) { return [k, NFC.photoShapes[k], '<span class="g-av" style="width:24px;height:24px;' + SH_G[k] + '"></span>']; })));
    var SZ = { s: 12, m: 18, l: 24, xl: 30 };
    tiles("tPSize", "psize", [SAME].concat(Object.keys(NFC.photoSizes).map(function (k) { return [k, NFC.photoSizes[k], '<span class="g-av" style="width:' + SZ[k] + 'px;height:' + SZ[k] + 'px"></span>']; })));
    var IZ = { s: 11, m: 15, l: 20 };
    tiles("tIcSize", "icsize", [SAME].concat(Object.keys(NFC.iconSizes).map(function (k) { return [k, NFC.iconSizes[k], '<span class="g-ic" style="width:' + IZ[k] + 'px;height:' + IZ[k] + 'px;border-radius:4px"></span>']; })));
    var LA_G = { appear: "↥", float: "↕", shine: "✧", pulse: "◉", glow: "☀", swing: "⟲", coin: "◐", orbit: "◎" };
    tiles("tLogoAnim", "logoanim", [["", "Без анимации", "—"]].concat(Object.keys(NFC.logoAnims).map(function (k) { return [k, NFC.logoAnims[k], LA_G[k]]; })));
    tiles("tLogo", "logo", [SAME].concat(fromMap(NFC.logoPos, LOGO_G)));
    tiles("tShape", "shape", [SAME].concat(fromMap(NFC.shapes, SHAPE_G)));
    tiles("tIcShape", "icshape", [SAME].concat(fromMap(NFC.iconShapes, ICS_G)));
    $("tAcc").innerHTML = '<button type="button" class="sw none" data-v="" title="Как в шаблоне" aria-label="Как в шаблоне"></button>' +
      ACC.map(function (c) { return '<button type="button" class="sw" data-v="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join("") +
      '<label class="sw custom" title="Свой цвет"><input type="color" id="cuAcc" value="#2f5bea" aria-label="Свой цвет"></label>';
    $("cuAcc").addEventListener("input", function () { cu.accent = this.value; syncCu(); preview(); });
  }
  TILE_IDS.forEach(function (id) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest(".tile"); if (!b) return;
      var prop = this.getAttribute("data-prop");
      cu[prop] = b.getAttribute("data-v");
      if (prop === "bg" && cu.bg && !cu.bg1) { cu.bg1 = $("cuBg1").value; cu.bg2 = $("cuBg2").value; }
      syncCu();
      // Show the loading animation only when that is what was picked; other picks redraw quietly.
      if (prop === "lang") delete $("stage")._lang;
      preview(prop === "intro" || prop === "layout" || prop === "photo", prop === "intro");
      if (prop === "dark" && cu.dark === "auto") flash("В превью тёмный вариант. Его увидят те, у кого на телефоне тёмная тема.");
      if (prop === "langsw" && cu.langsw === "on") flash("Нажмите ҚАЗ / ENG в превью, чтобы посмотреть перевод");
      if (prop === "logo" && cu.logo && cu.logo !== "none" && !img.logo_full && !$("coName").value.trim()) flash("Загрузите логотип или впишите название компании");
      if (prop === "photo" && cu.photo && cu.photo !== "none" && !img.photo) flash("Сначала загрузите фото");
    });
  });
  $("tAcc").addEventListener("click", function (e) {
    var b = e.target.closest("button.sw"); if (!b) return;
    cu.accent = b.getAttribute("data-v"); syncCu(); preview();
  });
  $("cuBg1").addEventListener("input", function () { cu.bg1 = this.value; });
  $("cuBg2").addEventListener("input", function () { cu.bg2 = this.value; });
  /* ---------- size sliders: −, slider, +, value, reset ---------- */
  var SZ = { zn: [70, 160], zt: [85, 130], zi: [70, 160], zl: [50, 200], zp: [70, 150] };
  document.querySelectorAll(".szr").forEach(function (el) {
    var k = el.getAttribute("data-k"), r = SZ[k];
    el.innerHTML = '<button type="button" class="sb" data-d="-5" aria-label="Меньше">−</button><input type="range" min="' + r[0] + '" max="' + r[1] + '" step="5" value="100" aria-label="Размер">' +
      '<button type="button" class="sb" data-d="5" aria-label="Больше">+</button><output>100%</output><button type="button" class="sr" hidden>Как в шаблоне</button>';
    var inp = el.querySelector("input");
    function set(v) { v = Math.max(r[0], Math.min(r[1], Math.round(v / 5) * 5)); if (v === 100) delete cu[k]; else cu[k] = String(v); syncSz();
      // Instant feedback while dragging; the full redraw follows a moment later.
      var st = $("stage"); st.classList.toggle("has-" + k, v !== 100); st.style.setProperty("--" + k, String(v / 100));
      preview(); }
    inp.addEventListener("input", function () { set(+inp.value); });
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      set(b.classList.contains("sr") ? 100 : (+cu[k] || 100) + +b.getAttribute("data-d"));
    });
  });
  function syncSz() {
    document.querySelectorAll(".szr").forEach(function (el) {
      var v = +cu[el.getAttribute("data-k")] || 100;
      el.querySelector("input").value = v; el.querySelector("output").textContent = v + "%"; el.querySelector(".sr").hidden = v === 100;
    });
  }
  function syncCu() {
    syncSz();
    TILE_IDS.forEach(function (id) {
      var v = cu[$(id).getAttribute("data-prop")] || "";
      $(id).querySelectorAll(".tile").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    });
    var acc = cu.accent || "", matched = false;
    $("tAcc").querySelectorAll("button.sw").forEach(function (b) { var on = b.getAttribute("data-v") === acc; matched = matched || on; b.classList.toggle("on", on); });
    var custom = $("tAcc").querySelector(".custom");
    custom.classList.toggle("on", !!acc && !matched);
    if (acc && !matched) { custom.style.background = acc; $("cuAcc").value = acc; } else custom.style.background = "";
    $("bgColors").hidden = !cu.bg || cu.bg === "photo";
    $("bg2Row").hidden = cu.bg !== "gradient" && cu.bg !== "mesh";
    var t = tplOf(template) || {};
    var barOn = cu.bar === "bottom" || (!cu.bar && (cu.layout || t.L) === "photo");
    $("tBarBtns").hidden = !barOn;
    $("cuBg1").value = cu.bg1 || "#f3f5f8"; $("cuBg2").value = cu.bg2 || "#c9d6ff";
  }
  $("cuReset").onclick = function () { cu = {}; syncCu(); drawOrder(); preview(true); flash("Дизайн сброшен к шаблону"); };

  /* ---------- step 7: button order, drag with a finger or the arrows ---------- */
  var ORDER_ITEMS = [
    { k: "wa", n: "WhatsApp", f: ["whatsapp", "phone"], ic: "i-wa", c: "#25a95a" },
    { k: "gis", n: "2GIS", f: ["gis"], ic: "a-pin", c: "#1e9e3e" },
    { k: "ig", n: "Instagram", f: ["instagram"], ic: "i-ig", c: "linear-gradient(135deg,#f9a03f,#e1306c 55%,#8a3ab9)" },
    { k: "tt", n: "TikTok", f: ["tiktok"], ic: "i-tt", c: "#111" },
    { k: "mail", n: "Почта", f: ["email"], ic: "i-mail", c: "#4f46e5" }
  ];
  function orderItems() {
    return ORDER_ITEMS.concat(links.map(function (l) {
      return { k: l.id, n: l.title || LT[l.type][0], v: l.file ? "PDF" : l.url, ic: "i-x-" + l.type, c: NFC.linkColors[l.type] };
    }));
  }
  function orderKeys() {
    var all = orderItems();
    var o = (cu.order || []).filter(function (k) { return all.some(function (x) { return x.k === k; }); });
    all.forEach(function (x) { if (o.indexOf(x.k) < 0) o.push(x.k); });
    return o;
  }
  function itemValue(it) { return it.f ? it.f.map(function (f) { return $(f).value.trim(); }).filter(Boolean)[0] || "" : it.v || ""; }
  function drawOrder() {
    var ul = $("order");
    ul.innerHTML = orderKeys().map(function (k) {
      var it = orderItems().filter(function (x) { return x.k === k; })[0];
      return '<li data-k="' + k + '" class="' + (itemValue(it) ? "" : "off") + '"><button type="button" class="grip" aria-label="Перетащить"><svg><use href="#a-grip"/></svg></button>' +
        '<span class="oi" style="background:' + it.c + '"><svg><use href="#' + it.ic + '"/></svg></span><span class="onm">' + it.n + "<small></small></span>" +
        '<span class="ud"><button type="button" data-d="-1" aria-label="Выше"><svg><use href="#a-up"/></svg></button><button type="button" data-d="1" aria-label="Ниже"><svg><use href="#a-down"/></svg></button></span></li>';
    }).join("");
    ul.querySelectorAll("li").forEach(function (li) {
      var it = orderItems().filter(function (x) { return x.k === li.getAttribute("data-k"); })[0];
      li.querySelector("small").textContent = itemValue(it) || "не заполнено, на визитке не видно";
    });
  }
  function saveOrder() {
    cu.order = Array.prototype.map.call($("order").children, function (li) { return li.getAttribute("data-k"); });
    preview();
  }
  $("order").addEventListener("click", function (e) {
    var b = e.target.closest("[data-d]"); if (!b) return;
    var li = b.closest("li"), d = +b.getAttribute("data-d");
    if (d < 0 && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
    else if (d > 0 && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
    saveOrder();
  });
  $("order").addEventListener("pointerdown", function (e) {
    var g = e.target.closest(".grip"); if (!g) return;
    e.preventDefault();
    var li = g.closest("li"), ul = this, startY = e.clientY;
    li.classList.add("drag");
    try { g.setPointerCapture(e.pointerId); } catch (err) {}
    function move(ev) {
      var dy = ev.clientY - startY;
      var prev = li.previousElementSibling, next = li.nextElementSibling;
      if (prev && dy < -prev.offsetHeight / 2) { ul.insertBefore(li, prev); startY -= prev.offsetHeight + 8; saveOrder(); }
      else if (next && dy > next.offsetHeight / 2) { ul.insertBefore(next, li); startY += next.offsetHeight + 8; saveOrder(); }
      li.style.transform = "translateY(" + (ev.clientY - startY) + "px)";
    }
    function up() {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
      li.classList.remove("drag"); li.style.transform = "";
      saveOrder();
    }
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  });

  /* ---------- step 3: own buttons (Kaspi, site, Telegram, price list...) ---------- */
  var LT = { pay: ["Kaspi / оплата", "https://kaspi.kz/pay/...", "Kaspi"], site: ["Сайт", "https://mysite.kz", ""], telegram: ["Telegram", "@username или t.me/username", ""],
    doc: ["Прайс (PDF)", "ссылка на прайс или загрузите PDF", "Прайс"], menu: ["Меню", "https://...", ""], youtube: ["YouTube", "https://youtube.com/@...", ""], link: ["Ссылка", "https://...", ""] };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function newLinkId() { for (var n = 0; n < 6; n++) if (!links.some(function (l) { return l.id === "c" + n; })) return "c" + n; return ""; }
  function drawAddLink() {
    $("addLink").innerHTML = links.length >= 6 ? '<span class="hint">Добавлено 6 кнопок, это максимум.</span>' : Object.keys(LT).map(function (k) {
      return '<button type="button" data-t="' + k + '"><i style="background:' + NFC.linkColors[k] + '"><svg><use href="#i-x-' + k + '"/></svg></i>' + LT[k][0] + "</button>";
    }).join("");
  }
  function drawLinks() {
    $("ulinks").innerHTML = links.map(function (l, i) {
      var t = LT[l.type];
      return '<li data-i="' + i + '"><span class="oi" style="background:' + NFC.linkColors[l.type] + '"><svg><use href="#i-x-' + l.type + '"/></svg></span><span class="lf">' +
        '<span class="inp noico"><input type="text" data-f="title" maxlength="40" value="' + esc(l.title) + '" placeholder="Название: ' + esc(t[0]) + '" aria-label="Название кнопки"></span>' +
        (l.file ? '<span class="pdf">PDF загружен, ' + Math.round(l.file.length * 0.75 / 1024) + ' КБ <button type="button" class="abtn sm ghost" data-a="nopdf">Убрать PDF</button></span>'
          : '<span class="inp noico"><input type="url" data-f="url" inputmode="url" autocapitalize="off" spellcheck="false" value="' + esc(l.url) + '" placeholder="' + esc(t[1]) + '" aria-label="Ссылка"></span>') +
        (l.type === "doc" && !l.file ? '<span class="pdf"><button type="button" class="abtn sm" data-a="pdf">Загрузить PDF</button> до 3 МБ</span>' : "") +
        '</span><button type="button" class="rm" data-a="rm" aria-label="Удалить кнопку"><svg><use href="#a-x"/></svg></button></li>';
    }).join("");
    drawAddLink();
  }
  $("addLink").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-t]"); if (!b || links.length >= 6) return;
    var type = b.getAttribute("data-t");
    links.push({ id: newLinkId(), type: type, title: LT[type][2], url: "", file: "" });
    drawLinks(); preview();
    var inp = $("ulinks").lastElementChild.querySelector('[data-f="url"]'); if (inp) inp.focus();
  });
  $("ulinks").addEventListener("input", function (e) {
    var f = e.target.getAttribute("data-f"), li = e.target.closest("li"); if (!f || !li) return;
    links[+li.getAttribute("data-i")][f] = e.target.value;
  });
  var pdfFor = -1;
  $("ulinks").addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) return;
    var i = +b.closest("li").getAttribute("data-i"), a = b.getAttribute("data-a");
    if (a === "rm") { var id = links[i].id; links.splice(i, 1); if (cu.order) cu.order = cu.order.filter(function (k) { return k !== id; }); drawLinks(); preview(); }
    if (a === "nopdf") { links[i].file = ""; drawLinks(); preview(); }
    if (a === "pdf") { pdfFor = i; $("pdfFile").click(); }
  });
  $("pdfFile").addEventListener("change", function () {
    var f = this.files[0], i = pdfFor; this.value = ""; if (!f || !links[i]) return;
    if (f.size > 3.2 * 1024 * 1024) return msg("PDF больше 3 МБ. Сожмите его или дайте ссылку на файл.", true);
    var fr = new FileReader();
    fr.onload = function () { links[i].file = String(fr.result).replace(/^data:[^;,]*/, "data:application/pdf"); links[i].url = ""; drawLinks(); preview(); msg("PDF добавлен"); };
    fr.readAsDataURL(f);
  });
  // Links typed without https:// still work: "mysite.kz" -> "https://mysite.kz".
  function normUrl(u, type) {
    u = String(u || "").trim();
    if (!u || /^https?:\/\//i.test(u)) return u;
    if (type === "telegram" && /^@?[a-z0-9_]{4,32}$/i.test(u)) return "https://t.me/" + u.replace(/^@/, "");
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u)) return "https://" + u;
    return u;
  }

  /* ---------- step 8: gallery and reviews ---------- */
  function drawGal() {
    $("galup").innerHTML = gallery.map(function (g, i) {
      return '<span class="gi" style="background-image:url(' + g + ')"><button type="button" data-i="' + i + '" aria-label="Убрать"><svg><use href="#a-x"/></svg></button></span>';
    }).join("") + (gallery.length < 6 ? '<label class="add" for="galFile"><span><svg style="width:22px;height:22px;margin:0 auto 4px"><use href="#a-plus"/></svg>Добавить</span></label>' : "");
  }
  $("galup").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    gallery.splice(+b.getAttribute("data-i"), 1); drawGal(); preview();
  });
  $("galFile").addEventListener("change", function () {
    var files = Array.prototype.slice.call(this.files, 0, 6 - gallery.length); this.value = "";
    if (!files.length) return;
    msg("Обрабатываю фото…");
    files.reduce(function (pr, f) {
      return pr.then(function () {
        return loadImage(f).then(function (r) {
          var big = Math.max(r.im.naturalWidth, r.im.naturalHeight);
          var out = big <= 1200 && r.url.length < 1000000 && /jpe?g|webp/.test(f.type) ? r.url : encode(scaled(r.im, 1200), /png|webp/.test(f.type), 0.88);
          for (var m = 1200; out.length > 1400000 && m > 500; ) { m = Math.round(m * 0.8); out = encode(scaled(r.im, m), false, 0.85); }
          if (gallery.length < 6) gallery.push(out);
        });
      });
    }, Promise.resolve()).then(function () { drawGal(); preview(); msg("Галерея: " + gallery.length + " из 6"); }, function () { msg("Не удалось прочитать фото", true); });
  });
  function drawRvs() {
    $("rvs").innerHTML = reviews.map(function (r, i) {
      return '<li data-i="' + i + '"><span class="lf"><span class="inp noico"><input type="text" data-f="name" maxlength="60" value="' + esc(r.name) + '" placeholder="Имя клиента"></span>' +
        '<span class="inp noico"><textarea data-f="text" maxlength="400" placeholder="Текст отзыва">' + esc(r.text) + "</textarea></span></span>" +
        '<button type="button" class="rm" aria-label="Удалить отзыв"><svg><use href="#a-x"/></svg></button></li>';
    }).join("");
    $("addRv").hidden = reviews.length >= 5;
  }
  $("addRv").onclick = function () { if (reviews.length >= 5) return; reviews.push({ name: "", text: "" }); drawRvs(); $("rvs").lastElementChild.querySelector("input").focus(); };
  $("rvs").addEventListener("input", function (e) {
    var f = e.target.getAttribute("data-f"), li = e.target.closest("li"); if (!f || !li) return;
    reviews[+li.getAttribute("data-i")][f] = e.target.value;
  });
  $("rvs").addEventListener("click", function (e) {
    var b = e.target.closest(".rm"); if (!b) return;
    reviews.splice(+b.closest("li").getAttribute("data-i"), 1); drawRvs(); preview();
  });
  function trId(lg, k) { return "tr_" + lg + "_" + k; }

  /* ---------- form <-> data ---------- */
  function collect() {
    var d = {};
    FIELDS.forEach(function (f) { d[f] = $(f).value.trim(); });
    d.photo = img.photo; d.photo_sm = img.photo_sm || ""; d.photo_cut = photoCut;
    d.company = { name: $("coName").value.trim(), logo_full: img.logo_full, logo_mark: img.logo_mark, c1: $("c1").value, c2: $("c2").value };
    d.video = img.video || "";
    d.links = links.map(function (l) { return { id: l.id, type: l.type, title: String(l.title || "").trim(), url: l.file ? "" : normUrl(l.url, l.type), file: l.file || "" }; })
      .filter(function (l) { return l.url || l.file; });
    d.gallery = gallery.slice();
    d.reviews = reviews.map(function (r) { return { name: String(r.name || "").trim(), text: String(r.text || "").trim() }; }).filter(function (r) { return r.text; });
    d.tr = {};
    TR_LANGS.forEach(function (lg) {
      var o = {}, any = false;
      TR_KEYS.forEach(function (k) { o[k] = $(trId(lg, k)).value.trim(); any = any || !!o[k]; });
      if (any) d.tr[lg] = o;
    });
    var c = {};
    SIMPLE_KEYS.forEach(function (k) { c[k] = cu[k] || ""; });
    c.bg1 = c.bg ? cu.bg1 || $("cuBg1").value : ""; c.bg2 = c.bg === "gradient" || c.bg === "mesh" ? cu.bg2 || $("cuBg2").value : "";
    c.order = cu.order && cu.order.length ? cu.order.slice() : [];
    d.custom = c;
    return d;
  }
  // Until a name is typed the preview shows an example person, so the design is visible from the first step.
  function previewData() {
    var d = collect();
    if (!d.name) for (var k in SAMPLE) if (!d[k]) d[k] = SAMPLE[k];
    return d;
  }
  function setCu(c) { cu = {}; c = c || {}; CU_KEYS.forEach(function (k) { if (c[k] && (k !== "order" || c[k].length)) cu[k] = k === "order" ? c[k].slice() : c[k]; });
    // Old photo values: "circle" / "square" / "xl" are now place + shape + size.
    var old = { circle: ["avatar", "pshape", "circle"], square: ["avatar", "pshape", "rounded"], xl: ["avatar", "psize", "xl"] }[cu.photo];
    if (old) { cu.photo = old[0]; if (!cu[old[1]]) cu[old[1]] = old[2]; }
  }
  function fillCompany(co) {
    co = co || {};
    $("coName").value = co.name || "";
    $("c1").value = co.c1 || "#1d3fa8"; $("c2").value = co.c2 || "#ffb547";
    img.logo_full = co.logo_full || ""; img.logo_mark = co.logo_mark || "";
  }
  function fill(card) {
    var d = card.data || {};
    FIELDS.forEach(function (f) { $(f).value = d[f] || ""; });
    img.photo = d.photo || ""; img.photo_sm = d.photo_sm || ""; photoCut = !!d.photo_cut; img.video = d.video || ""; posterAuto = false;
    links = (d.links || []).map(function (l) { return { id: l.id, type: LT[l.type] ? l.type : "link", title: l.title || "", url: l.url || "", file: l.file || "" }; });
    gallery = (d.gallery || []).slice(); reviews = (d.reviews || []).map(function (r) { return { name: r.name || "", text: r.text || "" }; });
    TR_LANGS.forEach(function (lg) { TR_KEYS.forEach(function (k) { $(trId(lg, k)).value = ((d.tr || {})[lg] || {})[k] || ""; }); });
    $("trBox").open = !!(d.tr && (d.tr.kz || d.tr.en));
    drawLinks(); drawGal(); drawRvs(); vidNote();
    fillCompany(d.company);
    photoNote();
    $("slug").value = card.slug || "";
    setCu(d.custom); syncCu();
    template = card.template || "minimal";
    var t = tplOf(template); if (t) cat = t.cat;
    imgThumbs(); syncTpl(); thumbsDirty = true;
    preview(true, true); showResult(card.slug); selfState(d.edit);
    $("danger").hidden = !current;
  }

  /* Last design (template, constructor, company) is remembered on this device for the next new card. */
  function lastDesign() { try { return JSON.parse(read(LAST) || "null"); } catch (e) { return null; } }
  function rememberDesign() {
    var d = collect();
    var v = JSON.stringify({ template: template, custom: d.custom, company: d.company });
    if (v.length > 1500000) v = JSON.stringify({ template: template, custom: d.custom, company: { name: d.company.name, c1: d.company.c1, c2: d.company.c2 } });
    store(LAST, v);
  }
  function blank(opts) {
    opts = opts || {};
    current = null; visited = {};
    if (opts.keepDesign) {
      // Same design, new person: keep template, constructor and company, clear the personal fields.
      FIELDS.forEach(function (f) { $(f).value = ""; });
      img.photo = ""; img.photo_sm = ""; img.video = ""; photoCut = false; photoNote(); $("slug").value = "";
      links = []; gallery = []; reviews = []; drawLinks(); drawGal(); drawRvs(); vidNote();
      TR_LANGS.forEach(function (lg) { TR_KEYS.forEach(function (k) { $(trId(lg, k)).value = ""; }); });
      [1, 4, 5, 6, 7].forEach(function (n) { visited[n] = true; });
      imgThumbs(); thumbsDirty = true; preview(true); showResult("");
      $("danger").hidden = true; $("lastNote").hidden = true; $("selfBox").hidden = true;
      msg("Дизайн тот же. Впишите данные нового человека.");
      renderList(); go(2);
      return;
    }
    var last = opts.fresh ? null : lastDesign();
    fill({ slug: "", template: last ? last.template : "minimal", data: last ? { custom: last.custom, company: last.company } : {} });
    $("result").hidden = true;
    $("lastNote").hidden = !last;
    if (last) [1, 4, 5, 6, 7].forEach(function (n) { visited[n] = true; });
    msg(last ? "Дизайн как в прошлый раз. Начните с имени." : "Выберите шаблон, потом впишите данные.");
    renderList(); go(1);
  }
  $("freshBtn").onclick = function () { blank({ fresh: true }); };
  $("cloneBtn").onclick = function () { blank({ keepDesign: true }); };
  function load(slug) {
    api("GET", "/api/cards/" + encodeURIComponent(slug)).then(function (c) {
      current = c.slug; visited = {}; for (var i = 1; i <= STEPS; i++) visited[i] = true;
      fill(c); $("lastNote").hidden = true; msg("Редактирование: /" + c.slug); renderList(); go(2);
    }).catch(function (e) { msg(e.message, true); });
  }
  $("newBtn").onclick = function () { blank(); closeList(); };

  function photoNote() {
    $("photoNote").textContent = img.photo ? (photoCut ? "Фото без фона: в шаблонах с большим фото имя встанет за спиной." : "Обычное фото. PNG без фона даёт эффект «имя за спиной».")
      : "Подойдёт любое фото. PNG без фона даёт эффект «имя за спиной».";
  }
  function imgThumbs() {
    $("photoTh").style.backgroundImage = img.photo ? "url(" + img.photo + ")" : "";
    $("photoTh").classList.toggle("has", !!img.photo);
    $("photoClear").hidden = !img.photo;
    $("photoPick").textContent = img.photo ? "Заменить" : "Загрузить";
    $("fullTh").style.backgroundImage = img.logo_full ? "url(" + img.logo_full + ")" : "";
    $("markTh").style.backgroundImage = img.logo_mark ? "url(" + img.logo_mark + ")" : "";
    $("fullClear").hidden = !img.logo_full; $("markClear").hidden = !img.logo_mark;
    $("fullTh").style.backgroundColor = $("markTh").style.backgroundColor = $("c1").value;
  }

  /* ---------- image upload: keep quality ----------
     Small enough files are stored as they are (no re-compression). Big ones are scaled down in halves with
     high-quality smoothing (sharp edges, no jaggies) to a size that is still sharp on 3x phone screens. */
  var loadImage = KIT.loadImage, scaled = KIT.scaled, encode = KIT.encode;
  var LIMIT = 3600000;   // characters of base64 per image (the server accepts up to 5 MB)
  function readLogo(file, max) {
    if (/svg/.test(file.type)) return loadImage(file).then(function (r) { return r.url; });
    return loadImage(file).then(function (r) {
      var big = Math.max(r.im.naturalWidth, r.im.naturalHeight);
      if (big <= max && r.url.length < 900000 && /png|webp/.test(file.type)) return r.url;   // already fine: keep the original
      var c = scaled(r.im, max), out = encode(c, true, 0.95);
      for (var m = max; out.length > LIMIT && m > 400; ) { m = Math.round(m * 0.8); out = encode(scaled(r.im, m), true, 0.92); }
      return out;
    });
  }
  function bindFile(id, field, max) {
    $(id).addEventListener("change", function () {
      var f = this.files[0]; if (!f) return;
      readLogo(f, max).then(function (u) {
        img[field] = u; imgThumbs(); thumbsDirty = true;
        if (field === "logo_full" && !cu.logo && !(tplOf(template) || {}).corp) { cu.logo = "center"; syncCu(); flash("Логотип поставлен по центру. Место можно поменять ниже."); }
        preview(true);
      }).catch(function () { msg("Не удалось прочитать картинку", true); });
    });
  }
  $("photo").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    msg("Обрабатываю фото…");
    loadImage(f).then(function (r) {
      var im = r.im;
      // Transparent corners = photo without background -> name behind the person.
      var probe = scaled(im, 200), g = probe.getContext("2d"), cut = false;
      try {
        var a = g.getImageData(0, 0, probe.width, probe.height).data, w = probe.width, h = probe.height, pts = [[1, 1], [w - 2, 1], [1, Math.round(h / 2)], [w - 2, Math.round(h / 2)]];
        cut = pts.every(function (p) { return a[(p[1] * w + p[0]) * 4 + 3] < 20; });
      } catch (e) {}
      photoCut = cut;
      var max = 1800, big = Math.max(im.naturalWidth, im.naturalHeight);
      var keep = big <= max && r.url.length < LIMIT && (cut ? /png|webp/.test(f.type) : /jpe?g|webp/.test(f.type));
      var out = keep ? r.url : encode(scaled(im, max), cut, 0.92);
      for (var m = max; out.length > LIMIT && m > 700; ) { m = Math.round(m * 0.85); out = encode(scaled(im, m), cut, 0.9); }
      img.photo = out;
      // Small copy for "Save to contacts" (phones want a small JPEG there).
      var sm = scaled(im, 480);
      if (cut) { var bgc = document.createElement("canvas"); bgc.width = sm.width; bgc.height = sm.height; var bg = bgc.getContext("2d"); bg.fillStyle = "#e9edf3"; bg.fillRect(0, 0, sm.width, sm.height); bg.drawImage(sm, 0, 0); sm = bgc; }
      img.photo_sm = sm.toDataURL("image/jpeg", 0.85);
      photoNote(); imgThumbs(); thumbsDirty = true; preview(true);
      msg(keep ? "Фото сохранено без сжатия" : "Фото готово (" + Math.round(out.length * 0.75 / 1024) + " КБ)");
    }).catch(function () { msg("Не удалось прочитать фото", true); });
  });
  bindFile("logoFull", "logo_full", 1400);
  bindFile("logoMark", "logo_mark", 800);
  $("photoPick").onclick = function () { $("photo").click(); };
  $("fullPick").onclick = function () { $("logoFull").click(); };
  $("markPick").onclick = function () { $("logoMark").click(); };
  /* ---------- video or GIF instead of the photo ---------- */
  function vidNote() {
    var v = $("vidTh");
    if (img.video) { if (v.getAttribute("src") !== img.video) v.src = img.video; v.hidden = false; }
    else { v.hidden = true; v.removeAttribute("src"); }
    $("vidClear").hidden = !img.video;
    $("vidPick").textContent = img.video ? "Заменить видео" : "Загрузить видео или GIF";
    $("vidNote").textContent = img.video ? "Видео " + Math.round(img.video.length * 0.75 / 1024) + " КБ. Играет по кругу без звука там, где обычно фото."
      : "Видео играет по кругу там, где обычно фото. Первый кадр станет обложкой. GIF ставится как фото.";
  }
  // Cover frame from the video: used as poster, for "save contact" and for the link preview.
  function posterFrom(url) {
    return new Promise(function (resolve) {
      var v = document.createElement("video"), done = false;
      v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = url;
      var fail = setTimeout(function () { if (!done) { done = true; resolve(null); } }, 6000);
      v.addEventListener("loadeddata", function () { try { v.currentTime = Math.min(0.3, (v.duration || 1) / 3); } catch (e) {} });
      v.addEventListener("seeked", function () {
        if (done) return; done = true; clearTimeout(fail);
        try {
          var w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement("canvas");
          c.width = Math.round(w * k); c.height = Math.round(h * k);
          var g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(v, 0, 0, c.width, c.height);
          resolve(c);
        } catch (e) { resolve(null); }
      });
      v.addEventListener("error", function () { if (!done) { done = true; clearTimeout(fail); resolve(null); } });
    });
  }
  $("vidPick").onclick = function () { $("vidFile").click(); };
  $("vidClear").onclick = function () {
    img.video = ""; $("vidFile").value = "";
    if (posterAuto) { img.photo = ""; img.photo_sm = ""; posterAuto = false; }
    vidNote(); photoNote(); imgThumbs(); thumbsDirty = true; preview(true);
  };
  $("vidFile").addEventListener("change", function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    if (/gif/.test(f.type)) {
      // GIF: kept as it is (re-drawing it on a canvas would stop the animation).
      if (f.size > 2.6 * 1024 * 1024) return msg("GIF больше 2,5 МБ. Лучше загрузите MP4, он легче.", true);
      return loadImage(f).then(function (r) {
        img.photo = r.url; photoCut = false; posterAuto = false; img.video = "";
        img.photo_sm = scaled(r.im, 480).toDataURL("image/jpeg", 0.85);
        vidNote(); photoNote(); imgThumbs(); thumbsDirty = true; preview(true); msg("GIF поставлен вместо фото");
      }).catch(function () { msg("Не удалось прочитать GIF", true); });
    }
    if (f.size > 4.5 * 1024 * 1024) return msg("Видео больше 4 МБ. Обрежьте до 5–10 секунд или сожмите и загрузите снова.", true);
    msg("Загружаю видео…");
    var fr = new FileReader();
    fr.onload = function () {
      img.video = String(fr.result).replace(/^data:video\/quicktime/, "data:video/mp4").replace(/^data:(application\/octet-stream|);/, "data:video/mp4;");
      vidNote();
      posterFrom(img.video).then(function (c) {
        if (c && (!img.photo || posterAuto)) {
          img.photo = c.toDataURL("image/jpeg", 0.9); img.photo_sm = scaled(c, 480).toDataURL("image/jpeg", 0.85); photoCut = false; posterAuto = true;
        }
        photoNote(); imgThumbs(); thumbsDirty = true; preview(true);
        msg(c ? "Видео готово" : "Видео загружено. Браузер не показал кадр, поэтому обложкой будет фото, если оно есть.");
      });
    };
    fr.onerror = function () { msg("Не удалось прочитать видео", true); };
    fr.readAsDataURL(f);
  });
  $("photoClear").onclick = function () { img.photo = ""; img.photo_sm = ""; photoCut = false; $("photo").value = ""; photoNote(); imgThumbs(); thumbsDirty = true; preview(true); };
  $("fullClear").onclick = function () { img.logo_full = ""; $("logoFull").value = ""; imgThumbs(); preview(true); };
  $("markClear").onclick = function () { img.logo_mark = ""; $("logoMark").value = ""; imgThumbs(); preview(); };

  /* ---------- preview ---------- */
  var pt;
  // play = show the loading animation; other edits redraw without it so the preview does not blink.
  function preview(top, play) {
    clearTimeout(pt);
    pt = setTimeout(function () {
      var data = previewData(); data.template = template;
      if (!play) { var c = {}; for (var k in data.custom) c[k] = data.custom[k]; c.intro = "none"; data.custom = c; }
      var y = $("scroll").scrollTop;
      NFC.render($("stage"), data, { url: base + "/" + ($("slug").value.trim() || "imya"), inBox: true, scroller: $("scroll"), dark: !!cu.dark });
      $("scroll").scrollTop = top ? 0 : y;
    }, top ? 30 : 160);
  }
  $("f").addEventListener("input", function (e) {
    var t = e.target;
    if (t.type === "file" || t.id === "cuAcc") return;
    if (t.closest("#ulinks") && step === 7) drawOrder();
    if (t.id === "c1") imgThumbs();
    if (t.id !== "slug") thumbsDirty = true;
    preview(t.id === "cuBg1" || t.id === "cuBg2" || t.id === "c1" || t.id === "c2");
  });
  $("replay").onclick = $("replay2").onclick = function () { preview(true, true); };
  $("pvFull").onclick = function () { document.body.classList.add("pv-open"); preview(true, true); };
  $("pvClose").onclick = function () { document.body.classList.remove("pv-open"); };
  $("pvMin").onclick = function () { document.body.classList.add("pv-min"); store("nfc-pv-min", "1"); };
  $("pvShow").onclick = function () { document.body.classList.remove("pv-min"); store("nfc-pv-min", null); };
  if (read("nfc-pv-min")) document.body.classList.add("pv-min");
  // While typing on a phone the pinned preview gets smaller so the field stays visible above the keyboard.
  document.addEventListener("focusin", function (e) { if (e.target.matches("#f input[type=text],#f input[type=tel],#f input[type=email],#f input[type=url],#f textarea")) document.body.classList.add("typing"); });
  document.addEventListener("focusout", function () { setTimeout(function () { var a = document.activeElement; if (!a || !a.matches("#f input,#f textarea")) document.body.classList.remove("typing"); }, 50); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { document.body.classList.remove("pv-open"); closeList(); } });

  /* ---------- link: auto from the name ---------- */
  var TR = { а: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", і: "i", к: "k", қ: "k", л: "l", м: "m", н: "n", ң: "n",
    о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "h", һ: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", ә: "a" };
  function slugify(s) {
    return String(s || "").toLowerCase().split("").map(function (ch) { return TR.hasOwnProperty(ch) ? TR[ch] : ch; }).join("")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
  }
  $("slug").addEventListener("input", function () { this.value = this.value.toLowerCase().replace(/[^a-z0-9-]/g, ""); });

  /* ---------- save / delete ---------- */
  var ft;
  // On a phone the message floats above the bar, so plain notes fade out on their own.
  function msg(t, err) {
    clearTimeout(ft); $("msg").textContent = t; $("msg").className = "msg" + (err ? " err" : t === "Сохранено" ? " ok" : "");
    if (!err && t !== "Сохраняю…" && phone()) ft = setTimeout(function () { $("msg").textContent = ""; }, 3500);
  }
  function flash(t) {
    var old = $("msg").textContent, cls = $("msg").className; msg(t);
    clearTimeout(ft); ft = setTimeout(function () { $("msg").textContent = phone() ? "" : old; $("msg").className = cls; }, 2600);
  }
  /* ---------- link preview picture (WhatsApp / Telegram): photo, name and role in the card colours ---------- */
  function makeOg(d) { return KIT.makeOg(d, { stage: $("stage"), tpl: tplOf(template), link: base + "/" + ($("slug").value.trim() || "") }); }

  $("f").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!$("name").value.trim()) { go(2); $("name").focus(); return msg("Впишите имя", true); }
    if (!$("slug").value.trim()) $("slug").value = slugify($("name").value);
    var slug = $("slug").value.trim();
    $("save").disabled = true; msg("Сохраняю…");
    var data = collect();
    makeOg(data).then(function (og) { data.og = og; return api("POST", "/api/cards", { slug: slug, original: current, template: template, data: data }); })
      .then(function () {
        current = slug; msg("Сохранено"); rememberDesign();
        showResult(current); refreshList(); go(STEPS); $("danger").hidden = false; if ($("selfBox").hidden) selfState(null);
      })
      .catch(function (err) { if (err.message === "auth") return; msg(err.message, true); if (/Ссылк|Адрес/.test(err.message)) go(STEPS); })
      .then(function () { $("save").disabled = false; });
  });
  $("del").onclick = function () {
    var b = $("del");
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Точно удалить?"; setTimeout(function () { b.dataset.sure = ""; b.textContent = "Удалить"; }, 3000); return; }
    api("DELETE", "/api/cards/" + encodeURIComponent(current)).then(function () { b.dataset.sure = ""; b.textContent = "Удалить"; blank(); refreshList(); msg("Удалено"); })
      .catch(function (err) { if (err.message !== "auth") msg(err.message, true); });
  };

  /* ---------- edit link for the card owner ---------- */
  var selfDays = 7;
  function fmtDate(ms) { var d = new Date(ms); return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) + ", " + d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }); }
  function selfState(edit, url) {
    $("selfBox").hidden = !current;
    var on = !!(edit && edit.exp > Date.now());
    $("selfOff").hidden = !on;
    $("selfRes").hidden = !url;
    $("selfMake").lastChild.textContent = on ? "Создать новую ссылку" : "Создать ссылку для правки";
    $("selfState").textContent = on ? "Ссылка действует до " + fmtDate(edit.exp) + " или до первого сохранения." + (url ? "" : " Сам адрес хранится только у того, кому вы его отправили. Новая ссылка заменит старую.")
      : "Ссылка работает до первого сохранения или до конца срока. Новую можно сделать в любой момент.";
    if (url) {
      $("selfLink").href = url; $("selfLink").textContent = url.replace(/^https?:\/\//, "");
      $("selfWa").href = "https://wa.me/?text=" + encodeURIComponent("Здравствуйте! По этой ссылке можно самому поправить свою визитку: " + url + "\nПосле сохранения ссылка перестанет работать.");
      $("selfCopy").onclick = function () {
        var done = function () { $("selfCopy").textContent = "Скопировано"; setTimeout(function () { $("selfCopy").textContent = "Скопировать"; }, 1500); };
        try { navigator.clipboard.writeText(url).then(done, function () { msg(url); }); } catch (e) { msg(url); }
      };
    }
  }
  $("tDays").addEventListener("click", function (e) {
    var b = e.target.closest(".tile"); if (!b) return;
    selfDays = +b.getAttribute("data-v");
    this.querySelectorAll(".tile").forEach(function (x) { x.classList.toggle("on", x === b); });
  });
  $("selfMake").onclick = function () {
    if (!current) return msg("Сначала сохраните визитку", true);
    api("POST", "/api/cards/" + encodeURIComponent(current) + "/edit-link", { days: selfDays })
      .then(function (j) { selfState({ exp: j.exp }, j.url); msg("Ссылка для правки готова"); })
      .catch(function (err) { if (err.message !== "auth") msg(err.message, true); });
  };
  $("selfOff").onclick = function () {
    api("DELETE", "/api/cards/" + encodeURIComponent(current) + "/edit-link")
      .then(function () { selfState(null); msg("Ссылка отозвана"); })
      .catch(function (err) { if (err.message !== "auth") msg(err.message, true); });
  };

  /* ---------- link + QR ---------- */
  function showResult(slug) {
    if (!slug || !current) { $("result").hidden = true; return; }
    var url = base + "/" + slug;
    $("result").hidden = false; $("link").href = url; $("link").textContent = url.replace(/^https?:\/\//, ""); $("openCard").href = url;
    $("copyLink").onclick = function () {
      var done = function () { $("copyLink").textContent = "Скопировано"; setTimeout(function () { $("copyLink").textContent = "Скопировать ссылку"; }, 1500); };
      try { navigator.clipboard.writeText(url).then(done, function () { msg(url); }); } catch (e) { msg(url); }
    };
    if (typeof qrcode !== "function") return;
    var q = qrcode(0, "M"); q.addData(url); q.make();
    var m = q.getModuleCount(), d = "";
    for (var r = 0; r < m; r++) for (var c = 0; c < m; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    $("qr").innerHTML = '<svg viewBox="0 0 ' + m + " " + m + '" shape-rendering="crispEdges"><path d="' + d + '"/></svg>';
    $("dlQr").onclick = function () {
      var px = 24, pad = 4, size = (m + pad * 2) * px, cv = document.createElement("canvas");
      cv.width = cv.height = size;
      var g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
      for (var r = 0; r < m; r++) for (var c = 0; c < m; c++) if (q.isDark(r, c)) g.fillRect((c + pad) * px, (r + pad) * px, px, px);
      var a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = "qr-" + slug + ".png"; a.click();
    };
  }

  /* ---------- install as an app ---------- */
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {});
  var installEvt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; $("installBtn").hidden = false; });
  $("installBtn").onclick = function () {
    if (!installEvt) return;
    installEvt.prompt();
    installEvt.userChoice.then(function () { installEvt = null; $("installBtn").hidden = true; });
  };
  if (!standalone) {
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    $("instHint").hidden = false;
    $("instHint").textContent = ios ? "Как приложение: в Safari нажмите «Поделиться», затем «На экран Домой»."
      : "Как приложение: в меню браузера выберите «Установить приложение» или «Добавить на главный экран».";
  }

  if (key) start(); else showLogin();
})();
