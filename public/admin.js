(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "nfc-admin-key";
  var key = "";
  try { key = sessionStorage.getItem(KEY) || ""; } catch (e) {}
  var base = location.origin;
  var current = null;           // slug being edited (null = new card)
  var template = "minimal";
  var img = { photo: "", logo_full: "", logo_mark: "" }, photoCut = false;
  var cu = {};                   // constructor overrides: intro, layout, bg, bg1, bg2, accent, font, icons
  var step = 1, cat = "min", thumbsDirty = true, allCards = [];
  var FIELDS = ["name", "role", "city", "dept", "tag", "phone", "whatsapp", "gis", "addr", "instagram", "tiktok", "email"];
  var phone = function () { return matchMedia("(max-width:820px)").matches; };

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

  /* ---------- login ---------- */
  function showLogin(err) { $("app").hidden = true; $("login").hidden = false; $("loginErr").textContent = err || ""; }
  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    key = $("pw").value;
    try { sessionStorage.setItem(KEY, key); } catch (err) {}
    start();
  });
  $("logout").onclick = function () { key = ""; try { sessionStorage.removeItem(KEY); } catch (e) {} showLogin(); };

  function start() {
    api("GET", "/api/cards").then(function (j) {
      base = j.base || base;
      $("login").hidden = true; $("app").hidden = false;
      $("base").textContent = base.replace(/^https?:\/\//, "") + "/";
      allCards = j.cards || []; renderList();
      buildTiles();
      if (!current) blank();
    }).catch(function (e) { if (e.message !== "auth") showLogin(e.message); });
  }

  /* ---------- steps ---------- */
  function go(n) {
    step = n;
    document.querySelectorAll("#steps button").forEach(function (b) { b.classList.toggle("on", +b.getAttribute("data-s") === n); });
    document.querySelectorAll(".step").forEach(function (s) { s.hidden = +s.getAttribute("data-step") !== n; });
    $("nextBtn").hidden = n === 3;
    if (n === 2 && thumbsDirty) drawThumbs();
    if (n === 3 && !$("slug").value.trim()) $("slug").placeholder = slugify($("name").value) || "aigerim";
    var top = $("f").getBoundingClientRect().top + window.scrollY - (phone() ? 56 : 80);
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }
  $("steps").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) go(+b.getAttribute("data-s")); });
  $("nextBtn").onclick = function () { go(Math.min(3, step + 1)); };

  /* ---------- card list (drawer on small screens) ---------- */
  function initials(n) { return String(n || "?").trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ""; }).join("").toUpperCase() || "?"; }
  function renderList() {
    var ul = $("cardList"), q = $("search").value.trim().toLowerCase();
    var list = allCards.filter(function (c) { return !q || (String(c.name || "") + " " + c.slug).toLowerCase().indexOf(q) >= 0; });
    if (!allCards.length) { ul.innerHTML = '<li class="empty">Пока нет визиток. Заполните форму и нажмите «Сохранить».</li>'; return; }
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

  /* ---------- templates: category tabs + live thumbnails ---------- */
  function tplOf(id) { return NFC.templates.filter(function (x) { return x.id === id; })[0]; }
  function drawCats() {
    $("cats").innerHTML = NFC.cats.map(function (c) { return '<button type="button" role="tab" data-c="' + c.id + '" class="' + (c.id === cat ? "on" : "") + '">' + c.n + "</button>"; }).join("");
  }
  function drawThumbs() {
    thumbsDirty = false;
    drawCats();
    var box = $("thumbs"), data = collect();
    data.custom = { intro: "none" };
    box.innerHTML = "";
    NFC.templates.filter(function (t) { return t.cat === cat; }).forEach(function (t, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "thumb" + (t.id === template ? " on" : ""); b.setAttribute("data-t", t.id);
      b.innerHTML = '<span class="win"><span class="mini"><main class="stage"></main></span></span><span></span>';
      b.lastChild.textContent = (i + 1) + ". " + t.n;
      box.appendChild(b);
      var win = b.firstChild, mini = win.firstChild, st = mini.firstChild;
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
    syncTpl(); preview(true, true);
    if (phone()) flash("Шаблон: " + tplOf(template).n + ". Нажмите «Превью», чтобы посмотреть.");
  });
  function syncTpl() {
    var t = tplOf(template) || NFC.templates[0];
    template = t.id;
    $("corpbox").hidden = !t.corp;
    $("halykNote").hidden = t.preset !== "halyk";
    $("coColors").hidden = t.preset === "halyk";
  }

  /* ---------- constructor tiles ---------- */
  var INTRO_N = { stack: ["Плавно", "↑"], blur: ["Из размытия", "◌"], nfc: ["NFC-волна", ")))"], curtain: ["Шторка", "▤"], ink: ["Клякса", "●"],
    ring: ["Кольцо", "◯"], wipe: ["Полоса", "▶"], counter: ["Счётчик", "%"], type: ["Печать имени", "Аа|"], logo: ["Логотип", "★"] };
  var LAYOUT_G = { list: "☰", frame: "▢", bento: "▦", hero: "▀", photo: "◩", cwave: "〰", chead: "▬", cbadge: "◉" };
  var BG_N = { solid: ["Цвет", "■"], gradient: ["Градиент", "◐"], pattern: ["Узор", "▩"], photo: ["Размытое фото", "◫"] };
  var FONTS = { manrope: ["Manrope", "Manrope"], unbounded: ["Unbounded", "Unbounded"], rubik: ["Rubik", "Rubik"], playfair: ["Playfair", "Playfair Display"], mono: ["Моно", "JetBrains Mono"] };
  var ACC = ["#2f5bea", "#0e9f6e", "#009772", "#d63031", "#e67e22", "#8e44ad", "#e84393", "#111827"];

  function tiles(id, prop, items) {
    // items: [[value, label, glyph, extraClass, glyphStyle]]
    $(id).innerHTML = items.map(function (it) {
      return '<button type="button" class="tile ' + (it[3] || "") + '" data-v="' + it[0] + '"><span class="gl"' + (it[4] ? ' style="' + it[4] + '"' : "") + ">" + it[2] + "</span>" + it[1] + "</button>";
    }).join("");
    $(id).setAttribute("data-prop", prop);
  }
  function buildTiles() {
    if ($("tIntro").childElementCount) return;
    var same = ["", "Как в шаблоне", "✓"];
    tiles("tIntro", "intro", [same, ["none", "Без анимации", "—"]].concat(NFC.intros.map(function (k) { return [k, (INTRO_N[k] || [k])[0], (INTRO_N[k] || ["", "•"])[1]]; })));
    tiles("tLayout", "layout", [same].concat(Object.keys(NFC.layouts).map(function (k) { return [k, NFC.layouts[k], LAYOUT_G[k] || "▢"]; })));
    tiles("tBg", "bg", [same].concat(Object.keys(BG_N).map(function (k) { return [k, BG_N[k][0], BG_N[k][1]]; })));
    tiles("tFont", "font", [same].concat(Object.keys(FONTS).map(function (k) { return [k, FONTS[k][0], "Аа", "font-tile", "font-family:'" + FONTS[k][1] + "'"]; })));
    tiles("tIcons", "icons", [same, ["accent", "Цветные", "◆"], ["mono", "Одним цветом", "◇"]]);
    $("tAcc").innerHTML = '<button type="button" class="sw none" data-v="" title="Как в шаблоне" aria-label="Как в шаблоне"></button>' +
      ACC.map(function (c) { return '<button type="button" class="sw" data-v="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>'; }).join("") +
      '<label class="sw custom" title="Свой цвет"><input type="color" id="cuAcc" value="#2f5bea" aria-label="Свой цвет"></label>';
    $("cuAcc").addEventListener("input", function () { cu.accent = this.value; syncCu(); preview(); });
  }
  ["tIntro", "tLayout", "tBg", "tFont", "tIcons"].forEach(function (id) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest(".tile"); if (!b) return;
      var prop = this.getAttribute("data-prop");
      cu[prop] = b.getAttribute("data-v");
      if (prop === "bg" && cu.bg && !cu.bg1) { cu.bg1 = $("cuBg1").value; cu.bg2 = $("cuBg2").value; }
      syncCu(); preview(true, prop === "intro");
      if (prop === "intro" && phone() && cu.intro && cu.intro !== "none") flash("Анимация выбрана. Посмотреть: «Превью».");
    });
  });
  $("tAcc").addEventListener("click", function (e) {
    var b = e.target.closest("button.sw"); if (!b) return;
    cu.accent = b.getAttribute("data-v"); syncCu(); preview();
  });
  $("cuBg1").addEventListener("input", function () { cu.bg1 = this.value; });
  $("cuBg2").addEventListener("input", function () { cu.bg2 = this.value; });
  function syncCu() {
    ["tIntro", "tLayout", "tBg", "tFont", "tIcons"].forEach(function (id) {
      var v = cu[$(id).getAttribute("data-prop")] || "";
      $(id).querySelectorAll(".tile").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    });
    var acc = cu.accent || "", matched = false;
    $("tAcc").querySelectorAll("button.sw").forEach(function (b) { var on = b.getAttribute("data-v") === acc; matched = matched || on; b.classList.toggle("on", on); });
    var custom = $("tAcc").querySelector(".custom");
    custom.classList.toggle("on", !!acc && !matched);
    if (acc && !matched) { custom.style.background = acc; $("cuAcc").value = acc; } else custom.style.background = "";
    $("bgColors").hidden = !cu.bg || cu.bg === "photo";
    $("bg2Row").hidden = cu.bg !== "gradient";
    $("cuBg1").value = cu.bg1 || "#f3f5f8"; $("cuBg2").value = cu.bg2 || "#c9d6ff";
  }
  $("cuReset").onclick = function () { cu = {}; syncCu(); preview(true); flash("Настройки сброшены к шаблону"); };

  /* ---------- form <-> data ---------- */
  function collect() {
    var d = {};
    FIELDS.forEach(function (f) { d[f] = $(f).value.trim(); });
    d.photo = img.photo; d.photo_cut = photoCut;
    d.company = { name: $("coName").value.trim(), logo_full: img.logo_full, logo_mark: img.logo_mark, c1: $("c1").value, c2: $("c2").value };
    var c = {};
    ["intro", "layout", "bg", "accent", "font", "icons"].forEach(function (k) { c[k] = cu[k] || ""; });
    c.bg1 = c.bg ? cu.bg1 || $("cuBg1").value : ""; c.bg2 = c.bg === "gradient" ? cu.bg2 || $("cuBg2").value : "";
    d.custom = c;
    return d;
  }
  function fill(card) {
    var d = card.data || {};
    FIELDS.forEach(function (f) { $(f).value = d[f] || ""; });
    var co = d.company || {};
    $("coName").value = co.name || "";
    $("c1").value = co.c1 || "#009772"; $("c2").value = co.c2 || "#ffd150";
    img = { photo: d.photo || "", logo_full: co.logo_full || "", logo_mark: co.logo_mark || "" }; photoCut = !!d.photo_cut;
    $("photoNote").textContent = img.photo ? (photoCut ? "Фото без фона: имя встанет за спиной человека." : "Обычное фото.") : "PNG без фона даёт эффект «имя за спиной» в шаблонах с большим фото.";
    $("slug").value = card.slug || "";
    var c = d.custom || {};
    cu = {}; for (var k in c) if (c[k]) cu[k] = c[k];
    syncCu();
    template = card.template || "minimal";
    var t = tplOf(template); if (t) cat = t.cat;
    imgThumbs(); syncTpl(); thumbsDirty = true; if (step === 2) drawThumbs();
    preview(true, true); showResult(card.slug);
    $("danger").hidden = !current;
  }
  function blank() {
    current = null;
    fill({ slug: "", template: "minimal", data: {
      name: "Айгерим Сапарова", role: "Дизайнер интерьеров", city: "Алматы", phone: "+7 701 234 56 78",
      gis: "https://2gis.kz/almaty", addr: "пр. Абая, 150", instagram: "@aigerim.interior", tiktok: "@aigerim.design"
    } });
    $("result").hidden = true;
    msg("Это пример. Замените данные на свои.");
    renderList(); go(1);
  }
  function load(slug) {
    api("GET", "/api/cards/" + encodeURIComponent(slug)).then(function (c) {
      current = c.slug; fill(c); msg("Редактирование: /" + c.slug); renderList(); go(1);
    }).catch(function (e) { msg(e.message, true); });
  }
  $("newBtn").onclick = function () { blank(); closeList(); };

  function imgThumbs() {
    $("photoTh").style.backgroundImage = img.photo ? "url(" + img.photo + ")" : "";
    $("photoTh").classList.toggle("has", !!img.photo);
    $("photoClear").hidden = !img.photo;
    $("photoPick").textContent = img.photo ? "Заменить" : "Загрузить";
    $("fullTh").style.backgroundImage = img.logo_full ? "url(" + img.logo_full + ")" : "";
    $("markTh").style.backgroundImage = img.logo_mark ? "url(" + img.logo_mark + ")" : "";
    $("fullTh").style.backgroundColor = $("markTh").style.backgroundColor = $("c1").value;
  }

  /* ---------- image upload: shrink on a canvas ---------- */
  function readImage(file, max, type) {
    return new Promise(function (resolve, reject) {
      var fr = new FileReader();
      fr.onload = function () {
        if (/svg/.test(file.type)) return resolve(fr.result);
        var im = new Image();
        im.onload = function () {
          var k = Math.min(1, max / Math.max(im.width, im.height));
          var c = document.createElement("canvas");
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL(type, 0.85));
        };
        im.onerror = reject; im.src = fr.result;
      };
      fr.onerror = reject; fr.readAsDataURL(file);
    });
  }
  function bindFile(id, field, max, type) {
    $(id).addEventListener("change", function () {
      var f = this.files[0]; if (!f) return;
      readImage(f, max, type).then(function (u) { img[field] = u; imgThumbs(); thumbsDirty = true; preview(true); }).catch(function () { msg("Не удалось прочитать картинку", true); });
    });
  }
  $("photo").addEventListener("change", function () {
    var f = this.files[0]; if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height);
        // Transparent corners = photo without background -> name behind the person.
        var cut = false;
        try {
          var a = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height, pts = [[2, 2], [w - 3, 2], [2, Math.round(h / 2)], [w - 3, Math.round(h / 2)]];
          cut = pts.every(function (p) { return a[(p[1] * w + p[0]) * 4 + 3] < 20; });
        } catch (e) {}
        photoCut = cut;
        img.photo = cut ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.82);
        if (img.photo.length > 1400000) { var k2 = 0.7; c.width *= k2; c.height *= k2; g.drawImage(im, 0, 0, c.width, c.height); img.photo = cut ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.8); }
        $("photoNote").textContent = cut ? "Фото без фона: имя встанет за спиной человека." : "Обычное фото. Для эффекта «имя за спиной» загрузите PNG без фона.";
        imgThumbs(); thumbsDirty = true; preview(true);
      };
      im.onerror = function () { msg("Не удалось прочитать фото", true); };
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
  bindFile("logoFull", "logo_full", 640, "image/png");
  bindFile("logoMark", "logo_mark", 320, "image/png");
  $("photoPick").onclick = function () { $("photo").click(); };
  $("fullPick").onclick = function () { $("logoFull").click(); };
  $("markPick").onclick = function () { $("logoMark").click(); };
  $("photoClear").onclick = function () {
    img.photo = ""; photoCut = false; $("photo").value = "";
    $("photoNote").textContent = "PNG без фона даёт эффект «имя за спиной» в шаблонах с большим фото.";
    imgThumbs(); thumbsDirty = true; preview(true);
  };

  /* ---------- preview ---------- */
  var pt;
  // play = show the loading animation; other edits redraw without it so the preview does not blink.
  function preview(top, play) {
    clearTimeout(pt);
    pt = setTimeout(function () {
      var data = collect(); data.template = template;
      if (!play) { var c = {}; for (var k in data.custom) c[k] = data.custom[k]; c.intro = "none"; data.custom = c; }
      var y = $("scroll").scrollTop;
      NFC.render($("stage"), data, { url: base + "/" + ($("slug").value.trim() || "imya"), inBox: true, scroller: $("scroll") });
      $("scroll").scrollTop = top ? 0 : y;
    }, top ? 30 : 200);
  }
  $("f").addEventListener("input", function (e) {
    var t = e.target;
    if (t.type === "file" || t.id === "cuAcc") return;
    if (t.id === "c1") imgThumbs();
    if (t.id !== "slug") thumbsDirty = true;
    preview(t.id === "cuBg1" || t.id === "cuBg2" || t.id === "c1" || t.id === "c2");
  });
  $("replay").onclick = function () { preview(true, true); };
  $("pvBtn").onclick = function () { document.body.classList.add("pv-open"); preview(true, true); };
  $("pvClose").onclick = function () { document.body.classList.remove("pv-open"); };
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
  // On a phone the message floats above the bar as a toast, so plain notes fade out on their own.
  function msg(t, err) {
    clearTimeout(ft); $("msg").textContent = t; $("msg").className = "msg" + (err ? " err" : t === "Сохранено" ? " ok" : "");
    if (!err && t !== "Сохраняю…" && phone()) ft = setTimeout(function () { $("msg").textContent = ""; }, 3500);
  }
  function flash(t) {
    var old = $("msg").textContent, cls = $("msg").className; msg(t);
    clearTimeout(ft); ft = setTimeout(function () { $("msg").textContent = phone() ? "" : old; $("msg").className = cls; }, 2600);
  }
  $("f").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!$("name").value.trim()) { go(1); $("name").focus(); return msg("Укажите имя", true); }
    if (!$("slug").value.trim()) $("slug").value = slugify($("name").value);
    var slug = $("slug").value.trim();
    $("save").disabled = true; msg("Сохраняю…");
    api("POST", "/api/cards", { slug: slug, original: current, template: template, data: collect() })
      .then(function () {
        current = slug; msg("Сохранено");
        showResult(current); refreshList(); go(3); $("danger").hidden = false;
      })
      .catch(function (err) { if (err.message === "auth") return; msg(err.message, true); if (/Ссылк|Адрес/.test(err.message)) go(3); })
      .then(function () { $("save").disabled = false; });
  });
  $("del").onclick = function () {
    var b = $("del");
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Точно удалить?"; setTimeout(function () { b.dataset.sure = ""; b.textContent = "Удалить"; }, 3000); return; }
    api("DELETE", "/api/cards/" + encodeURIComponent(current)).then(function () { b.dataset.sure = ""; b.textContent = "Удалить"; blank(); refreshList(); msg("Удалено"); })
      .catch(function (err) { if (err.message !== "auth") msg(err.message, true); });
  };

  /* ---------- link + QR ---------- */
  function showResult(slug) {
    if (!slug || !current) { $("result").hidden = true; return; }
    var url = base + "/" + slug;
    $("result").hidden = false; $("link").href = url; $("link").textContent = url.replace(/^https?:\/\//, ""); $("openCard").href = url;
    $("copyLink").onclick = function () {
      var done = function () { $("copyLink").textContent = "Скопировано"; setTimeout(function () { $("copyLink").textContent = "Скопировать ссылку"; }, 1500); };
      try { navigator.clipboard.writeText(url).then(done, function () { prompt("Ссылка:", url); }); } catch (e) { prompt("Ссылка:", url); }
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

  if (key) start(); else showLogin();
})();
