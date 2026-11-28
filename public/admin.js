(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "nfc-admin-key";
  var key = "";
  try { key = sessionStorage.getItem(KEY) || ""; } catch (e) {}
  var base = location.origin;
  var current = null; // slug being edited (null = new)
  var template = "minimal";
  var img = { photo: "", logo_full: "", logo_mark: "" }, photoCut = false;
  var FIELDS = ["name", "role", "city", "dept", "tag", "phone", "whatsapp", "gis", "addr", "instagram", "tiktok", "email"];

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
      renderList(j.cards);
      if (!current) blank();
    }).catch(function (e) { if (e.message !== "auth") showLogin(e.message); });
  }

  /* ---------- list ---------- */
  function renderList(cards) {
    var ul = $("cardList");
    if (!cards.length) { ul.innerHTML = '<li class="empty">Пока нет визиток. Заполните форму справа.</li>'; return; }
    ul.innerHTML = "";
    cards.forEach(function (c) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.className = c.slug === current ? "on" : "";
      b.innerHTML = "<span></span><small></small>";
      b.firstChild.textContent = c.name || c.slug;
      b.lastChild.textContent = "/" + c.slug;
      b.onclick = function () { load(c.slug); };
      li.appendChild(b); ul.appendChild(li);
    });
  }
  function refreshList() { api("GET", "/api/cards").then(function (j) { renderList(j.cards); }).catch(function () {}); }

  /* ---------- templates ---------- */
  /* Category tabs, then the 10 templates of that category. */
  var cat = "min";
  function tplOf(id) { return NFC.templates.filter(function (x) { return x.id === id; })[0]; }
  function drawTpls() {
    $("cats").innerHTML = NFC.cats.map(function (c) { return '<button type="button" data-c="' + c.id + '" class="' + (c.id === cat ? "on" : "") + '">' + c.n + "</button>"; }).join("");
    $("tpls").innerHTML = NFC.templates.filter(function (t) { return t.cat === cat; }).map(function (t, i) {
      return '<button type="button" data-t="' + t.id + '" class="' + (t.id === template ? "on" : "") + '">' + (i + 1) + " · " + t.n + "</button>";
    }).join("");
  }
  $("cats").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    cat = b.getAttribute("data-c");
    var first = NFC.templates.filter(function (t) { return t.cat === cat; })[0];
    template = first.id; syncTpl(); preview();
  });
  $("tpls").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    template = b.getAttribute("data-t"); syncTpl(); preview();
  });
  function syncTpl() {
    var t = tplOf(template) || NFC.templates[0];
    template = t.id; cat = t.cat; drawTpls();
    $("corpbox").hidden = !t.corp;
    $("halykNote").hidden = t.preset !== "halyk";
    $("colorRow1").hidden = $("colorRow2").hidden = t.preset === "halyk";
  }

  /* ---------- form <-> data ---------- */
  function collect() {
    var d = {};
    FIELDS.forEach(function (f) { d[f] = $(f).value.trim(); });
    d.photo = img.photo; d.photo_cut = photoCut;
    d.company = { name: $("coName").value.trim(), logo_full: img.logo_full, logo_mark: img.logo_mark, c1: $("c1").value, c2: $("c2").value };
    d.custom = {
      intro: $("cuIntro").value, layout: $("cuLayout").value, bg: $("cuBg").value, bg1: $("cuBg1").value, bg2: $("cuBg2").value,
      accent: $("cuAccOn").checked ? $("cuAcc").value : "", font: $("cuFont").value, icons: $("cuIcons").value
    };
    return d;
  }
  function fill(card) {
    var d = card.data || {};
    FIELDS.forEach(function (f) { $(f).value = d[f] || ""; });
    var co = d.company || {};
    $("coName").value = co.name || "";
    $("c1").value = co.c1 || "#009772"; $("c2").value = co.c2 || "#ffd150";
    img = { photo: d.photo || "", logo_full: co.logo_full || "", logo_mark: co.logo_mark || "" }; photoCut = !!d.photo_cut;
    $("slug").value = card.slug || "";
    var cu = d.custom || {};
    $("cuIntro").value = cu.intro || ""; $("cuLayout").value = cu.layout || ""; $("cuBg").value = cu.bg || "";
    $("cuBg1").value = cu.bg1 || "#f3f5f8"; $("cuBg2").value = cu.bg2 || "#c9d6ff";
    $("cuAccOn").checked = !!cu.accent; $("cuAcc").value = cu.accent || "#2f5bea";
    $("cuFont").value = cu.font || ""; $("cuIcons").value = cu.icons || "";
    syncCu();
    template = card.template || "minimal";
    thumbs(); syncTpl(); preview(); showResult(card.slug);
  }
  function blank() {
    current = null;
    fill({ slug: "", template: "minimal", data: {
      name: "Айгерим Сапарова", role: "Дизайнер интерьеров", city: "Алматы", phone: "+7 701 234 56 78",
      gis: "https://2gis.kz/almaty", addr: "пр. Абая, 150", instagram: "@aigerim.interior", tiktok: "@aigerim.design"
    } });
    $("result").hidden = true; $("del").hidden = true; $("msg").textContent = "Пример заполнения. Замените данные.";
    $("msg").className = "msg";
    refreshList();
  }
  function load(slug) {
    api("GET", "/api/cards/" + encodeURIComponent(slug)).then(function (c) {
      current = c.slug; fill(c); $("del").hidden = false; $("msg").textContent = ""; refreshList();
    }).catch(function (e) { msg(e.message, true); });
  }
  $("newBtn").onclick = blank;

  /* ---------- constructor ---------- */
  $("cuLayout").innerHTML += Object.keys(NFC.layouts).map(function (k) { return '<option value="' + k + '">' + NFC.layouts[k] + "</option>"; }).join("");
  function syncCu() {
    var bg = $("cuBg").value;
    $("bgColors").hidden = !bg || bg === "photo";
    $("bg2Row").hidden = bg !== "gradient";
  }
  $("cuBg").addEventListener("change", syncCu);
  $("cuAcc").addEventListener("input", function () { $("cuAccOn").checked = true; });
  $("cuReset").onclick = function () {
    ["cuIntro", "cuLayout", "cuBg", "cuFont", "cuIcons"].forEach(function (id) { $(id).value = ""; });
    $("cuAccOn").checked = false; syncCu(); preview();
  };

  function thumbs() {
    $("photoTh").style.backgroundImage = img.photo ? "url(" + img.photo + ")" : "";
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
      readImage(f, max, type).then(function (u) { img[field] = u; thumbs(); preview(); }).catch(function () { msg("Не удалось прочитать картинку", true); });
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
        // Transparent corners = photo without background -> "cover" effect (name behind the person).
        var cut = false;
        try {
          var a = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height, pts = [[2, 2], [w - 3, 2], [2, Math.round(h / 2)], [w - 3, Math.round(h / 2)]];
          cut = pts.every(function (p) { return a[(p[1] * w + p[0]) * 4 + 3] < 20; });
        } catch (e) {}
        photoCut = cut;
        img.photo = cut ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.82);
        if (img.photo.length > 1400000) { var k2 = 0.7; c.width *= k2; c.height *= k2; g.drawImage(im, 0, 0, c.width, c.height); img.photo = cut ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.8); }
        $("photoNote").textContent = cut ? "Фото без фона: имя встанет за спиной человека." : "Обычное фото. Для эффекта «имя за спиной» загрузите PNG без фона.";
        thumbs(); preview();
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(f);
  });
  bindFile("logoFull", "logo_full", 640, "image/png");
  bindFile("logoMark", "logo_mark", 320, "image/png");
  $("photoClear").onclick = function () { img.photo = ""; photoCut = false; $("photoNote").textContent = ""; $("photo").value = ""; thumbs(); preview(); };

  /* ---------- preview ---------- */
  var pt;
  function preview() {
    clearTimeout(pt);
    pt = setTimeout(function () {
      var data = collect(); data.template = template;
      NFC.render($("stage"), data, { url: base + "/" + ($("slug").value.trim() || "imya"), inBox: true, scroller: $("scroll") });
      $("scroll").scrollTop = 0;
    }, 150);
  }
  $("f").addEventListener("input", function (e) {
    if (e.target.type === "file") return;
    if (e.target.id === "c1") thumbs();
    preview();
  });
  $("replay").onclick = preview;

  /* ---------- save / delete ---------- */
  function msg(t, err) { $("msg").textContent = t; $("msg").className = "msg" + (err ? " err" : ""); }
  $("slug").addEventListener("input", function () { this.value = this.value.toLowerCase().replace(/[^a-z0-9-]/g, ""); });
  $("f").addEventListener("submit", function (e) {
    e.preventDefault();
    $("save").disabled = true; msg("Сохраняю…");
    api("POST", "/api/cards", { slug: $("slug").value.trim(), original: current, template: template, data: collect() })
      .then(function (j) {
        current = $("slug").value.trim(); msg("Сохранено"); $("del").hidden = false;
        showResult(current); refreshList();
      })
      .catch(function (err) { if (err.message !== "auth") msg(err.message, true); })
      .then(function () { $("save").disabled = false; });
  });
  $("del").onclick = function () {
    if ($("del").dataset.sure !== "1") { $("del").dataset.sure = "1"; $("del").textContent = "Точно удалить?"; setTimeout(function () { $("del").dataset.sure = ""; $("del").textContent = "Удалить"; }, 3000); return; }
    api("DELETE", "/api/cards/" + encodeURIComponent(current)).then(function () { $("del").dataset.sure = ""; $("del").textContent = "Удалить"; blank(); msg("Удалено"); });
  };

  /* ---------- link + QR ---------- */
  function showResult(slug) {
    if (!slug || !current) { $("result").hidden = true; return; }
    var url = base + "/" + slug;
    $("result").hidden = false; $("link").href = url; $("link").textContent = url;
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
