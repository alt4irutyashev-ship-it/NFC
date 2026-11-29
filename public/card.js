/* NFC card renderer: shared by the public card page and the admin preview. */
(function () {
  var SPRITE = "<svg aria-hidden=\"true\" width=\"0\" height=\"0\">\n  <symbol id=\"i-phone\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.570a1 1 0 0 1-.25 1z\"/></symbol>\n  <symbol id=\"i-wa\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.47-.72-1.7-.8s-.39-.12-.56.12-.64.8-.78.97-.29.18-.54.06a6.7 6.7 0 0 1-3.3-2.9c-.25-.43.25-.4.71-1.330a.45.45 0 0 0-.02-.42c-.06-.12-.56-1.34-.76-1.84s-.4-.42-.56-.43h-.48a.92.92 0 0 0-.66.31 2.8 2.8 0 0 0-.87 2.07 4.86 4.86 0 0 0 1.02 2.58 11.1 11.1 0 0 0 4.25 3.75c1.58.68 2.2.74 2.990.62a2.55 2.55 0 0 0 1.68-1.18 2.08 2.08 0 0 0 .14-1.18c-.06-.1-.23-.16-.48-.28z\"/></symbol>\n  <symbol id=\"i-pin\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z\"/></symbol>\n  <symbol id=\"i-ig\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" d=\"M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/><circle cx=\"17.3\" cy=\"6.7\" r=\"1.2\" fill=\"currentColor\"/></symbol>\n  <symbol id=\"i-tt\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" d=\"M16.6 3c.4 2.2 1.9 3.8 4.2 4v3.1a7.4 7.4 0 0 1-4.1-1.3v6.4A5.8 5.8 0 1 1 11 9.4v3.2a2.7 2.7 0 1 0 2.5 2.7V3z\"/></symbol>\n  <symbol id=\"i-user\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0M19 3v4m-2-2h4\"/></symbol><symbol id=\"i-mail\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z\"/><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\" d=\"m3.5 6.5 8.5 6.5 8.5-6.5\"/></symbol><symbol id=\"i-chev\" viewBox=\"0 0 24 24\"><path fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"m9 6 6 6-6 6\"/></symbol>\n  <symbol id=\"i-orn\" viewBox=\"0 0 120 24\"><g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"><path d=\"M0 12h38M82 12h38\"/><path d=\"M60 4c-4 0-7 3-7 6 0 2 1.5 3.5 3.5 3.5S60 12 60 10c0 2 1.5 3.5 3.5 3.5S67 12 67 10c0-3-3-6-7-6z\"/><path d=\"M53 10c-3 0-6 1.5-8 4 2 .5 4 0 5.5-1.5M67 10c3 0 6 1.5 8 4-2 .5-4 0-5.5-1.5\"/><path d=\"M60 13.5V20m-3 0h6\"/></g></symbol>\n</svg>";

  // Icons for the own link buttons (site, Telegram, payment, price list, menu, YouTube, any link).
  var ST = ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  SPRITE = SPRITE.replace("</svg>",
    '<symbol id="i-x-site"' + ST + '><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9M12 3C9.5 5.7 8.2 8.7 8.2 12s1.3 6.3 3.8 9"/></symbol>' +
    '<symbol id="i-x-telegram" viewBox="0 0 24 24"><path fill="currentColor" d="M21.5 3.6 2.9 10.8c-1.2.5-1.2 1.2-.2 1.5l4.8 1.5 1.8 5.6c.2.6.1.9.8.9.5 0 .7-.2 1-.5l2.3-2.3 4.8 3.6c.9.5 1.5.2 1.7-.8l3.2-15c.3-1.3-.5-1.9-1.4-1.5ZM8.9 13.4l9.6-6.1c.5-.3.9-.1.5.2l-8.2 7.4-.3 3.4-1.6-4.9Z"/></symbol>' +
    '<symbol id="i-x-pay"' + ST + '><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></symbol>' +
    '<symbol id="i-x-doc"' + ST + '><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></symbol>' +
    '<symbol id="i-x-menu"' + ST + '><path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17.5 21V3c-2.2 1.2-3.2 4-3.2 7v3.5h3.2"/></symbol>' +
    '<symbol id="i-x-youtube" viewBox="0 0 24 24"><path fill="currentColor" d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8ZM10 15V9l5.2 3Z"/></symbol>' +
    '<symbol id="i-x-link"' + ST + '><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></symbol>' +
    "</svg>");
  var LINK_TYPES = ["site", "telegram", "pay", "doc", "menu", "youtube", "link"];
  var LINK_COLORS = { site: "#2563eb", telegram: "#229ed9", pay: "#f14635", doc: "#475569", menu: "#ea580c", youtube: "#e62117", link: "#0f766e" };

  /* Card texts in three languages. User texts (role, about, hours...) get their translation from data.tr. */
  var I18N = {
    ru: { call: "Позвонить", write: "Написать", mail: "Почта", route: "Как доехать", map: "Открыть на карте", logo: "Логотип", save: "Сохранить в контакты",
      callShort: "Звонок", staff: "СОТРУДНИК", loading: "Загрузка визитки", opening: "Визитка открывается", about: "О себе", hours: "Часы работы",
      gallery: "Галерея", reviews: "Отзывы", open: "Открыть", copy: "Скопировать", copied: "Скопировано", personal: "Личная ссылка",
      site: "Сайт", telegram: "Telegram", pay: "Оплата", doc: "Прайс", menu: "Меню", youtube: "YouTube", link: "Ссылка" },
    kz: { call: "Қоңырау шалу", write: "Жазу", mail: "Пошта", route: "Маршрут", map: "Картадан ашу", logo: "Логотип", save: "Контактілерге сақтау",
      callShort: "Қоңырау", staff: "ҚЫЗМЕТКЕР", loading: "Визитка жүктелуде", opening: "Визитка ашылуда", about: "Өзім туралы", hours: "Жұмыс уақыты",
      gallery: "Галерея", reviews: "Пікірлер", open: "Ашу", copy: "Көшіру", copied: "Көшірілді", personal: "Жеке сілтеме",
      site: "Сайт", telegram: "Telegram", pay: "Төлем", doc: "Баға тізімі", menu: "Мәзір", youtube: "YouTube", link: "Сілтеме" },
    en: { call: "Call", write: "Message", mail: "Email", route: "Directions", map: "Open in maps", logo: "Logo", save: "Save contact",
      callShort: "Call", staff: "STAFF", loading: "Loading card", opening: "Opening card", about: "About", hours: "Working hours",
      gallery: "Gallery", reviews: "Reviews", open: "Open", copy: "Copy", copied: "Copied", personal: "Personal link",
      site: "Website", telegram: "Telegram", pay: "Pay", doc: "Price list", menu: "Menu", youtube: "YouTube", link: "Link" }
  };
  var LANG_N = { kz: "ҚАЗ", ru: "РУС", en: "ENG" };
  var TX = I18N.ru;   // texts of the card being drawn now

  /* 5 categories x 10 templates. base = CSS theme class, L = layout, v = extra CSS variables,
     intro = loading animation, preset = brand data filled in automatically. Old ids stay valid. */
  var CATS = [
    { id: "min", n: "Минимал" }, { id: "prem", n: "Премиум" }, { id: "bright", n: "Яркие" },
    { id: "biz", n: "Бизнес" }, { id: "halyk", n: "Halyk Bank" }, { id: "euss", n: "EUSS" },
    { id: "med", n: "Медицина" }, { id: "beauty", n: "Красота" }, { id: "auto", n: "Авто" },
    { id: "realty", n: "Недвижимость" }, { id: "food", n: "Кафе и еда" }, { id: "trend", n: "Тренды" }
  ];
  var CORPV = { "--acc": "var(--c1-ink)", "--acc-fg": "#fff", "--wa": "var(--c1-ink)", "--gis": "var(--c1-ink)", "--ig": "var(--c1-ink)", "--tt": "var(--c1-ink)", "--ic-fg": "#fff",
    "--ava": "color-mix(in srgb,var(--c1) 16%,#fff)", "--ava-fg": "var(--c1-ink)" };
  function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  var BIZ = [
    { s: "wave", n: "Волна", base: "cwave", L: "cwave" },
    { s: "head", n: "Шапка", base: "chead", L: "chead" },
    { s: "badge", n: "Бейдж", base: "cbadge", L: "cbadge" },
    { s: "cover", n: "Обложка", base: "ccover", L: "photo" },
    { s: "sheet", n: "Лист", base: "csheet", L: "photo" },
    { s: "glass", n: "Стекло", base: "cglass", L: "photo" },
    { s: "list", n: "Список", base: "minimal", L: "list", v: mix(CORPV, { "--bg": "#f3f6f5" }) },
    { s: "frame", n: "Премиум", base: "oyu", L: "frame", v: { "--bg": "#0d1311", "--card": "linear-gradient(180deg,color-mix(in srgb,var(--c1) 30%,#0d1311),#0d1311 60%)", "--line": "color-mix(in srgb,var(--c2) 40%,transparent)", "--acc": "var(--c2)", "--acc-fg": "var(--on-c2)", "--ava": "color-mix(in srgb,var(--c1) 35%,#0d1311)", "--fg": "#f2f5f3", "--mute": "#a9b8b1" } },
    { s: "bento", n: "Плитки", base: "tiles", L: "bento", v: { "--bg": "#f2f6f4", "--fg": "#14231d", "--mute": "#5d6b66", "--card": "#fff", "--line": "#dfe7e3", "--acc": "var(--c2)", "--acc-fg": "var(--on-c2)", "--tag": "color-mix(in srgb,var(--c2) 45%,#fff)", "--call-bg": "var(--c1-ink)", "--call-fg": "#fff", "--wa": "var(--c1-ink)", "--gis": "var(--c1-ink)", "--ig": "var(--c1-ink)", "--tt": "var(--c1-ink)" } },
    { s: "hero", n: "Небо", base: "step", L: "hero", v: { "--hero": "linear-gradient(160deg,var(--c1-deep) 0%,var(--c1) 100%)", "--acc": "var(--c1-ink)", "--bg": "#f3f6f5" } }
  ];
  var BIZ_IDS = { wave: "cwave", head: "chead", badge: "cbadge", cover: "ccover", sheet: "csheet", glass: "cglass" };
  var HALYK_INTRO = ["logo", "nfc", "curtain", "ink", "ring", "logo", "wipe", "counter", "type", "ring"];
  var EUSS_INTRO = ["swarm", "orbit", "galaxy", "swarm", "orbit", "galaxy", "swarm", "orbit", "galaxy", "swarm"];
  // EUSS: Montserrat like the logo letters, orbit and particle motion from the brand animation.
  var EUSS_CU = [{ font: "montserrat", logoanim: "orbit" }, { font: "montserrat", anim: "orbits" }, { font: "montserrat", logoanim: "orbit" },
    { font: "montserrat", anim: "stream" }, { font: "montserrat", anim: "stream" }, { font: "montserrat", anim: "orbits" }, { font: "montserrat", logoanim: "orbit" },
    { font: "montserrat", anim: "orbits", logoanim: "orbit" }, { font: "montserrat", anim: "stream" }, { font: "montserrat", logoanim: "orbit" }];
  var BIZ_INTRO = ["logo", "logo", "ring", "logo", "curtain", "blur", "logo", "ink", "nfc", "wipe"];
  var TEMPLATES = [
    // Минимал
    { id: "minimal", cat: "min", n: "Минимал", L: "list", intro: "stack" },
    { id: "pastel", cat: "min", n: "Пастель", L: "bento", intro: "blur" },
    { id: "step", cat: "min", n: "Небо", L: "hero", intro: "wipe" },
    { id: "sheet", cat: "min", n: "Лист", L: "photo", intro: "curtain" },
    { id: "cover", cat: "min", n: "Обложка", L: "photo", intro: "type" },
    { id: "m-mint", cat: "min", n: "Мята", base: "minimal", L: "list", intro: "ring", v: { "--bg": "#eef7f3", "--acc": "#0f7a57", "--ava": "linear-gradient(135deg,#bfe9d6,#e3f4ec)", "--ava-fg": "#0f5a41", "--line": "#dcebe4" } },
    { id: "m-paper", cat: "min", n: "Бумага", base: "oyu", L: "frame", intro: "ink", v: { "--bg": "#f4f5f7", "--fg": "#14181f", "--mute": "#5f6673", "--card": "#fff", "--line": "#dfe2e8", "--acc": "#14181f", "--acc-fg": "#fff", "--ava": "#eef0f3", "--btn": "#fff" } },
    { id: "m-air", cat: "min", n: "Воздух", base: "step", L: "hero", intro: "nfc", v: { "--hero": "linear-gradient(160deg,#3d5afe 0%,#6f8cff 100%)", "--acc": "#3d5afe", "--bg": "#f4f6ff" } },
    { id: "m-sand", cat: "min", n: "Песок", base: "pastel", L: "bento", intro: "counter", v: { "--bg": "#f3eee8", "--fg": "#2b2420", "--mute": "#6e6159", "--tag": "#fff", "--call-bg": "#fff", "--call-fg": "#2b2420", "--tile-fg": "#2b2420", "--wa": "#dcefe0", "--gis": "#e6eed6", "--ig": "#f3dfe3", "--tt": "#e3e0ef", "--acc": "#2b2420" } },
    { id: "m-snow", cat: "min", n: "Снег", base: "sheet", L: "photo", intro: "nfc", v: { "--acc": "#0f172a", "--ph-big": "#0f172a", "--ph-bg": "#e7ebf0" } },
    // Премиум
    { id: "oyu", cat: "prem", n: "Ою", L: "frame", orn: 1, intro: "ring" },
    { id: "graphite", cat: "prem", n: "Графит", L: "list", intro: "type" },
    { id: "neon", cat: "prem", n: "Неон", L: "frame", intro: "wipe" },
    { id: "cinema", cat: "prem", n: "Кино", L: "photo", intro: "curtain" },
    { id: "glass", cat: "prem", n: "Стекло", L: "photo", intro: "blur" },
    { id: "mono", cat: "prem", n: "Монохром", L: "photo", intro: "ink" },
    { id: "p-gold", cat: "prem", n: "Золото", base: "graphite", L: "list", intro: "type", v: { "--bg": "#0f0f10", "--card": "#18181a", "--line": "#2c2a25", "--acc": "#c9a45c", "--acc-fg": "#111", "--fg": "#f3ede0", "--mute": "#aaa395", "--wa": "#2a2720", "--gis": "#2a2720", "--ig": "#2a2720", "--tt": "#2a2720", "--ic-fg": "#c9a45c", "--ava": "#1f1d1a", "--ava-fg": "#c9a45c", "--fh": "var(--f-unb)" } },
    { id: "p-emerald", cat: "prem", n: "Изумруд", base: "step", L: "hero", intro: "nfc", v: { "--bg": "#0b1f1a", "--card": "#11302a", "--line": "#1f4a40", "--fg": "#eaf4ef", "--mute": "#a3c4b8", "--acc": "#1f9e76", "--hero": "linear-gradient(165deg,#0f3d33 0%,#145c4a 60%,#8a6a2c 100%)" } },
    { id: "p-night", cat: "prem", n: "Полночь", base: "cinema", L: "photo", intro: "counter", v: { "--acc": "#8fb0ff", "--acc-fg": "#0a0a0b", "--ph-big": "#8fb0ff", "--bg": "#0a0c12", "--card": "#131722", "--line": "#232a3a" } },
    { id: "p-wine", cat: "prem", n: "Бордо", base: "oyu", L: "frame", orn: 1, intro: "ring", v: { "--bg": "#1a0d12", "--card": "radial-gradient(120% 70% at 50% 0%,#3a1824 0%,#1a0d12 70%)", "--line": "rgba(224,177,160,.35)", "--acc": "#e0b1a0", "--acc-fg": "#1a0d12", "--fg": "#f6e9e4", "--mute": "#c2a39b", "--ava": "#2f1720" } },
    // Яркие
    { id: "tiles", cat: "bright", n: "Плитки", L: "bento", intro: "stack" },
    { id: "sunset", cat: "bright", n: "Закат", L: "photo", intro: "wipe" },
    { id: "duo", cat: "bright", n: "Дуотон", L: "photo", intro: "curtain" },
    { id: "b-lime", cat: "bright", n: "Лайм", base: "tiles", L: "bento", intro: "ink", v: { "--bg": "#efffd0", "--fg": "#18210a", "--mute": "#4d5a2c", "--tag": "#c6ff3d", "--call-bg": "#18210a", "--call-fg": "#efffd0", "--acc": "#c6ff3d", "--acc-fg": "#18210a" } },
    { id: "b-candy", cat: "bright", n: "Конфета", base: "tiles", L: "bento", intro: "blur", v: { "--bg": "#ffe3f0", "--fg": "#3a0a22", "--mute": "#8a3d62", "--tag": "#fff", "--call-bg": "#ff3d8b", "--call-fg": "#fff", "--acc": "#3a0a22", "--acc-fg": "#fff" } },
    { id: "b-ocean", cat: "bright", n: "Океан", base: "step", L: "hero", intro: "nfc", v: { "--hero": "linear-gradient(160deg,#0047c7 0%,#0090d8 60%,#00a88a 100%)", "--acc": "#0062ff", "--bg": "#eef6ff" } },
    { id: "b-orange", cat: "bright", n: "Апельсин", base: "cover", L: "photo", intro: "type", v: { "--ph-bg": "#ff7a00", "--ph-big": "#fff", "--acc": "#e86a00", "--acc-fg": "#fff", "--bg": "#fff6ee", "--fh": "var(--f-rub)" } },
    { id: "b-violet", cat: "bright", n: "Виолет", base: "neon", L: "frame", intro: "counter", v: { "--bg": "#1b0b3a", "--card": "#24104d", "--line": "rgba(255,214,10,.4)", "--acc": "#ffd60a", "--acc-fg": "#1b0b3a", "--fg": "#fff", "--mute": "#c9b8f0", "--ava": "#2e1663" } },
    { id: "b-mint", cat: "bright", n: "Изумрудный", base: "minimal", L: "list", intro: "ring", v: { "--bg": "#00b380", "--fg": "#fff", "--mute": "rgba(255,255,255,.85)", "--card": "#fff", "--line": "rgba(0,0,0,.08)", "--acc": "#00261b", "--acc-fg": "#fff", "--ava": "#fff", "--ava-fg": "#00694b" } },
    { id: "b-cherry", cat: "bright", n: "Вишня", base: "sunset", L: "photo", intro: "curtain", v: { "--acc": "#e11d48", "--bg": "#fff1f3", "--line": "#f6d3da", "--fg": "#3b0a16", "--mute": "#8f4a5a" } },
    // Бизнес (логотип и цвета компании)
  ];
  BIZ.forEach(function (b, i) {
    TEMPLATES.push({ id: BIZ_IDS[b.s] || "z-" + b.s, cat: "biz", n: b.n, base: b.base, L: b.L, v: b.v, corp: 1, intro: BIZ_INTRO[i] });
  });
  BIZ.forEach(function (b, i) {
    TEMPLATES.push({ id: "h-" + b.s, cat: "halyk", n: b.n, base: b.base, L: b.L, v: b.v, corp: 1, preset: "halyk", intro: HALYK_INTRO[i] });
  });
  BIZ.forEach(function (b, i) {
    TEMPLATES.push({ id: "e-" + b.s, cat: "euss", n: b.n, base: b.base, L: b.L, v: b.v, corp: 1, preset: "euss", intro: EUSS_INTRO[i], cu0: EUSS_CU[i] });
  });
  /* 5 more categories. cu0 = constructor defaults of the template (font, shapes, background...); the user's own picks win. */
  function DL(bg, card, line, acc, accFg, fg, mute, tile) {   // dark list (graphite base)
    return { "--bg": bg, "--card": card, "--line": line, "--acc": acc, "--acc-fg": accFg, "--fg": fg, "--mute": mute,
      "--wa": tile, "--gis": tile, "--ig": tile, "--tt": tile, "--mail": tile, "--ic-fg": acc, "--ava": tile, "--ava-fg": acc };
  }
  function LL(bg, acc, ava, avaFg, line, extra) {   // light list (minimal base)
    return mix({ "--bg": bg, "--acc": acc, "--ava": ava, "--ava-fg": avaFg, "--line": line }, extra || {});
  }
  function FR(bg, fg, mute, card, line, acc, accFg, ava) {   // frame (oyu base)
    return { "--bg": bg, "--fg": fg, "--mute": mute, "--card": card, "--line": line, "--acc": acc, "--acc-fg": accFg, "--ava": ava, "--btn": card };
  }
  function BT(bg, fg, mute, tag, callBg, callFg, tileFg, wa, gis, ig, tt, acc, accFg) {   // bento tiles
    return { "--bg": bg, "--fg": fg, "--mute": mute, "--tag": tag, "--call-bg": callBg, "--call-fg": callFg, "--tile-fg": tileFg,
      "--wa": wa, "--gis": gis, "--ig": ig, "--tt": tt, "--mail": tt, "--acc": acc, "--acc-fg": accFg || "#fff" };
  }
  function HR(g1, g2, acc, bg) { return { "--hero": "linear-gradient(160deg," + g1 + " 0%," + g2 + " 100%)", "--acc": acc, "--bg": bg }; }
  function PH(phBg, big, acc, accFg, bg) { return { "--ph-bg": phBg, "--ph-big": big, "--acc": acc, "--acc-fg": accFg, "--bg": bg }; }
  [
    // Медицина
    ["med-clinic", "med", "Клиника", "minimal", "list", "ring", LL("#eef7f8", "#0e7c86", "#d5eef0", "#0e5a61", "#d8e8ea"), { font: "inter", frame: "ring" }],
    ["med-dent", "med", "Стоматология", "step", "hero", "wipe", HR("#0089a8", "#4fd1c5", "#0089a8", "#f0fafc"), { font: "nunito", shape: "pill" }],
    ["med-care", "med", "Забота", "sheet", "photo", "curtain", { "--acc": "#0f766e", "--ph-big": "#0f766e", "--ph-bg": "#dff3f1", "--bg": "#f4fbfa" }, { font: "onest" }],
    ["med-lab", "med", "Лаборатория", "tiles", "bento", "counter", BT("#f1f6fb", "#0b2540", "#4f6680", "#fff", "#1d4ed8", "#fff", "#fff", "#0ea5e9", "#14b8a6", "#6366f1", "#0b2540", "#fff", "#1d4ed8"), { font: "golos" }],
    ["med-doc", "med", "Доктор", "oyu", "frame", "ink", FR("#f2f7fb", "#10233a", "#5b6f86", "#fff", "#d9e5ef", "#1f6feb", "#fff", "#e7f0fa"), { font: "lora" }],
    ["med-night", "med", "Ночная", "graphite", "list", "nfc", DL("#0b1720", "#10222e", "#1c3442", "#2dd4bf", "#062a26", "#e6f4f3", "#94b3b8", "#16303b"), { font: "manrope" }],
    ["med-kids", "med", "Детский", "pastel", "bento", "dots", BT("#fff7ed", "#3b2a1a", "#7a6550", "#fff", "#fb923c", "#fff", "#3b2a1a", "#d9f99d", "#bae6fd", "#fbcfe8", "#e9d5ff", "#3b2a1a"), { font: "comfortaa", shape: "pill" }],
    ["med-glass", "med", "Стерильный", "glass", "photo", "blur", { "--acc": "#5eead4", "--acc-fg": "#062a26" }, { font: "inter" }],
    ["med-pharm", "med", "Аптека", "minimal", "list", "bars", LL("#f0fdf4", "#16a34a", "#dcfce7", "#14532d", "#d6eedd"), { font: "rubik", bg: "pattern", bg1: "#f0fdf4", icshape: "square" }],
    ["med-psy", "med", "Психолог", "cover", "photo", "type", PH("#ebe6f7", "#6d5bd0", "#6d5bd0", "#fff", "#f7f5fc"), { font: "cormorant" }],
    // Красота
    ["bt-rose", "beauty", "Роза", "cover", "photo", "curtain", PH("#f6d9de", "#c2185b", "#c2185b", "#fff", "#fff5f7"), { font: "playfair" }],
    ["bt-nude", "beauty", "Нюд", "oyu", "frame", "ring", FR("#f5ede6", "#3d2b22", "#8a7266", "#fff8f3", "#e6d3c6", "#b08968", "#fff", "#efe2d8"), { font: "cormorant" }, 1],
    ["bt-gold", "beauty", "Люкс", "graphite", "list", "type", DL("#0f0e0d", "#191715", "#2e2a24", "#d4af7a", "#14110d", "#f5efe6", "#b3a796", "#24201b"), { font: "yeseva", frame: "ring" }],
    ["bt-lash", "beauty", "Ресницы", "sheet", "photo", "ink", { "--acc": "#111", "--acc-fg": "#fff", "--ph-big": "#111", "--ph-bg": "#f2e6ea", "--bg": "#fbf7f8" }, { font: "prata" }],
    ["bt-peach", "beauty", "Персик", "pastel", "bento", "blur", BT("#fff0eb", "#4a2620", "#8a5a50", "#fff", "#ff8a73", "#fff", "#4a2620", "#ffd6c9", "#ffe7b8", "#ffc8dd", "#e7d7ff", "#4a2620"), { font: "comfortaa", shape: "pill" }],
    ["bt-barber", "beauty", "Барбер", "cinema", "photo", "bars", { "--acc": "#d4a373", "--acc-fg": "#111", "--ph-big": "#d4a373" }, { font: "oswald", shape: "square" }],
    ["bt-lilac", "beauty", "Сирень", "step", "hero", "dots", HR("#8b5cf6", "#e879f9", "#8b5cf6", "#faf5ff"), { font: "raleway", shape: "pill" }],
    ["bt-noir", "beauty", "Нуар", "mono", "photo", "ink", { "--acc": "#e8c7c8", "--acc-fg": "#111" }, { font: "playfair" }],
    ["bt-spa", "beauty", "Спа", "minimal", "list", "blur", LL("#eef3ee", "#5f7f6b", "#dfe9df", "#3f5a4a", "#dbe5dc"), { font: "lora", icshape: "plain" }],
    ["bt-nails", "beauty", "Маникюр", "tiles", "bento", "zoom", BT("#fde2ea", "#3a0a22", "#8a3d62", "#fff", "#e11d74", "#fff", "#fff", "#f472b6", "#fb7185", "#c026d3", "#3a0a22", "#3a0a22"), { font: "nunito", shape: "pill" }],
    // Авто
    ["au-race", "auto", "Гонка", "cinema", "photo", "wipe", { "--acc": "#ef4444", "--acc-fg": "#fff", "--ph-big": "#ef4444" }, { font: "oswald" }],
    ["au-garage", "auto", "Гараж", "graphite", "list", "counter", DL("#111315", "#1a1d21", "#2a2f36", "#facc15", "#111", "#f2f2f2", "#a1a7b0", "#22262b"), { font: "exo", shape: "square", icshape: "square" }],
    ["au-tiles", "auto", "Тюнинг", "tiles", "bento", "bars", mix({ "--card": "#17191c", "--line": "#2a2d31" }, BT("#0f1012", "#fff", "#a3a3a3", "#1f2124", "#ef4444", "#fff", "#fff", "#1f2937", "#1f2937", "#1f2937", "#1f2937", "#fff", "#111")), { font: "tektur", shape: "square" }],
    ["au-blue", "auto", "Дилер", "step", "hero", "slide", HR("#0f172a", "#1d4ed8", "#1d4ed8", "#eef2f8"), { font: "exo" }],
    ["au-rent", "auto", "Прокат", "sunset", "photo", "wipe", { "--acc": "#f97316", "--bg": "#fff7ed", "--line": "#fde3c8", "--fg": "#2a1606", "--mute": "#8a5a35" }, { font: "montserrat" }],
    ["au-carbon", "auto", "Карбон", "neon", "frame", "ring", FR("#0b0b0c", "#fff", "#a1a1aa", "#141416", "rgba(239,68,68,.45)", "#ef4444", "#fff", "#1c1c1f"), { font: "tektur", bg: "grid", bg1: "#0b0b0c" }],
    ["au-wash", "auto", "Автомойка", "minimal", "list", "dots", LL("#ecf6ff", "#0284c7", "#d6ecfb", "#075985", "#d4e6f3"), { font: "rubik", shape: "pill" }],
    ["au-taxi", "auto", "Такси", "cover", "photo", "type", PH("#facc15", "#111", "#111", "#facc15", "#fffbea"), { font: "unbounded" }],
    ["au-chrome", "auto", "Хром", "glass", "photo", "blur", { "--acc": "#cbd5e1", "--acc-fg": "#0f172a" }, { font: "exo" }],
    ["au-parts", "auto", "Запчасти", "oyu", "frame", "counter", FR("#f3f4f6", "#111827", "#6b7280", "#fff", "#e5e7eb", "#dc2626", "#fff", "#f3f4f6"), { font: "oswald", shape: "square" }],
    // Недвижимость
    ["re-navy", "realty", "Премиум", "oyu", "frame", "ring", FR("#0d1b2a", "#f1f5f9", "#a8b5c4", "linear-gradient(180deg,#14304d,#0d1b2a 60%)", "rgba(212,175,55,.4)", "#d4af37", "#0d1b2a", "#183450"), { font: "playfair" }, 1],
    ["re-house", "realty", "Дом", "step", "hero", "wipe", HR("#14532d", "#16a34a", "#15803d", "#f0f7f2"), { font: "montserrat" }],
    ["re-key", "realty", "Ключи", "sheet", "photo", "curtain", { "--acc": "#1e3a5f", "--acc-fg": "#fff", "--ph-big": "#1e3a5f", "--ph-bg": "#e6edf5", "--bg": "#f5f8fb" }, { font: "montserrat" }],
    ["re-beige", "realty", "Беж", "minimal", "list", "ink", LL("#f5f0e8", "#8b6f47", "#ebe1d2", "#5c4630", "#e5dccd", { "--fg": "#2b2217", "--mute": "#7a6a58", "--card": "#fffdf9" }), { font: "prata", frame: "shadow" }],
    ["re-city", "realty", "Город", "cinema", "photo", "slide", { "--acc": "#93c5fd", "--acc-fg": "#0b1220", "--ph-big": "#93c5fd" }, { font: "raleway" }],
    ["re-tiles", "realty", "Объекты", "pastel", "bento", "stack", BT("#eef2f6", "#102a43", "#52667a", "#fff", "#102a43", "#fff", "#102a43", "#d7f0e1", "#dbe7f6", "#f2dfe6", "#e4e1f2", "#102a43"), { font: "inter" }],
    ["re-lux", "realty", "Элит", "graphite", "list", "type", DL("#0c0c0c", "#161616", "#2a2723", "#c8a96a", "#111", "#f4efe6", "#aaa196", "#201e1a"), { font: "cormorant", align: "center" }],
    ["re-glass", "realty", "Панорама", "glass", "photo", "blur", { "--acc": "#fcd34d", "--acc-fg": "#1c1400" }, { font: "golos" }],
    ["re-mint", "realty", "Новостройка", "cover", "photo", "nfc", PH("#d1fae5", "#047857", "#047857", "#fff", "#f0fdf8"), { font: "golos" }],
    ["re-plan", "realty", "Чертёж", "minimal", "list", "bars", LL("#0f2a4a", "#60a5fa", "#173a63", "#bfdbfe", "rgba(255,255,255,.14)"), { font: "plexmono", bg: "grid", bg1: "#0f2a4a", icshape: "outline" }],
    // Кафе и еда
    ["fd-cafe", "food", "Кофейня", "oyu", "frame", "ink", FR("#f6efe6", "#3b2416", "#8a6b55", "#fffaf3", "#e8d8c6", "#8b4513", "#fff", "#efe2d2"), { font: "lora" }],
    ["fd-pizza", "food", "Пицца", "tiles", "bento", "zoom", BT("#fff4e6", "#2b1a0e", "#7c5a3c", "#ffd8a8", "#e03131", "#fff", "#fff", "#2f9e44", "#f08c00", "#d6336c", "#212529", "#fff", "#e03131"), { font: "rubik", shape: "pill" }],
    ["fd-sushi", "food", "Суши", "cinema", "photo", "curtain", { "--acc": "#f43f5e", "--acc-fg": "#fff", "--ph-big": "#f43f5e" }, { font: "montserrat" }],
    ["fd-bakery", "food", "Пекарня", "pastel", "bento", "blur", BT("#fdf6ec", "#4a3020", "#8a6a50", "#fff", "#c2703d", "#fff", "#4a3020", "#f6e3c4", "#f3d5b5", "#f7d6d0", "#e8dcc8", "#4a3020"), { font: "comfortaa", shape: "pill" }],
    ["fd-coffee", "food", "Эспрессо", "graphite", "list", "counter", DL("#1b1410", "#251c16", "#3a2c22", "#d6a26b", "#1b1410", "#f5ebe0", "#bfa894", "#2e231b"), { font: "philosopher" }],
    ["fd-green", "food", "Фреш", "step", "hero", "slide", HR("#3f6212", "#84cc16", "#4d7c0f", "#f7fbef"), { font: "nunito", shape: "pill" }],
    ["fd-chef", "food", "Шеф", "sheet", "photo", "type", { "--acc": "#b91c1c", "--acc-fg": "#fff", "--ph-big": "#b91c1c", "--ph-bg": "#f5e9e0", "--bg": "#fdf8f4" }, { font: "playfair" }],
    ["fd-bar", "food", "Бар", "neon", "frame", "flip", FR("#12091f", "#fff", "#c7b3e0", "#1c0f30", "rgba(255,46,147,.45)", "#ff2e93", "#fff", "#2a1548"), { font: "unbounded" }],
    ["fd-menu", "food", "Меню", "minimal", "list", "ring", LL("#fffbeb", "#b45309", "#fde9c4", "#78350f", "#f3e2bb"), { font: "yeseva", bg: "pattern", bg1: "#fffbeb" }],
    ["fd-sunset", "food", "Вечер", "sunset", "photo", "wipe", { "--acc": "#ea580c" }, { font: "golos" }],
    // Тренды: 13 styles (brutalism, glass, eco, cyber, swiss grid, neumorphism, pastel beauty, fintech, pop art, press, clean, gold, fresh).
    ["tr-brutal", "trend", "Необрутализм", "pastel", "bento", "bars", mix({ "--card": "#fff", "--line": "#000" }, BT("#fffdf3", "#000", "#222", "#ff6b6b", "#6fd6ff", "#000", "#000", "#3ef08f", "#fff", "#fff", "#fff", "#000", "#fff")), { font: "rubik", save: "on", bg: "pattern", bg1: "#fffdf3" }],
    ["tr-glass", "trend", "Гласс", "minimal", "list", "blur", LL("#3b2f9a", "#ffffff", "rgba(255,255,255,.18)", "#fff", "rgba(255,255,255,.16)", { "--acc-fg": "#3b2f9a", "--fg": "#fff", "--mute": "rgba(255,255,255,.74)", "--card": "rgba(255,255,255,.1)", "--wa": "rgba(255,255,255,.16)", "--gis": "rgba(255,255,255,.16)", "--ig": "rgba(255,255,255,.16)", "--tt": "rgba(255,255,255,.16)", "--mail": "rgba(255,255,255,.16)" }), { font: "manrope", save: "on" }],
    ["tr-eco", "trend", "Эко", "pastel", "bento", "ink", mix({ "--card": "#fffaf0", "--line": "#e7dcc8" }, BT("#f3eee3", "#3a3a28", "#7a7560", "#e8e0cd", "#4f6b3a", "#fff", "#3a3a28", "#fffaf0", "#fffaf0", "#fffaf0", "#fffaf0", "#d9774f", "#fff")), { font: "lora", fontb: "manrope", save: "on" }],
    ["tr-cyber", "trend", "Киберпанк", "graphite", "list", "type", DL("#070b10", "#0b131b", "#16303d", "#22e4ff", "#00151c", "#e6fbff", "#7ea3b2", "#0d1d27"), { font: "tektur", fontb: "plexmono", bg: "grid", bg1: "#070b10", save: "on" }],
    ["tr-swiss", "trend", "Швейцарская сетка", "minimal", "list", "wipe", LL("#ffffff", "#e5262b", "#111", "#fff", "#111", { "--fg": "#111", "--mute": "#555", "--card": "#fff" }), { font: "inter", save: "on", shape: "square", icshape: "plain", icons: "mono" }],
    ["tr-neu", "trend", "Неоморфизм", "pastel", "bento", "zoom", mix({ "--card": "#e8edf4", "--line": "transparent" }, BT("#e8edf4", "#2d3a52", "#6b7a93", "#e8edf4", "#e8edf4", "#2563eb", "#2d3a52", "#e8edf4", "#e8edf4", "#e8edf4", "#e8edf4", "#2563eb", "#fff")), { font: "manrope", save: "on" }],
    ["tr-beauty", "trend", "Пастель бьюти", "minimal", "list", "ring", LL("#fdf1f4", "#c4577a", "#f8d9e2", "#c4577a", "#f3dbe2", { "--fg": "#3d1f2b", "--mute": "#9a6b7c", "--card": "#fff" }), { font: "montserrat", align: "center", save: "on", shape: "pill", icshape: "plain" }],
    ["tr-fintech", "trend", "Финтех", "step", "hero", "slide", mix(HR("#0d1b3a", "#16306a", "#2563eb", "#f1f4f9"), { "--card": "#fff", "--line": "#e3e8f0", "--fg": "#0d1b3a", "--mute": "#5d6b82" }), { font: "inter", save: "on" }],
    ["tr-pop", "trend", "Поп-арт", "pastel", "bento", "flip", mix({ "--card": "#fff", "--line": "#1b1b1b" }, BT("#fff3d6", "#1b1b1b", "#333", "#ff5d73", "#ff5d73", "#fff", "#1b1b1b", "#ffd23f", "#fff", "#fff", "#fff", "#1b1b1b", "#fff")), { font: "rubik", save: "on" }],
    ["tr-press", "trend", "Пресса", "minimal", "list", "curtain", LL("#ffffff", "#111", "#fff", "#111", "#111", { "--fg": "#111", "--mute": "#444", "--card": "#fff" }), { font: "oswald", fontb: "inter", save: "on", shape: "square", icshape: "plain", icons: "mono" }],
    ["tr-clean", "trend", "Чистый", "minimal", "list", "stack", LL("#f6f6f3", "#151515", "#e3f3ec", "#0e9f6e", "#e6e6e1", { "--fg": "#151515", "--mute": "#666", "--card": "#f6f6f3", "--wa": "#0e9f6e", "--gis": "#0e9f6e", "--ig": "#0e9f6e", "--tt": "#0e9f6e", "--mail": "#0e9f6e" }), { font: "inter", save: "on", icshape: "plain", frame: "ring" }],
    ["tr-gold", "trend", "Золото", "cinema", "photo", "curtain", { "--acc": "#d9b45a", "--acc-fg": "#1a1408", "--ph-big": "#d9b45a" }, { font: "manrope" }],
    ["tr-fresh", "trend", "Свежий", "pastel", "bento", "dots", mix({ "--card": "#fff", "--line": "#e4ece8" }, BT("#f3f6f4", "#12302a", "#5f7570", "#e4f5ee", "#ffd23f", "#1a1400", "#12302a", "#fff", "#fff", "#fff", "#fff", "#12302a", "#fff")), { font: "manrope", save: "on" }]
  ].forEach(function (a) {
    TEMPLATES.push({ id: a[0], cat: a[1], n: a[2], base: a[3], L: a[4], intro: a[5], v: a[6], cu0: a[7], orn: a[8] || 0 });
  });

  var PRESETS = { halyk: { name: "Halyk Bank", logo_full: "/static/brand/halyk-full.png", logo_mark: "/static/brand/halyk-mark.png", c1: "#009772", c2: "#ffd150" },
    // EUSS logos sit on navy in every template, so the card uses the white logo; the coloured one is for light loading screens.
    euss: { name: "EUSS", logo_full: "/static/brand/euss-full-w.png", logo_mark: "/static/brand/euss-full-w.png", logo_c: "/static/brand/euss-full.png", c1: "#0a2030", c2: "#0e89ab" } };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var MEDIA_RE = /^\/m\/[a-z0-9-]+\/[a-z0-9_]+(\?h=[0-9a-f]+)?$/;
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") || MEDIA_RE.test(u || "") || /^data:application\/pdf;base64,/.test(u || "") ? u : ""; }
  function safeVid(u) { return /^data:video\/(mp4|webm|quicktime);base64,/i.test(u || "") || MEDIA_RE.test(u || "") ? u : ""; }
  function safeImg(u) { if (/^\/static\/brand\/[a-z0-9-]+\.png$/.test(u || "") || MEDIA_RE.test(u || "")) return u; return /^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,/i.test(u || "") || /^https:\/\//i.test(u || "") ? u : ""; }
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
  function hostOf(u) { var m = /^https?:\/\/(?:www\.)?([^/?#]+)/i.exec(u || ""); return m ? m[1] : ""; }
  function model(d, url, lang) {
    var phoneDigits = digits(d.phone), T = TX, tr = (d.tr && d.tr[lang]) || {};
    var loc = function (f) { return lang !== "ru" && tr[f] ? tr[f] : d[f]; };
    var p = {
      name: esc(d.name), role: esc(loc("role")), dept: esc(loc("dept") || ""), city: esc(loc("city") || ""),
      addr: esc(d.addr || ""), tag: esc(d.tag || ""), phone: esc(d.phone || ""),
      tel: phoneDigits ? "+" + phoneDigits : "",
      ini: esc(initials(d.name)), photo: safeImg(d.photo), cut: !!d.photo_cut, video: safeVid(d.video),
      about: esc(loc("about") || ""), hours: esc(loc("hours") || ""),
      first: esc(String(d.name || "").trim().split(/\s+/)[0] || ""), waDigits: digits(d.whatsapp || d.phone),
      url: url, short: esc(url.replace(/^https?:\/\//, ""))
    };
    p.links = [];
    var wa = digits(d.whatsapp || d.phone);
    if (wa) p.links.push({ k: "wa", t: "WhatsApp", s: T.write, sub: esc(d.whatsapp || d.phone), h: "https://wa.me/" + wa });
    var gis = safeUrl(d.gis);
    if (gis) p.links.push({ k: "gis", icon: "pin", t: "2GIS", s: T.route, sub: p.addr || T.map, h: gis });
    var ig = handle(d.instagram);
    if (ig) p.links.push({ k: "ig", t: "Instagram", s: "@" + esc(ig), sub: "@" + esc(ig), h: "https://instagram.com/" + encodeURIComponent(ig) });
    var tt = handle(d.tiktok);
    if (tt) p.links.push({ k: "tt", t: "TikTok", s: "@" + esc(tt), sub: "@" + esc(tt), h: "https://www.tiktok.com/@" + encodeURIComponent(tt) });
    var mail = String(d.email || "").trim();
    if (/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(mail)) p.links.push({ k: "mail", t: T.mail, s: T.write, sub: esc(mail), h: "mailto:" + mail });
    // Own buttons: Kaspi, website, Telegram, price list, menu...
    (Array.isArray(d.links) ? d.links : []).slice(0, 6).forEach(function (l, i) {
      if (!l) return;
      var type = LINK_TYPES.indexOf(l.type) >= 0 ? l.type : "link", h = safeUrl(l.url);
      if (type === "telegram" && !h && handle(l.url)) h = "https://t.me/" + encodeURIComponent(handle(l.url));
      if (!h) return;
      var id = /^c[0-5]$/.test(l.id || "") ? l.id : "c" + i;
      var title = esc(String(l.title || "").trim()) || T[type];
      var sub = type === "telegram" ? "@" + esc(handle(h)) : /^(data:|\/m\/)/.test(h) ? (type === "doc" ? "PDF" : T.open) : esc(hostOf(h)) || T.open;
      p.links.push({ k: id, c: "x-" + type, icon: "x-" + type, t: title, s: T.open, sub: sub, h: h });
    });
    var co = d.company || {}, pre = PRESETS[d._preset] || null;
    if (pre) co = { name: co.name || pre.name, logo_full: co.logo_full || pre.logo_full, logo_mark: co.logo_mark || (co.logo_full ? "" : pre.logo_mark), c1: pre.c1, c2: pre.c2, logo_c: co.logo_full ? "" : pre.logo_c };
    p.gallery = (Array.isArray(d.gallery) ? d.gallery : []).map(safeImg).filter(Boolean).slice(0, 6);
    p.reviews = (Array.isArray(d.reviews) ? d.reviews : []).filter(function (r) { return r && String(r.text || "").trim(); }).slice(0, 5)
      .map(function (r) { return { name: esc(r.name || ""), text: esc(r.text) }; });
    p.co = {
      name: esc(co.name || ""),
      full: safeImg(co.logo_full), fullC: safeImg(co.logo_c), mark: safeImg(co.logo_mark) || safeImg(co.logo_full),
      c1: hexOk(co.c1) || "#1d3fa8", c2: hexOk(co.c2) || "#ffb547"
    };
    return p;
  }

  function vid(p, cls) {
    return '<video' + (cls ? ' class="' + cls + '"' : "") + ' src="' + esc(p.video) + '"' + (p.photo ? ' poster="' + esc(p.photo) + '"' : "") + ' autoplay muted loop playsinline preload="auto" disablepictureinpicture></video>';
  }
  function ava(p) { return p.video ? vid(p) : p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : p.ini; }
  function logoFull(p) {
    if (p.co.full) return '<img class="co-img" src="' + esc(p.co.full) + '" alt="' + p.co.name + '">';
    return '<span class="corp-name">' + (p.co.name || TX.logo) + "</span>";
  }

  function build(t, p) {
    var n = 0;
    function R() { return ' rise" style="--i:' + (n++) + '"'; }
    function telA() { return p.tel ? 'href="tel:' + p.tel + '"' : ""; }
    // QR and personal link live in the admin only; the public card shows contacts.
    function share() { return ""; }
    function shareOld(plain) {
      return '<div class="share' + (plain ? '"' : R()) + '><div class="qr" data-qr="' + esc(p.url) + '"></div><div class="info"><small>' + TX.personal + '</small><b>' + p.short +
        '</b><button class="copy" type="button" data-c="' + esc(p.url) + '">' + TX.copy + '</button></div></div>';
    }
    function rows() {
      return p.links.map(function (l) {
        return '<a class="row" href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="ic ' + (l.c || l.k) + '">' + I(l.icon || l.k) + '</span><span class="txt"><b>' + l.t + "</b><span>" + l.sub +
          '</span></span><svg class="chev" width="18" height="18"><use href="#i-chev"/></svg></a>';
      }).join("");
    }
    var list = p.links.length ? '<div class="list' + R() + ">" + rows() + "</div>" : "";
    // Optional blocks under the buttons: about, working hours, gallery, reviews (empty ones are not shown).
    function blocks() {
      var h = "";
      if (p.about) h += '<section class="blk' + R() + '><h3>' + TX.about + "</h3><p>" + p.about.replace(/\n/g, "<br>") + "</p></section>";
      if (p.hours) h += '<section class="blk' + R() + '><h3>' + TX.hours + '</h3><ul class="hrs">' + p.hours.split(/\n+/).filter(function (x) { return x.trim(); }).map(function (x) {
        var m = /^(.*?\S)\s+(\d.*)$/.exec(x.trim());
        return m ? "<li><span>" + m[1] + "</span><b>" + m[2] + "</b></li>" : '<li class="one">' + x + "</li>";
      }).join("") + "</ul></section>";
      if (p.gallery.length) h += '<section class="blk' + R() + '><h3>' + TX.gallery + '</h3><div class="gal n' + p.gallery.length + '">' + p.gallery.map(function (g, i) {
        return '<button type="button" data-g="' + i + '"><img src="' + esc(g) + '" alt="" loading="lazy"></button>';
      }).join("") + "</div></section>";
      if (p.reviews.length) h += '<section class="blk' + R() + '><h3>' + TX.reviews + '</h3><div class="rv">' + p.reviews.map(function (r) {
        return "<figure><blockquote>" + r.text.replace(/\n/g, "<br>") + "</blockquote>" + (r.name ? "<figcaption>" + r.name + "</figcaption>" : "") + "</figure>";
      }).join("") + "</div></section>";
      return h;
    }
    var L = {
      list: function () {
        return '<div class="head' + R() + '><div class="ava">' + ava(p) + "</div><h1>" + p.name + '</h1><p class="mute">' + p.role + "</p>" +
          (p.city ? '<span class="city">' + I("pin", 14) + p.city + "</span>" : "") + "</div>" +
          (p.tel ? '<a class="primary' + R() + " " + telA() + ">" + I("phone", 20) + TX.call + "</a>" : "") +
          (p.links.length ? '<div class="list' + R() + ">" + rows() + "</div>" : "") + share();
      },
      frame: function () {
        var o = t.orn ? '<div class="orn"><svg width="120" height="24" aria-hidden="true"><use href="#i-orn"/></svg></div>' : "";
        return '<div class="frame' + R() + ">" + o + '<div class="ava"><div>' + ava(p) + '</div></div><p class="role">' + p.role + "</p><h1>" + p.name + '</h1><p class="city">' +
          [p.city, p.addr].filter(Boolean).join(" · ") + "</p>" +
          (p.tel ? '<a class="phone" ' + telA() + "><small>" + TX.call + "</small>" + p.phone + "</a>" : "") +
          '<div class="grid">' + p.links.map(function (l) { return '<a class="btn k-' + (l.c || l.k) + '" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(l.icon || l.k) + l.t + "</a>"; }).join("") + "</div>" +
          share(true) + "</div>";
      },
      bento: function () {
        var tags = [p.city, p.tag].filter(Boolean);
        return '<div class="top' + R() + '><div class="ava">' + ava(p) + "</div><div><h1>" + p.name + '</h1><p class="role">' + p.role + "</p></div></div>" +
          (tags.length ? '<div class="tags' + R() + ">" + tags.map(function (x) { return '<span class="tag">' + x + "</span>"; }).join("") + "</div>" : "") +
          '<div class="bento' + R() + ">" +
          (p.tel ? '<a class="t call" ' + telA() + '><div><span>' + TX.call + '</span><div class="num">' + p.phone + '</div></div><span class="go">' + I("phone", 24) + "</span></a>" : "") +
          p.links.map(function (l) {
            var ic = l.icon || l.k;
            return '<a class="t ' + (l.c || l.k) + '" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(ic, 28) + "<div><b>" + l.t + "</b><br><span>" + l.s + '</span></div><svg class="big" width="90" height="90" aria-hidden="true"><use href="#i-' + ic + '"/></svg></a>';
          }).join("") + "</div>" + share();
      },
      hero: function () {
        return '<div class="hero' + R() + '><div class="sun"></div><div class="ava">' + ava(p) + "</div><h1>" + p.name + "</h1><p>" + [p.role, p.city].filter(Boolean).join(" · ") + "</p>" +
          (p.tel ? '<a class="call" ' + telA() + ">" + p.phone + "<span>" + I("phone", 20) + "</span></a>" : "") + "</div>" + list + share();
      },
      cwave: function () {
        return '<div class="rise" style="--i:' + (n++) + '"><div class="cover"><div class="logo-full">' + logoFull(p) + "</div>" +
          '<svg class="wave" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C90 70 150 10 250 30 S360 60 400 20 V80 H0Z" fill="var(--c2)"/><path d="M0 58 C100 80 170 34 260 50 S360 76 400 44 V80 H0Z" fill="var(--sheet,#fff)"/></svg></div>' +
          '<div class="card"><div class="ava">' + ava(p) + "</div><h1>" + p.name + '</h1><p class="mute">' + p.role + '</p><p class="dept">' + p.dept + "</p></div></div>" +
          (p.tel ? '<a class="primary' + R() + " " + telA() + ">" + I("phone", 20) + TX.call + " · " + p.phone + "</a>" : "") + list + share();
      },
      chead: function () {
        return '<div class="logo-full' + R() + ">" + logoFull(p) + '</div><div class="who' + R() + "><h1>" + p.name + '</h1><p class="r">' + p.role + '</p><p class="d">' + p.dept + "</p></div>" +
          '<div class="sheet' + R() + ">" +
          (p.tel ? '<a class="call" ' + telA() + '><div><small>' + TX.call + '</small><div class="n">' + p.phone + '</div></div><span class="ph">' + I("phone", 22) + "</span></a>" : "") +
          '<div class="grid">' + p.links.map(function (l) { return '<a class="btn k-' + (l.c || l.k) + '" href="' + esc(l.h) + '" target="_blank" rel="noopener">' + I(l.icon || l.k, 24) + "<div>" + l.t + "<span>" + l.s + "</span></div></a>"; }).join("") +
          "</div>" + share(true) + "</div>";
      },
      cbadge: function () {
        var items = (p.tel ? ['<a ' + telA() + '><span class="c">' + I("phone") + "</span>" + TX.callShort + "</a>"] : []).concat(p.links.map(function (l) {
          return '<a class="k-' + (l.c || l.k) + '" href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="c">' + I(l.icon || l.k) + "</span>" + l.t.replace("Instagram", "Insta") + "</a>";
        }));
        return '<div class="badge' + R() + '><div class="strap"><div class="slot"></div><div class="logo-full">' + logoFull(p) + '</div></div><div class="photo">' + ava(p) + "</div><h1>" + p.name +
          '</h1><p class="r">' + p.role + '</p><p class="d">' + p.dept + '</p><div class="idrow"><span>' + TX.staff + '</span><span>' + (p.co.name || "") + "</span></div></div>" +
          '<div class="round' + R() + '>' + items.join("") + "</div>" + share();
      }
    };
    L.photo = function () {
      var big = p.first.toUpperCase();
      var fs = Math.max(46, Math.min(120, Math.round(560 / Math.max(big.length, 3))));
      var sub = [p.dept || "", p.city].filter(Boolean).join(" · ");
      var avaHero = t.place === "avatar" && (p.photo || p.video);
      var hero = '<header class="ph-hero' + (p.photo && p.cut && !p.video && !avaHero ? " cut" : "") + (p.photo || p.video ? "" : " nophoto") + (avaHero ? " avah" : "") + '">' +
        '<div class="ph-bg"></div>' +
        (t.logo ? '<div class="ph-logo">' + logoFull(p) + "</div>" : "") +
        '<div class="ph-big" aria-hidden="true" style="font-size:' + fs + 'px">' + big + "</div>" +
        (avaHero ? '<div class="ph-ava">' + ava(p) + "</div>" : p.video ? vid(p, "ph-img") : p.photo ? '<img class="ph-img" src="' + esc(p.photo) + '" alt="' + p.name + '">' : '<div class="ph-ini">' + p.ini + "</div>") +
        '<div class="ph-fade"></div>' +
        '<div class="ph-title"><p class="ph-role">' + p.role + "</p><h1>" + p.name + "</h1>" + (sub ? '<p class="ph-sub">' + sub + "</p>" : "") + "</div></header>";
      var btns = p.links.map(function (l) {
        return '<a class="ph-btn" href="' + esc(l.h) + '" target="_blank" rel="noopener"><span class="ic ' + (l.c || l.k) + '">' + I(l.icon || l.k) + '</span><span class="txt"><b>' + l.t + "</b><span>" + l.sub +
          '</span></span><svg class="chev" width="18" height="18" aria-hidden="true"><use href="#i-chev"/></svg></a>';
      }).join("");
      var body = '<section class="ph-body"><div class="ph-handle"></div>' +
        (p.tel ? '<a class="ph-call' + R() + " " + telA() + '><span class="l"><small>' + TX.call + '</small><b>' + p.phone + '</b></span><span class="r">' + I("phone", 24) + "</span></a>" : "") +
        (btns ? '<div class="ph-list' + R() + ">" + btns + "</div>" : "") + blocks() +
        (t.save !== false ? '<a class="ph-save' + R() + ' href="' + esc(p.url) + '.vcf">' + I("user", 20) + TX.save + "</a>" : "") +
        share() + "</section>";
      return hero + body;
    };
    var top = t.logo && !t.logoOnPh && /^(list|frame|bento|hero)$/.test(t.L) ? '<div class="corp-top rise" style="--i:0">' + logoFull(p) + "</div>" : "";
    var foot = t.logo && t.logoPos === "bottom" ? '<div class="corp-foot">' + logoFull(p) + "</div>" : "";
    var save = t.save === true && t.L !== "photo" ? '<a class="ph-save' + R() + ' href="' + esc(p.url) + '.vcf">' + I("user", 20) + TX.save + "</a>" : "";
    // Sticky bottom bar: call and/or WhatsApp. Whatever is in the bar is left out of the card body (no duplicates).
    var bar = p.barTel || p.barWa ? '<nav class="ph-bar">' +
      (p.barTel ? '<a class="b1" href="tel:' + p.barTel + '">' + I("phone", 20) + TX.call + "</a>" : "") +
      (p.barWa ? '<a class="b2" href="https://wa.me/' + p.barWa + '" target="_blank" rel="noopener">' + I("wa", 20) + "WhatsApp</a>" : "") + "</nav>" : "";
    var tp = t.L !== "photo" && t.place && (p.photo || p.video) ? '<div class="top-ph tp-' + t.place + '">' + (p.video ? vid(p) : '<img src="' + esc(p.photo) + '" alt="">') +
      (t.logo && t.logoOnPh ? '<div class="ph-logo tp-logo">' + logoFull(p) + "</div>" : "") + "</div>" : "";
    var out = tp + top + L[t.L]() + (t.L === "photo" ? "" : blocks()) + save;
    if (t.L === "photo") return (foot ? out.replace("</section>", foot + "</section>") : out) + bar;
    return out + foot + bar;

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
    var t0 = TEMPLATES.filter(function (x) { return x.id === data.template; })[0] || TEMPLATES[0];
    var cu = {}, ck0;
    for (ck0 in t0.cu0 || {}) cu[ck0] = t0.cu0[ck0];
    for (ck0 in data.custom || {}) { var cv = data.custom[ck0]; if (cv && !(Array.isArray(cv) && !cv.length)) cu[ck0] = cv; }
    if (data.custom && data.custom.bg && !data.custom.bg1) cu.bg1 = "";
    // Constructor overrides on top of the template: layout and loading animation.
    var t = {}; for (var tk in t0) t[tk] = t0[tk];
    if (LAYOUTS[cu.layout]) t.L = cu.layout;
    if (INTRO_MS.hasOwnProperty(cu.intro) || cu.intro === "none") t.intro = cu.intro === "none" ? "stack" : cu.intro;
    // Photo place: "big" = photo layout; round/square/left need a layout with an avatar.
    var legacy = LEGACY_PHOTO[cu.photo] || null;
    var ph = legacy ? legacy[0] : PHOTO_POS[cu.photo] ? cu.photo : "";
    var pshape = PHOTO_SHAPES[cu.pshape] ? cu.pshape : legacy ? legacy[1] : "";
    var psize = PHOTO_SIZES[cu.psize] ? cu.psize : legacy ? legacy[2] : "";
    // Avatar layouts show a big photo on top; the big-photo layout shows an avatar in its header. The layout itself never changes.
    t.place = t.L === "photo" ? (/^(avatar|left)$/.test(ph) ? "avatar" : ph) : (/^(big|half|card)$/.test(ph) ? ph : "");
    var d2 = {}; for (var k in data) d2[k] = data[k]; d2._preset = t.preset;
    if (ph === "none") { d2.photo = ""; d2.video = ""; }
    // Language: the viewer's pick (switch), else the card's main language.
    var langSw = cu.langsw === "on";
    var saved = ""; try { saved = !opts.inBox && localStorage.getItem("nfc-lang") || ""; } catch (e) {}
    var lang = [opts.lang, langSw && stage._lang, langSw && saved, cu.lang, "ru"].filter(function (x) { return I18N[x]; })[0];
    TX = I18N[lang];
    var p = model(d2, opts.url || location.href, lang);
    // Button order chosen in the constructor; unknown keys keep their place at the end.
    if (cu.order && cu.order.length) {
      var pos = function (l, i) { var j = cu.order.indexOf(l.k); return j < 0 ? 100 + i : j; };
      p.links = p.links.map(function (l, i) { return { l: l, o: pos(l, i) }; }).sort(function (a, b) { return a.o - b.o; }).map(function (x) { return x.l; });
    }
    // Bottom bar: photo templates have it by default, others can switch it on.
    var barMode = cu.bar === "bottom" || cu.bar === "inline" ? cu.bar : (t.L === "photo" ? "bottom" : "inline");
    p.barTel = ""; p.barWa = "";
    if (barMode === "bottom") {
      var bb = cu.barBtns === "call" || cu.barBtns === "wa" ? cu.barBtns : "both";
      if (bb !== "wa" && p.tel) { p.barTel = p.tel; p.tel = ""; }
      if (bb !== "call" && p.waDigits) { p.barWa = p.waDigits; p.links = p.links.filter(function (l) { return l.k !== "wa"; }); }
    }
    t.save = cu.save === "on" ? true : cu.save === "off" ? false : (t.L === "photo" ? undefined : false);
    var lp = LOGO_POS[cu.logo] ? cu.logo : "";
    t.logoPos = lp;
    // Logo on the photo: over the top photo when there is one, otherwise it simply goes to the left or the centre.
    var tpOn = !!(t.place && t.L !== "photo" && (d2.photo || d2.video));
    t.logoOnPh = (lp === "phl" || lp === "phc") && tpOn;
    if (lp === "phl" || lp === "phc") lp = lp === "phl" ? "left" : "center";
    t.logo = lp === "none" ? false : !!(t.corp || (lp && (p.co.full || p.co.name)));
    var cuBg = cu;
    if (ph === "bg" && !cu.bg) { cuBg = {}; for (var ck in cu) cuBg[ck] = cu[ck]; cuBg.bg = "photo"; }
    stage.className = "stage t-" + (t.base || t.id) + " L-" + t.L + (t.corp ? " is-corp" : "") + " tpl-" + t.id +
      (ph ? " pp-" + ph : "") + (pshape ? " ps-" + pshape : "") + (psize ? " pz-" + psize : "") + (t.place && t.L !== "photo" && (d2.photo || d2.video) ? " has-tp" : "") +
      (lp ? " lg-" + lp : "") + (t.logoOnPh ? " lg-onph" : "") + (SHAPES[cu.shape] ? " sh-" + cu.shape : "") + (ICON_SHAPES[cu.icshape] ? " ics-" + cu.icshape : "") +
      (ICON_SIZES[cu.icsize] ? " icz-" + cu.icsize : "") + (TILE_SIZES[cu.tsize] ? " tz-" + cu.tsize : "") + (cu.icons === "brand" ? " icb" : "") + (LOGO_ANIMS[cu.logoanim] ? " la-" + cu.logoanim : "") +
      (cu.labels === "short" ? " lb-short" : "") + (cu.align === "left" || cu.align === "center" ? " al-" + cu.align : "") +
      (/^(ring|shadow|story|glow)$/.test(cu.frame || "") ? " fr-" + cu.frame : "") + (barMode === "bottom" && (p.barTel || p.barWa) ? " has-bar" : "") +
      (lang === "kz" || KZ_RE.test([data.name, data.role, data.dept, data.city, data.addr, data.tag, data.about, (data.company || {}).name].join(" ")) ? " kz" : "");
    stage.removeAttribute("style");
    corpTokens(stage, p.co.c1, p.co.c2);
    if (t.v) for (var vk in t.v) stage.style.setProperty(vk, t.v[vk]);
    // Own buttons follow the template's icon colours when the template recolours them.
    tuneIconColors(stage);
    // Size sliders (name, text, icons, logo, photo): each one scales only its own part.
    var ZOOMS = { zn: [70, 160], zt: [85, 130], zi: [70, 160], zl: [50, 200], zp: [70, 150] };
    Object.keys(ZOOMS).forEach(function (k) {
      var v = Math.round(+cu[k]), on = v >= ZOOMS[k][0] && v <= ZOOMS[k][1] && v !== 100;
      stage.classList.toggle("has-" + k, on);
      if (on) stage.style.setProperty("--" + k, String(v / 100));
    });
    var bgLayer = applyCustom(stage, cuBg, p);
    // Dark theme: "auto" follows the phone setting, "on" is always dark. Already dark designs stay as they are.
    var wantDark = cu.dark === "on" || (cu.dark === "auto" && (opts.dark || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches)));
    if (wantDark) applyDark(stage);
    var sw = langSw ? '<div class="lang-sw" role="group" aria-label="Language">' + ["kz", "ru", "en"].map(function (x) {
      return '<button type="button" data-lang="' + x + '"' + (x === lang ? ' class="on" aria-pressed="true"' : "") + ">" + LANG_N[x] + "</button>";
    }).join("") + "</div>" : "";
    stage.classList.toggle("bg-dark", rgbLum(getComputedStyle(stage).backgroundColor) < 0.3);
    var fx = FX[cu.anim] ? fxLayer(cu.anim, stage) : "";
    stage.classList.toggle("has-fx", !!fx);
    stage.innerHTML = bgLayer + fx + sw + '<div class="wrap">' + build(t, p) + "</div>";
    if (!opts.inBox) document.documentElement.lang = lang === "kz" ? "kk" : lang;
    stage._nfc = { data: data, opts: opts };
    // A logo that fails to load shows the company name instead of a broken image.
    Array.prototype.forEach.call(stage.querySelectorAll("img.co-img, img.i-logo, .mk img"), function (im) {
      im.addEventListener("error", function () {
        var sp = document.createElement("span"); sp.className = "corp-name"; sp.innerHTML = p.co.name || ""; if (im.parentNode) im.parentNode.replaceChild(sp, im);
      });
    });
    // Orbit around the logo: a holder the size of the logo carries the two rings.
    if (cu.logoanim === "orbit") Array.prototype.forEach.call(stage.querySelectorAll(":is(.corp-top,.ph-logo,.logo-full,.corp-foot) :is(img.co-img,.corp-name)"), function (el) {
      var w = document.createElement("span"); w.className = "lorb"; el.parentNode.insertBefore(w, el); w.appendChild(el);
    });
    playVideos(stage);
    bindParallax(stage, t, opts);
    drawQR(stage);
    if (opts.onBg) opts.onBg(getComputedStyle(stage).backgroundColor);

    if (opts.quiet) { stage.querySelectorAll(".rise").forEach(function (e) { e.style.animation = "none"; }); }
    else playIntro(stage, t, p, opts);

    if (!stage._copyBound) {
      stage._copyBound = true;
      stage.addEventListener("click", function (e) {
        var ls = e.target.closest(".lang-sw button");
        if (ls) {
          // Switch language in place: no loading animation, same scroll position.
          var nl = ls.getAttribute("data-lang"), st = stage._nfc, o = {}, k2;
          for (k2 in st.opts) o[k2] = st.opts[k2];
          o.lang = nl; o.quiet = true; stage._lang = nl;
          try { if (!o.inBox) localStorage.setItem("nfc-lang", nl); } catch (err) {}
          render(stage, st.data, o);
          return;
        }
        var g = e.target.closest(".gal button");
        if (g) { openGallery(stage, +g.getAttribute("data-g")); return; }
        var b = e.target.closest(".copy"); if (!b) return;
        var done = function () { b.textContent = TX.copied; setTimeout(function () { b.textContent = TX.copy; }, 1500); };
        try { navigator.clipboard.writeText(b.getAttribute("data-c")).then(done, function () {}); } catch (err) {}
      });
      // Phone switches between light and dark: redraw quietly.
      if (window.matchMedia) {
        var mq = matchMedia("(prefers-color-scheme: dark)"), onMq = function () {
          var st = stage._nfc; if (!st || (st.data.custom || {}).dark !== "auto") return;
          var o = {}, k3; for (k3 in st.opts) o[k3] = st.opts[k3]; o.quiet = true; render(stage, st.data, o);
        };
        if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);
      }
    }
    return t;
  }

  /* Gallery: tap a picture to see it full screen, swipe or tap the sides to move, tap the cross to close. */
  function openGallery(stage, i) {
    var imgs = Array.prototype.map.call(stage.querySelectorAll(".gal img"), function (x) { return x.getAttribute("src"); });
    if (!imgs.length) return;
    var box = document.createElement("div");
    box.className = "nfc-lbx"; box.setAttribute("role", "dialog");
    box.innerHTML = '<img alt=""><button type="button" class="x" aria-label="Close">&times;</button>' +
      (imgs.length > 1 ? '<button type="button" class="pv" aria-label="Back">&#8249;</button><button type="button" class="nx" aria-label="Next">&#8250;</button><span class="n"></span>' : "");
    var im = box.querySelector("img");
    function show(k) { i = (k + imgs.length) % imgs.length; im.src = imgs[i]; var n = box.querySelector(".n"); if (n) n.textContent = (i + 1) + " / " + imgs.length; }
    function close() { box.classList.add("out"); setTimeout(function () { box.remove(); }, 200); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); }
    box.addEventListener("click", function (e) {
      if (e.target.closest(".nx")) return show(i + 1);
      if (e.target.closest(".pv")) return show(i - 1);
      if (e.target === im) return;
      close();
    });
    var sx = null;
    box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); sx = null; });
    document.addEventListener("keydown", key);
    show(i);
    document.body.appendChild(box);
  }

  /* Animated backgrounds. Behind the content: blobs, aurora, particles, waves, stars. In front (does not block taps):
     snow (winter) and New Year (garland + snow + gold sparkles). Pure CSS motion, stops for "reduce motion". */
  var FX = { blobs: "Пятна", aurora: "Сияние", particles: "Частицы", waves: "Волны", stars: "Звёзды", bokeh: "Огоньки", petals: "Лепестки", snow: "Зима", newyear: "Новый год", orbits: "Орбиты", stream: "Поток частиц" };
  function rnd(seed) { var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
  function dots(n, cls, f) { var h = ""; for (var i = 0; i < n; i++) h += '<i class="' + cls + '" style="' + f(i, rnd(i + 1), rnd(i + 101), rnd(i + 201)) + '"></i>'; return h; }
  function snowHtml(n) {
    return dots(n, "fl", function (i, a, b, c) {
      return "--x:" + (a * 100).toFixed(1) + "%;--s:" + (3 + b * 6).toFixed(1) + "px;--d:" + (7 + c * 9).toFixed(1) + "s;--dl:-" + (a * 16).toFixed(1) + "s;--dx:" + ((b - 0.5) * 60).toFixed(0) + "px;--o:" + (0.55 + c * 0.45).toFixed(2);
    });
  }
  function fxLayer(type, stage) {
    var light = rgbLum(getComputedStyle(stage).backgroundColor) > 0.45;
    var cls = "fx fx-" + type + (light ? " fx-light" : "");
    var h = "";
    if (type === "blobs") h = "<i class=\"b1\"></i><i class=\"b2\"></i><i class=\"b3\"></i>";
    if (type === "aurora") h = "<i class=\"a1\"></i><i class=\"a2\"></i>";
    if (type === "particles") h = dots(26, "pt", function (i, a, b, c) { return "--x:" + (a * 100).toFixed(1) + "%;--s:" + (3 + b * 7).toFixed(1) + "px;--d:" + (10 + c * 14).toFixed(1) + "s;--dl:-" + (b * 20).toFixed(1) + "s"; });
    if (type === "waves") h = '<svg class="wv w1" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 60 C150 10 300 110 450 60 S750 10 900 60 S1050 110 1200 60 V120 H0Z"/></svg>' +
      '<svg class="wv w2" viewBox="0 0 1200 120" preserveAspectRatio="none"><path d="M0 70 C200 20 400 120 600 70 S1000 20 1200 70 V120 H0Z"/></svg>';
    if (type === "stars") h = dots(46, "st", function (i, a, b, c) { return "left:" + (a * 100).toFixed(1) + "%;top:" + (b * 100).toFixed(1) + "%;--s:" + (1.5 + c * 2.5).toFixed(1) + "px;--d:" + (2 + c * 4).toFixed(1) + "s;--dl:-" + (a * 5).toFixed(1) + "s"; }) + '<i class="shoot"></i>';
    if (type === "bokeh") h = dots(14, "bk", function (i, a, b, c) { return "left:" + (a * 100).toFixed(1) + "%;top:" + (b * 100).toFixed(1) + "%;--s:" + (40 + c * 90).toFixed(0) + "px;--d:" + (9 + c * 10).toFixed(1) + "s;--dl:-" + (a * 12).toFixed(1) + "s;--h:" + (i % 3); });
    if (type === "petals") h = dots(18, "pl", function (i, a, b, c) {
      return "--x:" + (a * 100).toFixed(1) + "%;--s:" + (9 + b * 9).toFixed(1) + "px;--d:" + (10 + c * 10).toFixed(1) + "s;--dl:-" + (a * 20).toFixed(1) + "s;--dx:" + ((b - 0.5) * 140).toFixed(0) + "px;--r:" + Math.round(c * 360) + "deg;--h:" + (i % 3);
    });
    if (type === "orbits") h = '<div class="ob">' + [0, 1, 2].map(function (i) { return '<i class="or" style="--i:' + i + '"></i><i class="oa" style="--i:' + i + '"></i>'; }).join("") + "</div>" +
      dots(12, "od", function (i, a, b, c) { return "--x:" + (a * 100).toFixed(1) + "%;--s:" + (2 + b * 3).toFixed(1) + "px;--d:" + (9 + c * 8).toFixed(1) + "s;--dl:-" + (b * 16).toFixed(1) + "s;--dx:" + (30 + c * 90).toFixed(0) + "px"; });
    if (type === "stream") h = dots(34, "sp", function (i, a, b, c) {
      return "--x:" + (a * 90 - 10).toFixed(1) + "%;--s:" + (2 + b * 3.5).toFixed(1) + "px;--d:" + (6 + c * 7).toFixed(1) + "s;--dl:-" + (b * 13).toFixed(1) + "s;--dx:" + (40 + c * 120).toFixed(0) + "px;--w:" + ((a - 0.5) * 36).toFixed(0) + "px;--h:" + (i % 3);
    });
    if (type === "snow") h = snowHtml(42) + '<i class="drift"></i>';
    if (type === "newyear") h = '<div class="garland">' + dots(16, "bulb", function (i) { return "--i:" + i; }) + "</div>" + snowHtml(30) +
      dots(14, "spark", function (i, a, b, c) { return "left:" + (a * 100).toFixed(1) + "%;top:" + (10 + b * 80).toFixed(1) + "%;--d:" + (1.6 + c * 2.4).toFixed(1) + "s;--dl:-" + (b * 4).toFixed(1) + "s"; });
    return '<div class="' + cls + '" aria-hidden="true">' + h + "</div>";
  }

  /* Dark theme over a light design: dark surfaces, light text, same accent colour. */
  var DARK_THEME = { "--bg": "#0f1217", "--fg": "#eef1f6", "--mute": "#9aa3b2", "--card": "#1a1f27", "--line": "rgba(255,255,255,.1)", "--btn": "#1a1f27",
    "--btn-bg": "#1a1f27", "--btn-fg": "#eef1f6", "--ph-title": "#ffffff", "--ava": "#262c36", "--ava-fg": "#eef1f6", "--ph-bg": "#1a1f27", "--ph-fade": "#0f1217",
    "--bar-bg": "#0f1217", "--tag": "#262c36", "--tag-fg": "#eef1f6", "--call-bg": "#1a1f27", "--call-fg": "#eef1f6" };
  function rgbLum(c) {
    var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || "");
    if (!m) return 1;
    if (m[4] !== undefined && +m[4] < 0.5) return 1;
    return lum("#" + [m[1], m[2], m[3]].map(function (v) { return ("0" + Math.round(+v).toString(16)).slice(-2); }).join(""));
  }
  function applyDark(stage) {
    if (rgbLum(getComputedStyle(stage).backgroundColor) < 0.2) return;   // the design is already dark
    setVars(stage, DARK_THEME);
    stage.style.backgroundImage = "none";
    stage.classList.add("dk");
  }

  /* Photo templates: hero height follows the screen, photo drifts slower than the page. */
  // Phones (iPhone above all) start a looping video only when it is muted and inline, and in power saving mode
  // only after any touch. So: set it up in code, try right away, and try again on the first touch or scroll anywhere.
  function playVideos(stage) {
    var vs = stage.querySelectorAll("video");
    // A video inside a hidden element (avatar hidden by the top photo) is stopped, so the phone decodes only one.
    function go() { Array.prototype.forEach.call(stage.querySelectorAll("video"), function (v) { if (!v.getClientRects().length) { if (!v.paused) v.pause(); return; } if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }); }
    Array.prototype.forEach.call(vs, function (v) {
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.autoplay = true;
      v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", ""); v.removeAttribute("controls");
      if (!v.getClientRects().length) { v.autoplay = false; v.preload = "none"; v.pause(); }
      v.addEventListener("loadeddata", go); v.addEventListener("canplay", go);
    });
    if (!vs.length || stage._vk) { if (vs.length) go(); return; }
    stage._vk = go;
    ["touchstart", "touchend", "click", "scroll", "keydown"].forEach(function (ev) { (ev === "scroll" ? window : document).addEventListener(ev, function () { stage._vk(); }, { passive: true, capture: true }); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) stage._vk(); });
    go();
  }

  function bindParallax(stage, t, opts) {
    var sc = opts.scroller || window;
    if (stage._px) { stage._px.sc.removeEventListener("scroll", stage._px.fn); window.removeEventListener("resize", stage._px.rs); stage._px = null; }
    if (t.L !== "photo") return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var img = stage.querySelector(".ph-img, .ph-ini"), big = stage.querySelector(".ph-big"), title = stage.querySelector(".ph-title"), hero = stage.querySelector(".ph-hero");
    var still = reduce || /glass$/.test(t.base || t.id);
    function vh() { return sc === window ? window.innerHeight : sc.clientHeight; }
    function fit() {
      if (!big || !big.parentNode) return;
      big.style.fontSize = "140px";
      var w = big.parentNode.clientWidth * 0.94, sw = big.scrollWidth;
      if (sw > 0) big.style.fontSize = Math.max(36, Math.min(140, Math.floor(140 * w / sw))) + "px";
    }
    // Screen height is fixed once (and on rotation): mobile browsers change innerHeight while the address bar
    // hides, which used to resize the hero during scrolling and made the page jump.
    var lastW = 0, heroH = 0, ticking = false, lastY = -1;
    function measure(force) {
      var w = sc === window ? window.innerWidth : sc.clientWidth;
      if (!force && w === lastW) return;
      lastW = w;
      stage.style.setProperty("--vh", vh() + "px");
      fit();
      heroH = hero ? hero.offsetHeight : 0;
    }
    function frame() {
      ticking = false;
      var y = Math.max(0, sc === window ? window.scrollY : sc.scrollTop);
      if (y === lastY) return;
      if (heroH && y > heroH && lastY > heroH) { lastY = y; return; }   // hero is off screen: nothing to move
      lastY = y;
      if (title) title.style.opacity = String(Math.max(0, 1 - y / (heroH * 0.45 || 300)));
      if (still) return;
      if (img) img.style.transform = "translate3d(0," + (y * 0.35).toFixed(1) + "px,0) scale(" + (1 + y * 0.0004).toFixed(4) + ")";
      if (big) big.style.transform = "translate3d(0," + (y * 0.15).toFixed(1) + "px,0)";
    }
    function fn() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    function rs() { measure(false); fn(); }
    if (big) { big.style.left = "0"; big.style.right = "0"; }
    sc.addEventListener("scroll", fn, { passive: true });
    window.addEventListener("resize", rs);
    stage._px = { sc: sc, fn: fn, rs: rs };
    measure(true); frame();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); heroH = hero ? hero.offsetHeight : 0; });
  }


  /* ---------- Constructor ---------- */
  // Kazakh letters: Manrope / Unbounded / Playfair Display / JetBrains Mono lack some of them, so .kz swaps to full fonts.
  var KZ_RE = /[ӘәҒғҚқҢңӨөҰұҮүҺһ]/;
  // Photo: where (place), form (shape) and size are three separate settings. None of them changes the layout.
  var PHOTO_POS = { avatar: "В визитке", left: "Слева от имени", big: "Большое сверху", half: "На полэкрана", card: "Карточкой", bg: "Фоном", none: "Без фото" };
  var PHOTO_SHAPES = { circle: "Круг", rounded: "Скруглённый", square: "Квадрат", arch: "Арка", blob: "Капля", hex: "Шестиугольник" };
  var PHOTO_SIZES = { s: "Маленькое", m: "Среднее", l: "Большое", xl: "Очень большое" };
  var LEGACY_PHOTO = { circle: ["avatar", "circle", ""], square: ["avatar", "rounded", ""], xl: ["avatar", "", "xl"] };
  var ICON_SIZES = { s: "Мелкие", m: "Обычные", l: "Крупные" };
  var TILE_SIZES = { l: "Крупные", m: "Средние", s: "Компактные", xs: "Маленькие, по 3 в ряд" };
  var LOGO_ANIMS = { appear: "Появление", float: "Парит", shine: "Блик", pulse: "Пульс", glow: "Свечение", swing: "Покачивание", coin: "Монетка", orbit: "Орбиты" };
  var LOGO_POS = { left: "Слева", center: "По центру", right: "Справа", phl: "На фото, слева в углу", phc: "На фото, по центру", bottom: "Внизу", none: "Без логотипа" };
  var SHAPES = { soft: "Мягкие", pill: "Круглые", square: "Строгие", cards: "Отдельные", outline: "Контур", shadow: "С тенью" };
  var ICON_SHAPES = { round: "Круглые", square: "Квадратные", squircle: "Мягкий квадрат", soft: "Светлая подложка", gradient: "Градиент",
    raised: "Объёмные", glass: "Стекло", badge: "Белые кружки", hex: "Шестиугольник", plain: "Без подложки", outline: "Контурные" };
  var LAYOUTS = { list: "Список", frame: "Рамка", bento: "Плитки", hero: "Шапка с цветом", photo: "Большое фото", cwave: "Волна (с логотипом)", chead: "Шапка (с логотипом)", cbadge: "Бейдж (с логотипом)" };
  // All fonts below are checked for Kazakh, Russian and English letters (Manrope, Unbounded, Playfair Display and
  // JetBrains Mono get a full-coverage fallback right after them).
  var FONTS = {
    manrope: '"Manrope","Onest",system-ui,sans-serif', unbounded: '"Unbounded","Montserrat",sans-serif', rubik: '"Rubik",system-ui,sans-serif',
    playfair: '"Playfair Display","Playfair",Georgia,serif', mono: '"JetBrains Mono","IBM Plex Mono",ui-monospace,monospace',
    montserrat: '"Montserrat",system-ui,sans-serif', inter: '"Inter",system-ui,sans-serif', golos: '"Golos Text",system-ui,sans-serif',
    onest: '"Onest",system-ui,sans-serif', raleway: '"Raleway",system-ui,sans-serif', nunito: '"Nunito",system-ui,sans-serif',
    comfortaa: '"Comfortaa",system-ui,sans-serif', oswald: '"Oswald",system-ui,sans-serif', exo: '"Exo 2",system-ui,sans-serif',
    tektur: '"Tektur",system-ui,sans-serif', lora: '"Lora",Georgia,serif', ptserif: '"PT Serif",Georgia,serif',
    cormorant: '"Cormorant Garamond",Georgia,serif', prata: '"Prata",Georgia,serif', yeseva: '"Yeseva One",Georgia,serif',
    philosopher: '"Philosopher",system-ui,sans-serif', plexmono: '"IBM Plex Mono",ui-monospace,monospace'
  };
  var LIGHT_SET = { "--fg": "#151a24", "--mute": "#5b6474", "--card": "#ffffff", "--line": "rgba(0,0,0,.09)", "--btn": "#ffffff", "--btn-bg": "#ffffff", "--btn-fg": "#151a24", "--ph-title": "#151a24", "--ava": "#eef1f5", "--ava-fg": "#151a24" };
  var DARK_SET = { "--fg": "#f4f6f9", "--mute": "rgba(255,255,255,.74)", "--card": "rgba(255,255,255,.09)", "--line": "rgba(255,255,255,.16)", "--btn": "rgba(255,255,255,.06)", "--btn-bg": "rgba(255,255,255,.1)", "--btn-fg": "#f4f6f9", "--ph-title": "#ffffff", "--ava": "rgba(255,255,255,.12)", "--ava-fg": "#ffffff" };
  // Google Fonts for a font picked by the template or the constructor (the page links only the base set).
  var GF = { manrope: "Manrope:wght@400;500;700;800", unbounded: "Unbounded:wght@400;600;700", rubik: "Rubik:wght@400;500;700;800",
    playfair: "Playfair+Display:wght@600;700", mono: "JetBrains+Mono:wght@400;600", montserrat: "Montserrat:wght@400;500;700;800",
    inter: "Inter:wght@400;500;700;800", golos: "Golos+Text:wght@400;500;700;800", onest: "Onest:wght@400;500;700;800",
    raleway: "Raleway:wght@400;500;700;800", nunito: "Nunito:wght@400;600;800", comfortaa: "Comfortaa:wght@500;700",
    oswald: "Oswald:wght@400;500;600", exo: "Exo+2:wght@400;600;800", tektur: "Tektur:wght@400;600;800", lora: "Lora:wght@500;700",
    ptserif: "PT+Serif:wght@400;700", cormorant: "Cormorant+Garamond:wght@500;700", prata: "Prata", yeseva: "Yeseva+One",
    philosopher: "Philosopher:wght@400;700", plexmono: "IBM+Plex+Mono:wght@400;600" };
  function needFont(k) {
    if (!GF[k] || document.querySelector('link[href*="family=' + GF[k].split(":")[0] + '"]')) return;
    var l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + GF[k] + "&display=swap";
    l.setAttribute("data-nfc-font", k); document.head.appendChild(l);
  }
  function setVars(el, o) { for (var k in o) el.style.setProperty(k, o[k]); }
  // Templates that recolour the four main icons (mono, pastel, brand) get matching mail and own-button colours,
  // so a default indigo mail tile or a red Kaspi tile never breaks the palette.
  function tuneIconColors(stage) {
    var cs = getComputedStyle(stage), g = function (k) { return cs.getPropertyValue(k).trim(); };
    var wa = g("--wa");
    if (!wa || /gradient/.test(wa) || wa.toLowerCase() === "#25a95a") return;
    var pal = ["--wa", "--gis", "--tt", "--ig"].map(g).filter(function (v) { return v && !/gradient/.test(v); });
    var mono = pal.every(function (v) { return v === pal[0]; });
    if (!stage.style.getPropertyValue("--mail")) stage.style.setProperty("--mail", mono ? pal[0] : g("--tt") && !/gradient/.test(g("--tt")) ? g("--tt") : pal[0]);
    LINK_TYPES.forEach(function (x, i) { stage.style.setProperty("--x-" + x, mono ? pal[0] : pal[(i + 1) % pal.length]); });
  }

  function applyCustom(stage, cu, p) {
    var layer = "";
    var c1 = hexOk(cu.bg1), c2 = hexOk(cu.bg2) || c1;
    var dark = null;
    if (cu.bg === "solid" && c1) { setVars(stage, { "--bg": c1, "--ph-fade": c1, "--bar-bg": c1 }); dark = lum(c1) < 0.3; }
    else if (cu.bg === "gradient" && c1) {
      stage.style.backgroundImage = "linear-gradient(160deg," + c1 + "," + c2 + ")";
      setVars(stage, { "--bg": c1, "--ph-fade": c2, "--bar-bg": c2 }); dark = (lum(c1) + lum(c2)) / 2 < 0.3;
    } else if (cu.bg === "pattern" && c1) {
      dark = lum(c1) < 0.3;
      stage.style.backgroundImage = "radial-gradient(" + (dark ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.09)") + " 1.2px,transparent 1.6px)";
      stage.style.backgroundSize = "18px 18px";
      setVars(stage, { "--bg": c1, "--ph-fade": c1, "--bar-bg": c1 });
    } else if (cu.bg === "mesh" && c1) {
      dark = (lum(c1) + lum(c2)) / 2 < 0.3;
      stage.style.backgroundImage = "radial-gradient(60% 45% at 10% 0%," + c2 + " 0%,transparent 70%),radial-gradient(55% 40% at 100% 35%," + (hexOk(cu.accent) || c2) + "55 0%,transparent 70%),radial-gradient(70% 50% at 30% 100%," + c2 + "aa 0%,transparent 70%)";
      setVars(stage, { "--bg": c1, "--ph-fade": c1, "--bar-bg": c1 });
    } else if (cu.bg === "grid" && c1) {
      dark = lum(c1) < 0.3;
      var gl = dark ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.06)";
      stage.style.backgroundImage = "linear-gradient(" + gl + " 1px,transparent 1px),linear-gradient(90deg," + gl + " 1px,transparent 1px)";
      stage.style.backgroundSize = "24px 24px";
      setVars(stage, { "--bg": c1, "--ph-fade": c1, "--bar-bg": c1 });
    } else if (cu.bg === "photo" && p.photo) {
      layer = '<div class="bg-blur" style="background-image:url(' + esc(p.photo) + ')"></div>';
      setVars(stage, { "--bg": "#14161b", "--ph-fade": "rgba(20,22,27,.9)", "--bar-bg": "#14161b" }); dark = true;
      stage.classList.add("has-bg-blur");
    }
    if (dark === true) setVars(stage, DARK_SET);
    if (dark === false) setVars(stage, LIGHT_SET);
    var acc = hexOk(cu.accent);
    if (acc) {
      var af = onColor(acc);
      setVars(stage, { "--acc": acc, "--acc-fg": af, "--call-bg": acc, "--call-fg": af, "--tag": "color-mix(in srgb," + acc + " 30%,#fff)", "--tag-fg": "#151a24", "--ph-big": acc, "--hero": "linear-gradient(160deg," + darken(acc, 0.25) + "," + acc + ")" });
    }
    if (FONTS[cu.font]) { stage.style.setProperty("--fh", FONTS[cu.font]); needFont(cu.font); }
    if (FONTS[cu.fontb]) needFont(cu.fontb);
    if (FONTS[cu.fontb]) { stage.style.setProperty("--fb", FONTS[cu.fontb]); stage.style.fontFamily = FONTS[cu.fontb]; }
    if (cu.icons === "accent") {
      var ic = acc ? ink(acc, acc) : "var(--acc)";
      setVars(stage, { "--wa": ic, "--gis": ic, "--ig": ic, "--tt": ic, "--mail": ic, "--ic-fg": "#fff" });
      LINK_TYPES.forEach(function (x) { stage.style.setProperty("--x-" + x, ic); });
    } else if (cu.icons === "brand") {
      // Original service colours: WhatsApp green, 2GIS green, Instagram gradient, TikTok black, Telegram blue, Kaspi red...
      setVars(stage, { "--wa": "#25d366", "--gis": "#1ba136", "--ig": "linear-gradient(45deg,#feda75,#fa7e1e 22%,#d62976 50%,#962fbf 76%,#4f5bd5)", "--tt": "#010101",
        "--mail": "#3b4a5e", "--ic-fg": "#fff", "--tile-fg": "#fff" });
      var BRAND = { site: "#2563eb", telegram: "#229ed9", pay: "#f14635", doc: "#475569", menu: "#ea580c", youtube: "#ff0000", link: "#0f766e" };
      LINK_TYPES.forEach(function (x) { stage.style.setProperty("--x-" + x, BRAND[x]); });
    } else if (cu.icons === "mono") {
      setVars(stage, { "--wa": "var(--fg)", "--gis": "var(--fg)", "--ig": "var(--fg)", "--tt": "var(--fg)", "--mail": "var(--fg)", "--ic-fg": "var(--bg)" });
      LINK_TYPES.forEach(function (x) { stage.style.setProperty("--x-" + x, "var(--fg)"); });
    }
    return layer;
  }

  /* ---------- Loading animations ---------- */
  var INTRO_MS = { logo: 1800, nfc: 1600, curtain: 1300, ink: 1300, ring: 1500, wipe: 1200, counter: 1500, type: 1500, bars: 1300, dots: 1400, blur: 0, stack: 0, zoom: 0, slide: 0, flip: 0, reveal: 0, letters: 1600, swarm: 2100, orbit: 1900, galaxy: 3100 };
  var CSS_INTROS = ["blur", "zoom", "slide", "flip", "reveal"];
  function playIntro(stage, t, p, opts) {
    var host = stage.parentNode;
    var old = host.querySelector(":scope > .intro"); if (old) old.remove();
    clearTimeout(stage._t); clearInterval(stage._iv);
    CSS_INTROS.forEach(function (c) { stage.classList.remove("intro-" + c); });
    stage.style.visibility = "";
    var type = t.intro || "stack";
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function replayRise() { stage.querySelectorAll(".rise").forEach(function (e) { e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; }); }
    if (reduce || type === "stack") { replayRise(); return; }
    if (CSS_INTROS.indexOf(type) >= 0) { void stage.offsetWidth; stage.classList.add("intro-" + type); replayRise(); return; }

    var cs = getComputedStyle(stage);
    var g = function (n, f) { var v = cs.getPropertyValue(n).trim(); return v || f; };
    var bg = t.corp ? p.co.c1 : g("--acc", "#111"), fg = t.corp ? g("--on-c1", "#fff") : g("--acc-fg", "#fff");
    var acc = t.corp ? g("--c2-on-c1", "#fff") : g("--fg", "#fff"), page = cs.backgroundColor;
    var ov = document.createElement("div");
    ov.className = "intro intro-" + type + (opts.inBox ? " inbox" : "") + (stage.classList.contains("kz") ? " kz" : "");
    ov.setAttribute("aria-hidden", "true");
    ov.style.setProperty("--i-bg", bg); ov.style.setProperty("--i-fg", fg); ov.style.setProperty("--i-acc", acc); ov.style.setProperty("--i-page", page);
    var mark = t.corp && p.co.mark ? '<img class="i-logo" src="' + esc(p.co.mark) + '" alt="">' : '<span class="i-ini">' + p.ini + "</span>";
    var name = p.name;
    var html = {
      logo: '<div class="mk">' + (p.co.mark ? '<img src="' + esc(p.co.mark) + '" alt="">' : '<span class="corp-name">' + p.co.name + "</span>") + '</div><div class="bar"><i></i></div><small>' + TX.loading + '</small>',
      nfc: '<div class="waves"><i></i><i></i><i></i><span class="core">' + mark + '</span></div><small>' + TX.opening + '</small>',
      curtain: '<div class="half a"></div><div class="half b"></div><div class="c-name">' + name + "</div>",
      ink: '<div class="blob">' + mark + "</div>",
      ring: '<div class="spin"></div><div class="core">' + mark + "</div>",
      wipe: '<div class="panel"><div class="w-name">' + name + "</div></div>",
      counter: '<div class="cnt"><b>0</b><span>%</span></div><div class="bar"><i></i></div><small>' + name + "</small>",
      bars: '<div class="strips"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="b-name">' + name + "</div>",
      dots: '<div class="dots"><i></i><i></i><i></i></div><small>' + name + "</small>",
      letters: '<div class="lt"></div><i class="ln"></i>',
      type: '<div class="tw"><span class="tx"></span><span class="caret"></span></div>' + (t.corp && p.co.mark ? '<img class="i-logo sm" src="' + esc(p.co.mark) + '" alt="">' : "")
    }[type] || "";
    var orb = /^(swarm|orbit|galaxy)$/.test(type);
    if (orb) {
      html = '<canvas></canvas><img class="pi-mk" alt="">';
      if (rgbLum(page) > 0.99 && !/rgb\(255, 255, 255\)/.test(page)) page = g("--bg", "#ffffff");   // see-through page: use the design's own background
      ov.style.background = page;
    }
    ov.innerHTML = html;
    host.insertBefore(ov, stage.nextSibling);
    if (orb) {
      var pl = rgbLum(getComputedStyle(ov).backgroundColor), rc = t.corp ? p.co.c2 : g("--acc", "#0e89ab");
      var rgb = /^#[0-9a-f]{6}$/i.test(rc) ? [1, 3, 5].map(function (j) { return parseInt(rc.substr(j, 2), 16); }) : [14, 137, 171];
      var hi = rgb.map(function (v) { return Math.round(v + (255 - v) * 0.55); });
      orbitIntro(ov, type, { ms: INTRO_MS[type], pageLum: pl, font: g("--fh", "sans-serif"), text: t.corp ? "" : p.ini, c1: t.corp ? p.co.c1 : g("--acc", "#111"),
        src: t.corp ? ((pl >= 0.3 && p.co.fullC) || p.co.full || p.co.mark) : "",
        ring: function (a) { return "rgba(" + rgb.join(",") + "," + a.toFixed(3) + ")"; }, ringHi: function (a) { return "rgba(" + hi.join(",") + "," + a.toFixed(3) + ")"; } });
    }
    var ms = INTRO_MS[type] || 1400;
    if (type === "counter") {
      var b = ov.querySelector(".cnt b"), t0 = Date.now();
      stage._iv = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / (ms - 200)); b.textContent = Math.round(100 * (1 - Math.pow(1 - k, 3))); if (k >= 1) clearInterval(stage._iv); }, 30);
    }
    if (type === "letters") {
      var lt = ov.querySelector(".lt"), word = (stage.querySelector("h1") || {}).textContent || "", n = 0;
      word.trim().split(/\s+/).forEach(function (w, wi) {
        var ws = document.createElement("span"); ws.className = "w";
        Array.prototype.forEach.call(w, function (ch) { var c = document.createElement("span"); c.textContent = ch; c.style.setProperty("--i", n++); ws.appendChild(c); });
        if (wi) lt.appendChild(document.createTextNode(" "));
        lt.appendChild(ws);
      });
      ov.style.setProperty("--n", n);
    }
    if (type === "type") {
      var txt = (stage.querySelector("h1") || {}).textContent || "", tx = ov.querySelector(".tx"), i = 0;
      var step = Math.max(35, Math.min(90, Math.floor((ms - 500) / Math.max(txt.length, 1))));
      stage._iv = setInterval(function () { tx.textContent = txt.slice(0, ++i); if (i >= txt.length) clearInterval(stage._iv); }, step);
    }
    function finish() {
      clearTimeout(stage._t); clearInterval(stage._iv);
      ov.classList.add("out"); replayRise();
      setTimeout(function () { ov.remove(); }, 650);
    }
    ov.addEventListener("click", finish);
    stage._t = setTimeout(finish, ms);
  }

  /* Particle and orbit intros (from the EUSS brand animation), drawn on one canvas.
     swarm: dots swirl in from the centre and settle into the logo (or initials), then the sharp logo shows.
     orbit: the logo with glowing tilted orbits opening around it and a stream of dots rising away.
     galaxy: both in a row, the logo shrinks into the orbits at the end. Logos keep their own colours. */
  function eio(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function orbitIntro(ov, type, o) {
    var cv = ov.querySelector("canvas"), mk = ov.querySelector(".pi-mk");
    var W = ov.clientWidth || innerWidth, H = ov.clientHeight || innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var dark = o.pageLum < 0.3, pts = [], ready = false, t0 = 0, bw = 0, bh = 0;
    var cx = W / 2, cy = H / 2 - 12, ms = o.ms;
    function lift(r, g, b) {   // a dark logo part on a dark page is lifted so it stays visible
      if (dark && (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.28) { r = r + (255 - r) * 0.7; g = g + (255 - g) * 0.7; b = b + (255 - b) * 0.7; }
      return "rgb(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(b) + ")";
    }
    function sample(img) {
      var maxW = Math.min(W * 0.66, 300), maxH = Math.min(H * 0.22, 170), iw = img ? img.naturalWidth : 0, ih = img ? img.naturalHeight : 0;
      var off = document.createElement("canvas"), oc = off.getContext("2d"), data = null;
      if (iw && ih) {
        var k = Math.min(maxW / iw, maxH / ih); bw = Math.round(iw * k); bh = Math.round(ih * k);
        off.width = bw; off.height = bh; oc.drawImage(img, 0, 0, bw, bh);
        try { data = oc.getImageData(0, 0, bw, bh).data; } catch (e) { data = null; }
      }
      if (!data) {   // no logo, or a logo from another site: initials
        var txt = o.text || "•"; bh = Math.round(Math.min(maxH, 120)); off.height = bh;
        oc.font = "800 " + bh * 0.82 + "px " + o.font; bw = Math.min(Math.ceil(oc.measureText(txt).width) + 8, Math.round(W * 0.8)); off.width = bw;
        oc.font = "800 " + bh * 0.82 + "px " + o.font; oc.textBaseline = "middle"; oc.textAlign = "center"; oc.fillStyle = o.c1; oc.fillText(txt, bw / 2, bh / 2 + 2, bw);
        data = oc.getImageData(0, 0, bw, bh).data;
        mk.outerHTML = '<span class="pi-mk pi-tx" style="color:' + o.c1 + ';width:' + bw + 'px;height:' + bh + 'px;font-size:' + bh * 0.82 + 'px">' + esc(txt) + "</span>";
        mk = ov.querySelector(".pi-mk");
      } else { mk.style.width = bw + "px"; mk.style.height = bh + "px"; }
      mk.style.left = (cx - bw / 2) + "px"; mk.style.top = (cy - bh / 2) + "px";
      var step = Math.max(3, Math.round(Math.sqrt(bw * bh / 2600))), n = 0;
      for (var y = 0; y < bh && n <= 1500; y += step) for (var x = 0; x < bw; x += step) {
        var i = (y * bw + x) * 4; if (data[i + 3] < 140 || Math.random() > 0.8) continue;
        var a = Math.random() * 6.283, r = 10 + Math.random() * Math.min(bw, bh) * 0.7;
        pts.push({ tx: cx - bw / 2 + x + (Math.random() - 0.5) * 2, ty: cy - bh / 2 + y + (Math.random() - 0.5) * 2,
          sx: cx + Math.cos(a) * r, sy: cy + Math.sin(a) * r, c: lift(data[i], data[i + 1], data[i + 2]), s: 1.8 + Math.random() * 1.7,
          dir: Math.random() > 0.5 ? 1 : -1, ph: Math.random() * 6.283, dl: Math.random() * 0.45, up: 180 + Math.random() * 260, dx: 50 + Math.random() * 120, wf: 2 + Math.random() * 3, wa: 5 + Math.random() * 12 });
        if (++n > 1500) break;
      }
      ready = true; t0 = performance.now();
    }
    function rings(k, scale) {   // k: 0..1 life of the orbits
      var ap = eo(cl(k / 0.3)), fo = 1 - Math.pow(cl((k - 0.7) / 0.3), 3), m = ap * fo; if (m < 0.01) return;
      var R = Math.max(bw, 120) * 0.42 * scale;
      ctx.save(); ctx.translate(cx, cy + bh * 0.18 * scale); ctx.rotate(-0.22); ctx.scale(1, 0.34);
      for (var j = 0; j < 4; j++) {
        var r = R * (1 + j * 0.42) * (0.75 + 0.4 * eo(k)), al = m * (0.9 - j * 0.17);
        ctx.lineWidth = 7 - j; ctx.strokeStyle = o.ring(al * 0.22); ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
        ctx.lineWidth = 1.8; ctx.strokeStyle = o.ring(al * 0.85); ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke();
        var pa = k * (5 - j * 0.6) + j * 1.4; ctx.lineWidth = 3; ctx.strokeStyle = o.ringHi(al); ctx.beginPath(); ctx.arc(0, 0, r, pa, pa + 1.1); ctx.stroke();
      }
      ctx.restore();
    }
    var plan = {   // seconds: g = gather end, s = sharp logo shows, r0/r1 = orbits and rising dots
      swarm: { g: 1.25, s: 1.0, r0: 9, r1: 9, shrink: 0 },
      orbit: { g: 0, s: 0, r0: 0.05, r1: 1.75, shrink: 0 },
      galaxy: { g: 1.25, s: 1.0, r0: 1.75, r1: 3.0, shrink: 0.4 }
    }[type];
    function frame(now) {
      if (!ov.isConnected || ov.classList.contains("out")) return;
      requestAnimationFrame(frame);
      if (!ready) return;
      var t = (now - t0) / 1000, pr = plan.r1 > plan.r0 ? cl((t - plan.r0) / (plan.r1 - plan.r0)) : 0;
      var sc = 1 - plan.shrink * eio(cl(pr / 0.55));
      ctx.clearRect(0, 0, W, H);
      if (pr > 0) rings(pr, sc);
      var g = plan.g ? eio(cl(t / plan.g)) : 1;
      var sharp = plan.g ? eo(cl((t - plan.s) / 0.45)) : eo(cl(t / 0.5));
      var fade = plan.shrink ? 1 - eio(cl((pr - 0.2) / 0.45)) : 1;
      mk.style.opacity = (sharp * fade).toFixed(3);
      mk.style.transform = "scale(" + (sc * (plan.g ? 0.96 + 0.04 * sharp : 0.9 + 0.1 * sharp)).toFixed(4) + ")";
      var gatherA = plan.g ? 1 - cl((t - plan.g + 0.05) / 0.4) : 0;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], x, y, a = 0, s = p.s;
        if (gatherA > 0 && t < plan.g + 0.4) {
          var sw = (1 - g) * 40, ang = (1 - g) * 7.5 * p.dir + p.ph;
          x = p.sx + (p.tx - p.sx) * g + Math.cos(ang) * sw; y = p.sy + (p.ty - p.sy) * g + Math.sin(ang) * sw;
          a = cl(t / 0.25) * gatherA;
        } else if (pr > 0.06) {
          var lt = cl((pr - 0.06 - p.dl * 0.3) / 0.72);
          if (lt > 0) {
            var e = lt * lt * lt, bx = cx + (p.tx - cx) * sc, by = cy + (p.ty - cy) * sc;
            x = bx + p.dx * e + Math.sin(lt * p.wf * 3.14 + p.ph) * p.wa * lt; y = by - p.up * e;
            a = cl((pr - 0.06) / 0.2) * (1 - Math.pow(cl((lt - 0.5) / 0.5), 2)) * (type === "orbit" ? 0.8 : 0.95); s = p.s * (1 - lt * 0.4);
          }
        }
        if (a > 0.02) { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.fillRect(x - s / 2, y - s / 2, s, s); }
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
    if (!o.src) { sample(null); return; }
    var img = new Image(), done = false;
    function go(ok) { if (done) return; done = true; if (ok && mk.tagName === "IMG") mk.src = o.src; sample(ok ? img : null); }
    if (!/^data:|^\//.test(o.src)) img.crossOrigin = "anonymous";
    img.onload = function () { go(true); }; img.onerror = function () { go(false); };
    img.src = o.src;
    setTimeout(function () { go(img.complete && img.naturalWidth > 0); }, 600);
  }

  window.NFC = { templates: TEMPLATES, cats: CATS, layouts: LAYOUTS, intros: ["stack", "blur", "zoom", "slide", "flip", "reveal", "nfc", "curtain", "ink", "ring", "wipe", "bars", "counter", "type", "letters", "dots", "logo", "swarm", "orbit", "galaxy"],
    photoPos: PHOTO_POS, photoShapes: PHOTO_SHAPES, photoSizes: PHOTO_SIZES, iconSizes: ICON_SIZES, tileSizes: TILE_SIZES, logoAnims: LOGO_ANIMS, fonts: FONTS, logoPos: LOGO_POS, shapes: SHAPES, iconShapes: ICON_SHAPES, linkTypes: LINK_TYPES, linkColors: LINK_COLORS,
    i18n: I18N, langs: LANG_N, anims: FX, render: render };
})();
