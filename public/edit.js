/* Owner's edit page: /e/<slug>.<secret>. Texts, contacts, photo, own buttons and gallery; the design stays as the admin set it. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var token = decodeURIComponent(location.pathname.split("/").pop() || "");
  var FIELDS = ["name", "role", "dept", "city", "tag", "phone", "whatsapp", "email", "instagram", "tiktok", "gis", "addr", "about", "hours"];
  var LT = { pay: ["Kaspi / оплата", "https://kaspi.kz/pay/..."], site: ["Сайт", "https://mysite.kz"], telegram: ["Telegram", "@username"],
    doc: ["Прайс", "ссылка на прайс"], menu: ["Меню", "https://..."], youtube: ["YouTube", "https://youtube.com/@..."], link: ["Ссылка", "https://..."] };
  var card = null, data = {}, links = [], gallery = [], cardUrl = "";

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function msg(t, cls) { $("msg").textContent = t; $("msg").className = "e-msg" + (cls ? " " + cls : ""); }
  function gone(t) { $("app").hidden = true; $("gone").hidden = false; if (t) $("goneText").textContent = t; }

  fetch("/api/self/" + encodeURIComponent(token)).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ""); return j; });
  }).then(function (j) {
    card = j; data = j.data || {}; cardUrl = j.url;
    FIELDS.forEach(function (f) { $(f).value = data[f] || ""; });
    links = (data.links || []).map(function (l) { return { id: l.id, type: LT[l.type] ? l.type : "link", title: l.title || "", url: l.url || "", file: l.file || "" }; });
    gallery = (data.gallery || []).slice();
    $("app").hidden = false;
    var d = new Date(j.exp);
    $("expNote").textContent = "Поменяйте нужное и нажмите «Сохранить». Ссылка действует до " + d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) + " и только для одного сохранения.";
    $("openCard").href = cardUrl;
    drawPhoto(); drawLinks(); drawGal(); preview();
  }).catch(function (e) { gone(e.message); });

  /* ---------- preview ---------- */
  var pt;
  function collect() {
    var d = {};
    FIELDS.forEach(function (f) { d[f] = $(f).value.trim(); });
    d.photo = data.photo || ""; d.photo_sm = data.photo_sm || ""; d.photo_cut = !!data.photo_cut; d.video = data.video || "";
    d.links = links.map(function (l) { return { id: l.id, type: l.type, title: l.title.trim(), url: l.file ? "" : normUrl(l.url, l.type), file: l.file }; })
      .filter(function (l) { return l.url || l.file; });
    d.gallery = gallery.slice();
    return d;
  }
  function preview() {
    clearTimeout(pt);
    pt = setTimeout(function () {
      var d = collect(), full = {}, k;
      for (k in data) full[k] = data[k];
      for (k in d) full[k] = d[k];
      full.template = card.template;
      var c = {}; for (k in data.custom || {}) c[k] = data.custom[k]; c.intro = "none"; full.custom = c;
      var y = $("scroll").scrollTop;
      NFC.render($("stage"), full, { url: cardUrl, inBox: true, scroller: $("scroll"), quiet: true });
      $("scroll").scrollTop = y;
    }, 150);
  }
  $("f").addEventListener("input", preview);
  $("full").onclick = function () { document.body.classList.add("pv-full"); $("full").hidden = true; $("fullClose").hidden = false; };
  $("fullClose").onclick = function () { document.body.classList.remove("pv-full"); $("full").hidden = false; $("fullClose").hidden = true; };

  /* ---------- photo ---------- */
  function drawPhoto() {
    $("phTh").style.backgroundImage = data.photo ? "url(" + data.photo + ")" : "";
    $("phTh").classList.toggle("has", !!data.photo);
    $("phClear").hidden = !data.photo;
    $("phPick").textContent = data.photo ? "Заменить фото" : "Загрузить фото";
    $("vidNote").hidden = !data.video;
  }
  $("phPick").onclick = function () { $("photo").click(); };
  $("phClear").onclick = function () { data.photo = ""; data.photo_sm = ""; data.photo_cut = false; drawPhoto(); preview(); };
  $("vidClear").onclick = function () { data.video = ""; drawPhoto(); preview(); };
  $("photo").addEventListener("change", function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    msg("Обрабатываю фото…");
    KIT.loadImage(f).then(function (r) {
      var im = r.im, probe = KIT.scaled(im, 200), cut = false;
      try {
        var a = probe.getContext("2d").getImageData(0, 0, probe.width, probe.height).data, w = probe.width, h = probe.height;
        cut = [[1, 1], [w - 2, 1], [1, Math.round(h / 2)], [w - 2, Math.round(h / 2)]].every(function (p) { return a[(p[1] * w + p[0]) * 4 + 3] < 20; });
      } catch (e) {}
      var big = Math.max(im.naturalWidth, im.naturalHeight), LIMIT = 3600000;
      var out = big <= 1800 && r.url.length < LIMIT && (cut ? /png|webp/.test(f.type) : /jpe?g|webp/.test(f.type)) ? r.url : KIT.encode(KIT.scaled(im, 1800), cut, 0.92);
      for (var m = 1800; out.length > LIMIT && m > 700; ) { m = Math.round(m * 0.85); out = KIT.encode(KIT.scaled(im, m), cut, 0.9); }
      var sm = KIT.scaled(im, 480);
      if (cut) { var c = document.createElement("canvas"); c.width = sm.width; c.height = sm.height; var g = c.getContext("2d"); g.fillStyle = "#e9edf3"; g.fillRect(0, 0, c.width, c.height); g.drawImage(sm, 0, 0); sm = c; }
      data.photo = out; data.photo_sm = sm.toDataURL("image/jpeg", 0.85); data.photo_cut = cut;
      drawPhoto(); preview(); msg("Фото готово", "ok");
    }).catch(function () { msg("Не удалось прочитать фото", "err"); });
  });

  /* ---------- own buttons ---------- */
  function newId() { for (var n = 0; n < 6; n++) if (!links.some(function (l) { return l.id === "c" + n; })) return "c" + n; return ""; }
  function normUrl(u, type) {
    u = String(u || "").trim();
    if (!u || /^https?:\/\//i.test(u)) return u;
    if (type === "telegram" && /^@?[a-z0-9_]{4,32}$/i.test(u)) return "https://t.me/" + u.replace(/^@/, "");
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(u)) return "https://" + u;
    return u;
  }
  function drawLinks() {
    $("links").innerHTML = links.map(function (l, i) {
      return '<li data-i="' + i + '"><span class="e-oi" style="background:' + NFC.linkColors[l.type] + '"><svg><use href="#i-x-' + l.type + '"/></svg></span><span class="e-lf">' +
        '<input class="e-in" data-f="title" maxlength="40" value="' + esc(l.title) + '" placeholder="Название: ' + LT[l.type][0] + '">' +
        (l.file ? '<span class="e-note">Загружен PDF</span>' : '<input class="e-in" data-f="url" inputmode="url" autocapitalize="off" spellcheck="false" value="' + esc(l.url) + '" placeholder="' + LT[l.type][1] + '">') +
        '</span><button type="button" class="e-rm" aria-label="Удалить"><svg><use href="#e-x"/></svg></button></li>';
    }).join("");
    $("addLink").innerHTML = links.length >= 6 ? "" : Object.keys(LT).map(function (k) {
      return '<button type="button" data-t="' + k + '"><i style="background:' + NFC.linkColors[k] + '"><svg><use href="#i-x-' + k + '"/></svg></i>' + LT[k][0] + "</button>";
    }).join("");
  }
  $("addLink").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-t]"); if (!b || links.length >= 6) return;
    var t = b.getAttribute("data-t");
    links.push({ id: newId(), type: t, title: t === "pay" ? "Kaspi" : "", url: "", file: "" });
    drawLinks(); var u = $("links").lastElementChild.querySelector('[data-f="url"]'); if (u) u.focus();
  });
  $("links").addEventListener("input", function (e) {
    var f = e.target.getAttribute("data-f"), li = e.target.closest("li"); if (f && li) links[+li.getAttribute("data-i")][f] = e.target.value;
  });
  $("links").addEventListener("click", function (e) {
    var b = e.target.closest(".e-rm"); if (!b) return;
    links.splice(+b.closest("li").getAttribute("data-i"), 1); drawLinks(); preview();
  });

  /* ---------- gallery ---------- */
  function drawGal() {
    $("gal").innerHTML = gallery.map(function (g, i) {
      return '<span class="e-gi" style="background-image:url(' + g + ')"><button type="button" data-i="' + i + '" aria-label="Убрать"><svg><use href="#e-x"/></svg></button></span>';
    }).join("") + (gallery.length < 6 ? '<label class="e-gadd" for="galFile">+ Добавить</label>' : "");
  }
  $("gal").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    gallery.splice(+b.getAttribute("data-i"), 1); drawGal(); preview();
  });
  $("galFile").addEventListener("change", function () {
    var files = Array.prototype.slice.call(this.files, 0, 6 - gallery.length); this.value = "";
    files.reduce(function (pr, f) {
      return pr.then(function () {
        return KIT.loadImage(f).then(function (r) {
          var big = Math.max(r.im.naturalWidth, r.im.naturalHeight);
          var out = big <= 1200 && r.url.length < 1000000 && /jpe?g|webp/.test(f.type) ? r.url : KIT.encode(KIT.scaled(r.im, 1200), /png|webp/.test(f.type), 0.88);
          for (var m = 1200; out.length > 1400000 && m > 500; ) { m = Math.round(m * 0.8); out = KIT.encode(KIT.scaled(r.im, m), false, 0.85); }
          if (gallery.length < 6) gallery.push(out);
        });
      });
    }, Promise.resolve()).then(function () { drawGal(); preview(); }, function () { msg("Не удалось прочитать фото", "err"); });
  });

  /* ---------- save (one time) ---------- */
  $("save").onclick = function () {
    var d = collect();
    if (!d.name) { $("name").focus(); return msg("Впишите имя", "err"); }
    $("save").disabled = true; msg("Сохраняю…");
    var full = {}, k; for (k in data) full[k] = data[k]; for (k in d) full[k] = d[k];
    var tpl = NFC.templates.filter(function (t) { return t.id === card.template; })[0];
    KIT.makeOg(full, { stage: $("stage"), tpl: tpl, link: cardUrl }).then(function (og) {
      d.og = og || "";
      return fetch("/api/self/" + encodeURIComponent(token), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: d }) });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 410) return gone(j.error);
        if (!r.ok) throw new Error(j.error || "Ошибка " + r.status);
        $("app").hidden = true; $("done").hidden = false; window.scrollTo(0, 0);
      });
    }).catch(function (e) { msg(e.message, "err"); $("save").disabled = false; });
  };
})();
