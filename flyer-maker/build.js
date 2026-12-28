/* FLYER MAKER — page builder
   Builds one finished flyer page (index.html) from the three masters Jonathan approved:
   - buysell  = LEAD MANAGER/flyer-comprar-vender/  (jonathanaquinorealtor.github.io/comprar-vender/)
   - property = LEAD MANAGER/interactive-flyer/     (jonathanaquinorealtor.github.io/seaview/)
   - value    = LEAD MANAGER/90-lorraine/           (jonathanaquinorealtor.github.io/90-lorraine/)
     + his 2026-12-10 note: no name/phone boxes; how soon + anything to know; visit OR "best next move".
   Same look, same words, same behaviour. Only the agent, the property and the numbers change.
   window.FlyerBuild.build(cfg, css) -> html string. */
(function (root) {
  "use strict";

  var CAL_URL = "https://script.google.com/macros/s/AKfycbwQIHYZ9VAewHVnEV8UXWwZFynBoAT-iYBJ4sC80FdfFcLYg6pygIqtVz7UKUKEEFFEGg/exec";
  var OFFICE_PHONE = "(203) 368-2181";

  /* ---------- icons (copied from the masters) ---------- */
  var IC = {
    call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.95-3.48-.22-.36a9.42 9.42 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.46-9.44a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.77 6.68c0 5.21-4.24 9.45-9.46 9.45zm8.05-17.5A11.3 11.3 0 0 0 12.04.67C5.77.67.66 5.77.66 12.04c0 2 .52 3.96 1.52 5.68L.57 23.330l5.74-1.5a11.33 11.33 0 0 0 5.73 1.46h.01c6.27 0 11.37-5.1 11.38-11.37 0-3.04-1.18-5.9-3.34-8.05z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
    house: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
  };
  IC.wa = IC.wa.replace("23.330", "23.33");

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  function money(n) { return "$" + nf.format(Math.round(Number(n) || 0)); }
  function num(n) { return nf.format(Math.round(Number(n) || 0)); }
  function fill(s, map) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; }); }
  function jsonForScript(o) { var LS = String.fromCharCode(0x2028), PS = String.fromCharCode(0x2029); return JSON.stringify(o).replace(/</g, "\\u003c").split(LS).join("\\" + "u" + "2028").split(PS).join("\\" + "u" + "2029"); }
  var MONTHS_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  /* ---------- the words shared by every flyer ---------- */
  function commonWords(c) {
    var a = c.agent, f = a.first;
    return {
      es: {
        tagline: a.taglineEs, rating: c.rating.stars + " en Google (" + c.rating.count + " reseñas)", area: c.areaEs,
        callBtn: "Llamar a " + f, waBtn: "Escríbeme por WhatsApp", stickyCall: "Llamar",
        vcardBtn: "Guardar mi contacto",
        footerPhones: "Celular: " + a.phone + " · Oficina: " + OFFICE_PHONE,
        footerBroker: "Broker: Oswaldo Torres, Lic. CT REB.0759279 · Las Americas Real Estate, fundada en 2007",
        footerSlogan: "Se habla español",
        footerFair: "Las Americas Real Estate apoya la igualdad de oportunidades de vivienda para todas las personas.",
        toastSaved: "Contacto de " + f + " guardado en tus descargas.",
        replyNote: "Te respondo personalmente. — " + f
      },
      en: {
        tagline: a.taglineEn, rating: c.rating.stars + " on Google (" + c.rating.count + " reviews)", area: c.areaEn,
        callBtn: "Call " + f, waBtn: "Text me on WhatsApp", stickyCall: "Call",
        vcardBtn: "Save my contact",
        footerPhones: "Cell: " + a.phone + " · Office: " + OFFICE_PHONE,
        footerBroker: "Broker: Oswaldo Torres, Lic. CT REB.0759279 · Las Americas Real Estate, founded 2007",
        footerSlogan: "Se habla español",
        footerFair: "Las Americas Real Estate supports equal housing opportunity for everyone.",
        toastSaved: f + "'s contact saved to your downloads.",
        replyNote: "I reply personally. — " + f
      }
    };
  }

  /* the booking step's words (buy/sell and home value) */
  function bookWords(c) {
    var f = c.agent.first;
    return {
      es: {
        tzNote: "Horas de Connecticut", pickDay: "Escoge el día", pickTime: "Escoge la hora",
        loading: "Buscando mis horas libres…",
        noSlots: "Ahora mismo no tengo horas libres en el calendario. Escríbeme por WhatsApp y cuadramos la hora.",
        emailLabel: "Tu correo (opcional, para mandarte la invitación)", emailPh: "nombre@correo.com",
        confirm: "Confirmar mi cita", otherTime: "← Escoger otra hora", saving: "Guardando tu cita…",
        badEmail: "Ese correo no se ve bien. Corrígelo o déjalo en blanco.",
        okTitle: "¡Tu cita está confirmada!", okSub: "Ya está en mi calendario. Nos vemos pronto. — " + f,
        okCall: "Yo te llamo al {v}.", okEmail: "Te mandé la invitación a {v}.",
        taken: "Alguien acaba de tomar esa hora. Escoge otra, por favor.",
        tooMany: "Ya recibí tus citas. Si necesitas cambiar algo, escríbeme por WhatsApp.",
        failTitle: "No pude abrir mi calendario", failSub: "Mándame tus respuestas por WhatsApp y escogemos la hora juntos.",
        failSave: "No pude guardar la cita. Mándame tus respuestas por WhatsApp y te confirmo la hora.",
        waTitle: "¡Casi listo!", waSub: "Mándame tus respuestas por WhatsApp y cuadramos el día y la hora.",
        waSend: "Mandar mis respuestas por WhatsApp", mWant: " Me gustaría: {v}.",
        back: "← Cambiar mis respuestas",
        bookOfficeTitle: "Escoge tu cita en la oficina", bookOfficeSub: "45 minutos en persona · 2190 Madison Ave, Bridgeport, CT",
        bookCallTitle: "Escoge la hora de tu llamada", bookCallSub: "20 minutos por teléfono. Yo te llamo y vemos juntos para cuánto podrías calificar.",
        bookVisitTitle: "Escoge el día de la visita", bookVisitSub: "30 minutos en tu propiedad."
      },
      en: {
        tzNote: "Connecticut time", pickDay: "Pick the day", pickTime: "Pick the time",
        loading: "Finding my open times…",
        noSlots: "I don't have open times on the calendar right now. Message me on WhatsApp and we'll set the time.",
        emailLabel: "Your email (optional, so I can send you the invite)", emailPh: "name@email.com",
        confirm: "Confirm my appointment", otherTime: "← Pick another time", saving: "Saving your appointment…",
        badEmail: "That email doesn't look right. Fix it or leave it blank.",
        okTitle: "Your appointment is confirmed!", okSub: "It's on my calendar. See you soon. — " + f,
        okCall: "I'll call you at {v}.", okEmail: "I sent the invite to {v}.",
        taken: "Someone just took that time. Please pick another one.",
        tooMany: "I already have your appointments. If you need to change something, message me on WhatsApp.",
        failTitle: "I couldn't open my calendar", failSub: "Send me your answers on WhatsApp and we'll pick the time together.",
        failSave: "I couldn't save the appointment. Send me your answers on WhatsApp and I'll confirm the time.",
        waTitle: "Almost done!", waSub: "Send me your answers on WhatsApp and we'll set the day and time.",
        waSend: "Send my answers on WhatsApp", mWant: " I'd like: {v}.",
        back: "← Change my answers",
        bookOfficeTitle: "Pick your office appointment", bookOfficeSub: "45 minutes in person · 2190 Madison Ave, Bridgeport, CT",
        bookCallTitle: "Pick a time for your call", bookCallSub: "20 minutes by phone. I'll call you and we'll look together at how much you could qualify for.",
        bookVisitTitle: "Pick a day for the visit", bookVisitSub: "30 minutes at your property."
      }
    };
  }

  function merge(a, b) { var o = {}; [a, b].forEach(function (x) { Object.keys(x).forEach(function (k) { o[k] = x[k]; }); }); return o; }

  /* ---------- page pieces ---------- */
  function head(c, og, css, extraCss) {
    var u = c.url, img = u + "assets/share-preview.jpg";
    return '<!DOCTYPE html>\n<html lang="' + c.defLang + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
      '<title>' + esc(c.agent.name) + ' — Las Americas Real Estate</title>\n<meta name="color-scheme" content="dark">\n<meta name="theme-color" content="#000000">\n' +
      (og.noindex ? '<!-- a private page for one owner: keep it out of search engines -->\n<meta name="robots" content="noindex, nofollow">\n' : '') +
      '\n<meta property="og:title" content="' + esc(og.title) + '">\n<meta property="og:description" content="' + esc(og.desc) + '">\n' +
      '<meta property="og:image" content="' + esc(img) + '">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:type" content="image/jpeg">\n' +
      '<meta property="og:image:alt" content="' + esc(c.agent.name + ", " + c.agent.title + " — Las Americas Real Estate") + '">\n' +
      '<link rel="canonical" href="' + esc(u) + '">\n<link rel="image_src" href="' + esc(img) + '">\n<meta property="og:type" content="website">\n<meta property="og:url" content="' + esc(u) + '">\n' +
      '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + esc(og.title) + '">\n<meta name="twitter:description" content="' + esc(og.desc) + '">\n<meta name="twitter:image" content="' + esc(img) + '">\n\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">\n\n' +
      '<style>\n' + css + '\n' + (extraCss || "") +
      (c.lang === "en" ? '/* no language switch on this page: keep the top bar its usual height */\n.topbar-inner{min-height:81px}\n@media (max-width:480px){ .topbar-inner{min-height:73px} }\n' : '') +
      '</style>\n</head>\n<body>\n';
  }

  function chrome(c) {
    return '\n<div class="aurora" aria-hidden="true">\n  <div class="glow-top"></div>\n  <div class="band b1"></div>\n  <div class="band b2"></div>\n  <div class="band b3"></div>\n  <div class="band b4"></div>\n  <div class="rays"></div>\n  <div class="stars"></div>\n</div>\n\n' +
      '<header class="topbar">\n  <div class="topbar-inner">\n    <img class="logo" src="assets/las-americas-logo.png" alt="Las Americas Real Estate">\n' +
      (c.lang === "both" ? '    <div class="lang" role="group" aria-label="Language / Idioma">\n      <button type="button" data-lang="es" aria-pressed="true">Español</button>\n      <button type="button" data-lang="en" aria-pressed="false">English</button>\n    </div>\n' : '') +
      '  </div>\n</header>\n';
  }

  /* x(key) = the text in the page's first language, with its data-i18n hook */
  function textFn(T, c) {
    return function (key, tag, attrs) {
      tag = tag || "span";
      return '<' + tag + (attrs ? " " + attrs : "") + ' data-i18n="' + key + '">' + esc(T[c.defLang][key]) + '</' + tag + '>';
    };
  }
  function ph(T, c, key) { return 'data-i18n-ph="' + key + '" placeholder="' + esc(T[c.defLang][key]) + '"'; }

  function heroTop(c, x) {
    var a = c.agent;
    return '  <section class="hero">\n    <div class="wrap">\n      <div class="hero-inner">\n        <div class="hero-photo">\n          <div class="photo-frame glass">\n            <div class="photo-clip">\n' +
      '              <img src="assets/headshot.jpg" alt="' + esc(a.name + ", " + a.title + " — Las Americas Real Estate") + '" width="800" height="870">\n' +
      '            </div>\n          </div>\n        </div>\n        <h1>' + esc(a.name) + '</h1>\n        <p class="broker">Las Americas Real Estate</p>\n        ' + x("tagline", "p", 'class="tagline"') + '\n' +
      '        <p class="role">' + esc(a.title) + '</p>\n        <div class="trust">\n' +
      '          <span><span class="star">★</span> ' + x("rating") + ' <span class="nowrap">· Las Americas Real Estate</span></span>\n          <span>Se habla español</span>\n          ' + x("area") + '\n        </div>\n';
  }
  function heroCallWa(c, x) {
    return '        <div class="cta-row">\n          <a class="btn btn-call" href="tel:' + esc(c.agent.tel) + '">\n            ' + IC.call + '\n            ' + x("callBtn") + '\n          </a>\n' +
      '          <a class="btn btn-wa" data-wa="generic" target="_blank" rel="noopener" href="https://wa.me/' + esc(c.agent.wa) + '">\n            ' + IC.wa + '\n            ' + x("waBtn") + '\n          </a>\n        </div>\n      </div>\n    </div>\n  </section>\n';
  }

  function footer(c, x, shareKey) {
    return '\n<footer>\n  <div class="wrap">\n    <div class="foot-actions">\n      <button type="button" class="btn btn-lime" id="vcardBtn">\n        ' + IC.save + '\n        ' + x("vcardBtn") + '\n      </button>\n' +
      '      <button type="button" class="btn btn-glass" id="shareBtn">\n        ' + IC.share + '\n        ' + x(shareKey) + '\n      </button>\n    </div>\n\n' +
      '    <div class="foot-logo glass"><img src="assets/las-americas-logo.png" alt="Las Americas Real Estate"></div>\n\n' +
      '    <p>Las Americas Real Estate · 2190 Madison Ave, Bridgeport, CT 06606</p>\n' +
      '    <p>' + x("footerPhones") + ' · <a href="https://lasamericasreo.com" target="_blank" rel="noopener">lasamericasreo.com</a></p>\n' +
      '    ' + x("footerBroker", "p") + '\n    ' + x("footerSlogan", "p") + '\n    ' + x("footerFair", "p") + '\n  </div>\n</footer>\n\n' +
      '<nav class="sticky" aria-label="Contact">\n  <a class="btn btn-call" href="tel:' + esc(c.agent.tel) + '">' + IC.call + x("stickyCall") + '</a>\n' +
      '  <a class="btn btn-wa" data-wa="generic" target="_blank" rel="noopener" href="https://wa.me/' + esc(c.agent.wa) + '">' + IC.wa + '<span>WhatsApp</span></a>\n</nav>\n\n' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>\n';
  }

  /* the booking panel (step 2) */
  function bookPanel(x, T, c) {
    return '      <div class="book glass" id="book" hidden tabindex="-1">\n' +
      '        <div id="okMark" class="ok-mark" hidden>' + IC.check + '</div>\n        <h2 id="bookTitle"></h2>\n        <p class="sub" id="bookSub"></p>\n' +
      '        <div id="pickBox" hidden>\n          ' + x("tzNote", "p", 'class="tz"') + '\n          ' + x("pickDay", "p", 'class="step-q" id="dayQ"') + '\n          <div class="days" id="days" role="group" aria-labelledby="dayQ"></div>\n' +
      '          ' + x("pickTime", "p", 'class="step-q" id="timeQ"') + '\n          <div class="times" id="times" role="group" aria-labelledby="timeQ"></div>\n        </div>\n' +
      '        <div id="confirmBox" hidden>\n          <div class="when-box" id="whenBox"></div>\n          <div class="field">\n            ' + x("emailLabel", "label", 'for="cEmail"') + '\n' +
      '            <input id="cEmail" type="email" autocomplete="email" maxlength="120" ' + ph(T, c, "emailPh") + '>\n          </div>\n          <p class="need" id="cNeed" role="alert"></p>\n' +
      '          <button type="button" class="btn btn-lime form-btn" id="confirmBtn">' + x("confirm") + '</button>\n          <div><button type="button" class="linkish" id="otherTime" data-i18n="otherTime">' + esc(T[c.defLang].otherTime) + '</button></div>\n        </div>\n' +
      '        <div id="doneBox" hidden><div class="when-box" id="doneWhen"></div></div>\n        <p class="status" id="calStatus" role="status" aria-live="polite"></p>\n' +
      '        <a class="btn btn-wa" id="waBtn" target="_blank" rel="noopener" hidden>\n          ' + IC.wa + '\n          <span id="waBtnText"></span>\n        </a>\n' +
      '        <div><button type="button" class="linkish" id="bookBack" data-i18n="back">' + esc(T[c.defLang].back) + '</button></div>\n      </div>\n';
  }

  /* ---------- the script that runs inside every flyer ---------- */
  /* Shared: language, toast, contact card, share, bottom bar. Type-specific code is added after it. */
  function commonScript(c) {
    return [
      '  var PHONE = ' + JSON.stringify(c.agent.wa) + ';',
      '  var AGENT = ' + jsonForScript({ name: c.agent.name, first: c.agent.first, last: c.agent.last, title: c.agent.title, tel: c.agent.tel }) + ';',
      '  var lang = ' + JSON.stringify(c.defLang) + ';',
      '  var $ = function(id){ return document.getElementById(id); };',
      '  function waLink(text){ return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text); }',
      '  function put(tpl, v){ return String(tpl).replace("{v}", v); }',
      '  var onLang = [];',
      '  function setLang(next){',
      '    lang = next; var d = T[lang];',
      '    document.documentElement.lang = lang;',
      '    document.querySelectorAll("[data-i18n]").forEach(function(el){ var k = el.getAttribute("data-i18n"); if (d[k] != null) el.textContent = d[k]; });',
      '    document.querySelectorAll("[data-i18n-ph]").forEach(function(el){ var k = el.getAttribute("data-i18n-ph"); if (d[k] != null) el.setAttribute("placeholder", d[k]); });',
      '    document.querySelectorAll("[data-wa]").forEach(function(a){ a.href = waLink(a.getAttribute("data-wa") === "property" ? d.waProperty : d.waGeneric); });',
      '    document.querySelectorAll(".lang button").forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false"); });',
      '    onLang.forEach(function(f){ f(); });',
      '  }',
      '  document.querySelectorAll(".lang button").forEach(function(b){ b.addEventListener("click", function(){ setLang(b.getAttribute("data-lang")); }); });',
      '  var toastTimer;',
      '  function toast(msg){ var t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.classList.remove("show"); }, 3200); }',
      '  $("vcardBtn").addEventListener("click", function(){',
      '    var v = ["BEGIN:VCARD","VERSION:3.0","FN:" + AGENT.name,"N:" + AGENT.last + ";" + AGENT.first + ";;;","ORG:Las Americas Real Estate","TITLE:" + AGENT.title,',
      '      "TEL;TYPE=CELL:" + AGENT.tel,"TEL;TYPE=WORK:+12033682181","ADR;TYPE=WORK:;;2190 Madison Ave;Bridgeport;CT;06606;USA","URL:https://lasamericasreo.com",',
      '      "NOTE:Las Americas Real Estate · Broker: Oswaldo Torres\\\\, Lic. CT REB.0759279 · Se habla español","END:VCARD"].join("\\r\\n") + "\\r\\n";',
      '    var blob = new Blob([v], { type: "text/vcard;charset=utf-8" }); var url = URL.createObjectURL(blob);',
      '    var a = document.createElement("a"); a.href = url; a.download = AGENT.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".vcf";',
      '    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);',
      '    toast(T[lang].toastSaved);',
      '  });',
      '  /* Share sends the LINK alone: when text rides along, iPhone Messages shows plain words and no picture. */',
      '  function copyText(text){',
      '    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);',
      '    return new Promise(function(resolve, reject){ var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";',
      '      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy") ? resolve() : reject(); } catch (err) { reject(err); } ta.remove(); });',
      '  }',
      '  function shareUrl(){ var m = document.querySelector(\'meta[property="og:url"]\'); var u = m && m.getAttribute("content"); return (u && u.indexOf("http") === 0) ? u : location.href; }',
      '  function fallbackShare(){ copyText(shareUrl()).then(function(){ toast(T[lang].toastCopied); }, function(){}); }',
      '  $("shareBtn").addEventListener("click", function(){',
      '    if (navigator.share) { navigator.share({ url: shareUrl() }).catch(function(err){ if (!err || err.name !== "AbortError") fallbackShare(); }); }',
      '    else { fallbackShare(); }',
      '  });',
      '  function stickyWatch(el){',
      '    var sticky = document.querySelector(".sticky");',
      '    if ("IntersectionObserver" in window && sticky && el) {',
      '      new IntersectionObserver(function(entries){ sticky.classList.toggle("is-hidden", entries[0].isIntersecting); }, { rootMargin: "-80px 0px 0px 0px" }).observe(el);',
      '    }',
      '  }'
    ].join("\n");
  }

  /* booking engine: talks to Jonathan's Flyer calendar, or (agents without it) finishes on WhatsApp */
  function bookingScript(c) {
    return [
      '  var CAL = ' + (c.agent.calendar ? JSON.stringify(CAL_URL) : 'null') + ';',
      '  var step = null, slotCache = {};',
      '  function withTimeout(ms){ var ctl = window.AbortController ? new AbortController() : null; var timer = setTimeout(function(){ if (ctl) ctl.abort(); }, ms);',
      '    return { signal: ctl ? ctl.signal : undefined, done: function(){ clearTimeout(timer); } }; }',
      '  function getJSON(url, ms){ var t = withTimeout(ms || 15000);',
      '    return fetch(url, { cache: "no-store", signal: t.signal }).then(function(r){ t.done(); if (!r.ok) throw new Error("http " + r.status); return r.json(); }, function(e){ t.done(); throw e; }); }',
      '  function postJSON(obj, ms){ var t = withTimeout(ms || 35000);',
      '    /* plain text, so the browser sends it straight through without an extra permission check */',
      '    return fetch(CAL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj), signal: t.signal })',
      '      .then(function(r){ t.done(); if (!r.ok) throw new Error("http " + r.status); return r.json(); }, function(e){ t.done(); throw e; }); }',
      '  /* every flyer the app made also saves the client in the team leads sheet (only from the real page online, never from the preview) */',
      '  var SHEET = ' + (c.leadUrl ? JSON.stringify(c.leadUrl) : 'null') + ', FOLDER = ' + JSON.stringify(c.folder) + ';',
      '  function toSheet(obj){ if (!SHEET || location.hostname !== "jonathanaquinorealtor.github.io") return;',
      '    try { var o = {}; Object.keys(obj).forEach(function(k){ o[k] = obj[k]; }); o.action = "lead"; o.folder = FOLDER;',
      '      fetch(SHEET, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o), keepalive: true }).catch(function(){}); } catch (e) {} }',
      '  function sendLead(obj){ toSheet(obj); if (!CAL) return; try { fetch(CAL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj), keepalive: true }).catch(function(){}); } catch (e) {} }',
      '  function loadSlots(type, fresh){',
      '    var c = slotCache[type]; if (!fresh && c && Date.now() - c.at < 120000) return c.p;',
      '    var url = CAL + "?action=slots&type=" + encodeURIComponent(type);',
      '    var p = getJSON(url).catch(function(){ return getJSON(url + "&retry=" + Date.now()); }).then(function(j){ if (!j || !j.ok || !j.days) throw new Error("bad answer"); return j; });',
      '    var entry = { p: p, at: Date.now() }; slotCache[type] = entry;',
      '    p.catch(function(){ if (slotCache[type] === entry) delete slotCache[type]; }); return p;',
      '  }',
      '  function newId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }',
      '  function digits(v){ return String(v || "").replace(/\\D/g, ""); }',
      '  function hpValue(form){ var h = form.querySelector(".hp"); return h ? h.value : ""; }',
      '  function radio(name){ var r = document.querySelector(\'input[name="\' + name + \'"]:checked\'); return r ? r.value : ""; }',
      '  function picked(id){ var s = $(id); return s.value === "" ? "" : s.options[s.selectedIndex].text; }',
      '  function locale(){ return lang === "es" ? "es-US" : "en-US"; }',
      '  function keyDate(key){ var p = key.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12)); }',
      '  function dayShort(key){ return new Intl.DateTimeFormat(locale(), { weekday: "short", timeZone: "UTC" }).format(keyDate(key)).replace(".", ""); }',
      '  function dayNum(key){ return new Intl.DateTimeFormat(locale(), { month: "short", day: "numeric", timeZone: "UTC" }).format(keyDate(key)).replace(".", ""); }',
      '  function dayLong(key){ var s = new Intl.DateTimeFormat(locale(), { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(keyDate(key)); return s.charAt(0).toUpperCase() + s.slice(1); }',
      '  function timeText(hhmm){ var h = +hhmm.slice(0, 2), m = hhmm.slice(3); return (h % 12 === 0 ? 12 : h % 12) + ":" + m + (h < 12 ? " AM" : " PM"); }',
      '  function whenText(){ return step && step.slot ? dayLong(step.day) + " · " + timeText(step.slot.t) : ""; }',
      '  /* start a booking; without a calendar, finish on WhatsApp */',
      '  function openStep(s, msg){',
      '    step = s; s.msg = msg || ""; s.slot = null; s.waBackup = false;',
      '    if (!CAL) { s.view = "wa"; render(); $("book").scrollIntoView({ behavior: "smooth", block: "start" }); return; }',
      '    s.view = "loading"; render(); $("book").scrollIntoView({ behavior: "smooth", block: "start" });',
      '    loadSlots(s.kind, !!msg).then(function(data){',
      '      if (step !== s) return; s.data = data;',
      '      var still = s.day && data.days.some(function(x){ return x.date === s.day; });',
      '      if (!still) s.day = data.days.length ? data.days[0].date : null;',
      '      s.view = data.days.length ? "pick" : "nodays"; render();',
      '    }, function(){ if (step !== s) return; s.view = "fail"; render(); });',
      '  }',
      '  function render(){',
      '    var s = step, d = T[lang]; if (!s) return;',
      '    var head = HEADS(s, d), v = s.view;',
      '    if (v === "done") head = [d.okTitle, d.okSub];',
      '    if (v === "fail") head = [d.failTitle, d.failSub];',
      '    if (v === "eval") head = [d.evalTitle, d.evalSub];',
      '    if (v === "wa") head = [d.waTitle, d.waSub];',
      '    HIDE_FORMS(); $("book").hidden = false;',
      '    $("okMark").hidden = !(v === "done" || v === "eval");',
      '    $("bookTitle").textContent = head[0]; $("bookSub").textContent = head[1];',
      '    $("pickBox").hidden = v !== "pick";',
      '    if (v === "pick") {',
      '      var daysEl = $("days"), timesEl = $("times"); daysEl.textContent = ""; timesEl.textContent = "";',
      '      s.data.days.forEach(function(day){',
      '        var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", day.date === s.day ? "true" : "false");',
      '        b.appendChild(document.createTextNode(dayShort(day.date))); var sm = document.createElement("small"); sm.textContent = dayNum(day.date); b.appendChild(sm);',
      '        b.addEventListener("click", function(){ s.day = day.date; s.msg = ""; render(); }); daysEl.appendChild(b);',
      '      });',
      '      var today = s.data.days.filter(function(x){ return x.date === s.day; })[0];',
      '      (today ? today.slots : []).forEach(function(slot){',
      '        var b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.textContent = timeText(slot.t);',
      '        b.addEventListener("click", function(){ s.slot = slot; s.msg = ""; s.view = "confirm"; render(); $("confirmBox").scrollIntoView({ behavior: "smooth", block: "center" }); });',
      '        timesEl.appendChild(b);',
      '      });',
      '      var sel = daysEl.querySelector(\'[aria-pressed="true"]\');',
      '      if (sel && s.keepDayInView !== s.day) { s.keepDayInView = s.day; daysEl.scrollLeft = Math.max(0, sel.offsetLeft - 8); }',
      '    }',
      '    $("confirmBox").hidden = !(v === "confirm" || v === "saving");',
      '    if (v === "confirm" || v === "saving") {',
      '      var wb = $("whenBox"); wb.textContent = whenText();',
      '      var where = document.createElement("small");',
      '      where.textContent = s.kind === "visit" ? s.answers.address : s.kind === "call" ? put(d.okCall, s.phone) : (s.data.where || "");',
      '      wb.appendChild(where);',
      '      $("confirmBtn").disabled = v === "saving"; $("otherTime").hidden = v === "saving"; $("cNeed").textContent = s.emailMsg || "";',
      '    }',
      '    $("doneBox").hidden = v !== "done";',
      '    if (v === "done") {',
      '      var db = $("doneWhen"); db.textContent = whenText(); var w2 = document.createElement("small");',
      '      var whereText = s.kind === "call" ? put(d.okCall, s.phone) : (s.result && s.result.where) || (s.answers && s.answers.address) || "";',
      '      w2.textContent = whereText + (s.email ? " · " + put(d.okEmail, s.email) : ""); db.appendChild(w2);',
      '    }',
      '    var status = s.msg;',
      '    if (v === "loading") status = d.loading; if (v === "saving") status = d.saving; if (v === "nodays") status = d.noSlots;',
      '    $("calStatus").textContent = status || "";',
      '    /* WhatsApp: the backup when the calendar cannot be used, the next step after an evaluation request, and the finish for agents without a calendar */',
      '    var wa = $("waBtn"), showWa = v === "fail" || v === "nodays" || v === "eval" || v === "wa" || s.waBackup;',
      '    wa.hidden = !showWa;',
      '    if (showWa) { wa.href = waLink(s.waText + (s.slot && v !== "eval" ? put(d.mWant, whenText()) : "")); $("waBtnText").textContent = d.waSend; }',
      '    $("bookBack").hidden = v === "done" || v === "saving";',
      '  }',
      '  onLang.push(render);',
      '  $("otherTime").addEventListener("click", function(){ if (step) { step.view = "pick"; step.slot = null; step.emailMsg = ""; render(); } });',
      '  $("confirmBtn").addEventListener("click", function(){',
      '    var s = step, d = T[lang]; if (!s || s.view !== "confirm" || !s.slot) return;',
      '    var email = $("cEmail").value.trim();',
      '    if (email && !/^[^\\s@,;<>]+@[^\\s@,;<>]+\\.[a-z]{2,}$/i.test(email)) { s.emailMsg = d.badEmail; render(); $("cEmail").focus(); return; }',
      '    s.emailMsg = ""; s.email = email; s.view = "saving"; render();',
      '    var body = { action: "book", type: s.kind, ms: s.slot.ms, leadId: s.leadId, name: s.name, phone: s.phone, email: email, lang: lang, website: s.hp };',
      '    Object.keys(s.answers).forEach(function(k){ body[k] = s.answers[k]; });',
      '    postJSON(body).then(function(res){',
      '      if (step !== s) return;',
      '      if (res && res.ok) { toSheet({ stage: "booked", leadId: s.leadId, type: s.kind, name: s.name, phone: s.phone, email: s.email, lang: lang, when: whenText(), website: s.hp }); s.result = res; s.view = "done"; s.waBackup = false; slotCache = {}; render(); $("book").scrollIntoView({ behavior: "smooth", block: "start" }); return; }',
      '      var code = res && res.code;',
      '      if (code === "taken") { openStep(s, d.taken); return; }',
      '      if (code === "too_many") { s.view = "confirm"; s.msg = d.tooMany; s.waBackup = true; render(); return; }',
      '      s.view = "confirm"; s.msg = d.failSave; s.waBackup = true; render();',
      '    }, function(){ if (step !== s) return; s.view = "confirm"; s.msg = d.failSave; s.waBackup = true; render(); });',
      '  });'
    ].join("\n");
  }

  function wrapScript(T, parts) {
    return '\n<script>\n(function(){\n  "use strict";\n  var T = ' + jsonForScript(T) + ';\n' + parts.join("\n") + '\n})();\n</script>\n</body>\n</html>\n';
  }
  function startLang(c) {
    return c.lang === "both"
      ? '  var h0 = (location.hash || "").toLowerCase();\n  if (h0 === "#english" || h0 === "#en") setLang("en"); else setLang("es");'
      : '  setLang("en");';
  }

  /* ======================================================================
     1) BUY OR SELL — copy of the comprar-vender master
     ====================================================================== */
  function buildBuySell(c, css) {
    var cal = c.agent.calendar, f = c.agent.first;
    var W = {
      es: {
        ask: "¿Quieres comprar o vender?", goBuy: "Quiero comprar", goSell: "Quiero vender", tabBuy: "Comprar", tabSell: "Vender",
        buyTitle: "Vamos a ver cómo comprar", sellTitle: "Cuéntame de tu propiedad",
        formSub: cal ? "Contesta estas preguntas y escoge tu cita. Toma un minuto." : "Contesta estas preguntas. Toma un minuto.",
        formSubSell: "Contesta estas preguntas. Toma un minuto.",
        fNameLabel: "Tu nombre", fNamePh: "Ej. María González",
        bBudgetLabel: "¿Cuál es tu presupuesto para comprar?", bBudgetPh: "Ej. 400,000",
        bDownLabel: "¿Cuánto dinero tienes para el enganche (down payment)?", bDownPh: "Ej. 20,000",
        bFirstLabel: "¿Es la primera vez que compras una propiedad?", yes: "Sí", no: "No",
        bPathLabel: "¿Ya estás precalificado (prequalified)?",
        pathOffice: "Sí, ya estoy precalificado", pathOfficeSmall: "Cita en la oficina · 45 minutos",
        pathCall: "Quiero saber para cuánto califico", pathCallSmall: "Llamada conmigo · 20 minutos",
        bTypeLabel: "¿Qué tipo de inversión buscas?", bPreAmtLabel: "¿Por cuánto estás precalificado?", bPreAmtPh: "Ej. 450,000",
        pick: "Escoge una",
        tSingle: "Casa de una familia", tMulti24: "Multifamiliar (2 a 4 unidades)", tMulti5: "Multifamiliar (5 unidades o más)",
        tMixed: "Uso mixto (local + apartamentos)", tCondo: "Condominio", tUnsure: "Todavía no sé", tOther: "Otro",
        sendBook: cal ? "Escoger mi cita" : "Continuar", sendSell: "Continuar",
        howItWorks: cal ? "Después escoges el día y la hora en mi calendario." : "Después me mandas tus respuestas por WhatsApp.",
        fPhoneLabel: "Tu teléfono", fPhonePh: "Ej. (203) 555-1234",
        sAddrLabel: "Dirección de la propiedad", sAddrPh: "Ej. 123 Main St, Bridgeport",
        sTypeLabel: "¿Qué tipo de propiedad es?", sUnitsLabel: "¿Cuántas unidades tiene? (opcional)", sUnitsPh: "Ej. 3",
        sDetailsLabel: "Detalles de la propiedad (opcional)", sDetailsPh: "Habitaciones, baños, si está rentada, lo que quieras contarme…",
        sWhenLabel: "¿Qué tan pronto necesitas vender?",
        whenAsap: "Lo antes posible", when13: "En 1 a 3 meses", when36: "En 3 a 6 meses", when612: "En 6 a 12 meses", whenLook: "Solo estoy explorando",
        sPathLabel: "¿Qué te gustaría?",
        pathEval: "Una evaluación de precio", pathEvalSmall: "Reviso tu propiedad y te escribo",
        pathVisit: "Que vengas a verla en persona", pathVisitSmall: "Visita a tu propiedad · 30 minutos",
        needName: "Escribe tu nombre.", needBuyPath: "Escoge si ya estás precalificado o si quieres saber para cuánto calificas.",
        needAddr: "Escribe la dirección de la propiedad.", needSellPath: "Escoge si quieres una evaluación o una visita.",
        needPhone: "Escribe tu teléfono con el código de área (10 dígitos).",
        evalTitle: "¡Listo! Ya tengo tu propiedad", evalSub: "Reviso la información y te escribo con la evaluación. Si quieres, mándame también tus respuestas por WhatsApp.",
        shareBtn: "Compartir este flyer", toastCopied: "Enlace del flyer copiado.",
        waGeneric: "Hola " + f + ", vi tu flyer y quiero más información.",
        mHello: "Hola " + f + ", vi tu flyer.", mName: " Soy {v}.",
        mBuy: " Quiero comprar.", mBudget: " Presupuesto: {v}.", mDown: " Para el enganche tengo: {v}.",
        mFirstYes: " Es la primera vez que compro.", mFirstNo: " Ya he comprado antes.",
        mOffice: " Ya estoy precalificado", mPreAmt: " por {v}", mType: ". Busco: {v}.",
        mOfficeEnd: cal ? " Voy a agendar una cita en la oficina." : " Me gustaría una cita en la oficina.",
        mCall: cal ? " Todavía no estoy precalificado; quiero saber para cuánto califico. Voy a agendar una llamada." : " Todavía no estoy precalificado; quiero saber para cuánto califico. Me gustaría una llamada.",
        mSell: " Quiero vender.", mAddr: " Propiedad: {v}.", mSType: " Tipo: {v}.", mUnits: " Unidades: {v}.", mDetails: " Detalles: {v}.",
        mWhen: " Necesito vender: {v}.", mEval: " Quiero una evaluación de precio.",
        mVisit: cal ? " Quiero que vengas a verla; voy a agendar la visita." : " Quiero que vengas a verla."
      },
      en: {
        ask: "Looking to buy or sell?", goBuy: "I want to buy", goSell: "I want to sell", tabBuy: "Buy", tabSell: "Sell",
        buyTitle: "Let's see how you can buy", sellTitle: "Tell me about your property",
        formSub: cal ? "Answer these questions and pick your appointment. It takes a minute." : "Answer these questions. It takes a minute.",
        formSubSell: "Answer these questions. It takes a minute.",
        fNameLabel: "Your name", fNamePh: "e.g. Maria Gonzalez",
        bBudgetLabel: "What's your budget to buy?", bBudgetPh: "e.g. 400,000",
        bDownLabel: "How much money do you have for the down payment?", bDownPh: "e.g. 20,000",
        bFirstLabel: "Is this your first time buying a property?", yes: "Yes", no: "No",
        bPathLabel: "Are you already prequalified?",
        pathOffice: "Yes, I'm prequalified", pathOfficeSmall: "Office appointment · 45 minutes",
        pathCall: "I want to see how much I qualify for", pathCallSmall: "Phone call with me · 20 minutes",
        bTypeLabel: "What type of investment are you looking for?", bPreAmtLabel: "How much are you prequalified for?", bPreAmtPh: "e.g. 450,000",
        pick: "Choose one",
        tSingle: "Single-family home", tMulti24: "Multifamily (2 to 4 units)", tMulti5: "Multifamily (5+ units)",
        tMixed: "Mixed use (storefront + apartments)", tCondo: "Condo", tUnsure: "Not sure yet", tOther: "Other",
        sendBook: cal ? "Pick my appointment" : "Continue", sendSell: "Continue",
        howItWorks: cal ? "Next you pick the day and time on my calendar." : "Next you send me your answers on WhatsApp.",
        fPhoneLabel: "Your phone", fPhonePh: "e.g. (203) 555-1234",
        sAddrLabel: "Property address", sAddrPh: "e.g. 123 Main St, Bridgeport",
        sTypeLabel: "What type of property is it?", sUnitsLabel: "How many units? (optional)", sUnitsPh: "e.g. 3",
        sDetailsLabel: "Property details (optional)", sDetailsPh: "Bedrooms, bathrooms, whether it's rented, anything you want to tell me…",
        sWhenLabel: "How soon do you need to sell?",
        whenAsap: "As soon as possible", when13: "In 1 to 3 months", when36: "In 3 to 6 months", when612: "In 6 to 12 months", whenLook: "Just exploring",
        sPathLabel: "What would you like?",
        pathEval: "A price evaluation", pathEvalSmall: "I review your property and get back to you",
        pathVisit: "For you to see it in person", pathVisitSmall: "Visit at your property · 30 minutes",
        needName: "Please write your name.", needBuyPath: "Choose whether you're prequalified or want to see how much you qualify for.",
        needAddr: "Please write the property address.", needSellPath: "Choose an evaluation or a visit.",
        needPhone: "Please write your phone number with area code (10 digits).",
        evalTitle: "Done! I have your property", evalSub: "I'll review the information and write to you with the evaluation. If you like, send me your answers on WhatsApp too.",
        shareBtn: "Share this flyer", toastCopied: "Flyer link copied.",
        waGeneric: "Hi " + f + ", I saw your flyer and I'd like more information.",
        mHello: "Hi " + f + ", I saw your flyer.", mName: " I'm {v}.",
        mBuy: " I want to buy.", mBudget: " Budget: {v}.", mDown: " For the down payment I have: {v}.",
        mFirstYes: " It's my first time buying.", mFirstNo: " I've bought before.",
        mOffice: " I'm prequalified", mPreAmt: " for {v}", mType: ". Looking for: {v}.",
        mOfficeEnd: cal ? " I'm booking an office appointment." : " I'd like an office appointment.",
        mCall: cal ? " I'm not prequalified yet; I want to see how much I qualify for. I'm booking a call." : " I'm not prequalified yet; I want to see how much I qualify for. I'd like a call.",
        mSell: " I want to sell.", mAddr: " Property: {v}.", mSType: " Type: {v}.", mUnits: " Units: {v}.", mDetails: " Details: {v}.",
        mWhen: " I need to sell: {v}.", mEval: " I'd like a price evaluation.",
        mVisit: cal ? " I'd like you to see it; I'm booking the visit." : " I'd like you to see it."
      }
    };
    var cw = commonWords(c), bw = bookWords(c);
    var T = { es: merge(merge(cw.es, bw.es), W.es), en: merge(merge(cw.en, bw.en), W.en) };
    var x = textFn(T, c), P = function (k) { return ph(T, c, k); };
    var og = {
      title: c.agent.name + ", " + c.agent.title + " — " + (c.lang === "both" ? "¿Comprar o vender en Connecticut? | Buy or sell in CT" : "Buy or sell in Connecticut"),
      desc: "Las Americas Real Estate · Se habla español · " + c.agent.phone + "." + (c.lang === "both" ? " Agenda tu consulta o la visita a tu propiedad." : " Book a consultation or a visit to your property.")
    };
    var extraCss = '@media (min-width:700px) and (max-height:760px){ .hero-photo{width:min(300px,29vh)} .ask{margin-top:10px;font-size:24px} .choose-row{margin-top:10px} }\n';
    function opt(k, attr) { return '<option' + (attr ? " " + attr : "") + ' data-i18n="' + k + '">' + esc(T[c.defLang][k]) + '</option>'; }
    var typeOpts = ["tSingle", "tMulti24", "tMulti5", "tMixed", "tCondo"];
    var html = head(c, og, css, extraCss) + chrome(c) + '\n<main>\n' + heroTop(c, x) +
      '        ' + x("ask", "p", 'class="ask"') + '\n        <div class="cta-row choose-row">\n' +
      '          <a class="btn btn-lime" href="#comprar" data-go="buy">\n            ' + IC.house + '\n            ' + x("goBuy") + '\n          </a>\n' +
      '          <a class="btn btn-call" href="#vender" data-go="sell">\n            ' + IC.tag + '\n            ' + x("goSell") + '\n          </a>\n        </div>\n      </div>\n    </div>\n  </section>\n\n' +
      '  <section id="elige">\n    <div class="wrap">\n      <div class="tabs" role="tablist" aria-label="Comprar o vender">\n' +
      '        <button type="button" role="tab" id="tabBuy" aria-controls="panelBuy" aria-selected="true" data-tab="buy" data-i18n="tabBuy">' + esc(T[c.defLang].tabBuy) + '</button>\n' +
      '        <button type="button" role="tab" id="tabSell" aria-controls="panelSell" aria-selected="false" data-tab="sell" data-i18n="tabSell">' + esc(T[c.defLang].tabSell) + '</button>\n      </div>\n\n' +
      /* BUY */
      '      <div class="panel" id="panelBuy" role="tabpanel" aria-labelledby="tabBuy">\n        <form class="contact glass" id="buyForm" novalidate>\n' +
      '          ' + x("buyTitle", "h2") + '\n          ' + x("formSub", "p", 'class="sub"') + '\n' +
      '          <div class="field">\n            ' + x("fNameLabel", "label", 'for="bName"') + '\n            <input id="bName" type="text" autocomplete="name" maxlength="80" ' + P("fNamePh") + '>\n          </div>\n' +
      '          <div class="field">\n            ' + x("fPhoneLabel", "label", 'for="bPhone"') + '\n            <input id="bPhone" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" ' + P("fPhonePh") + '>\n          </div>\n' +
      '          <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">\n' +
      '          <div class="field">\n            ' + x("bBudgetLabel", "label", 'for="bBudget"') + '\n            <div class="money"><input id="bBudget" type="text" inputmode="numeric" autocomplete="off" ' + P("bBudgetPh") + '></div>\n          </div>\n' +
      '          <div class="field">\n            ' + x("bDownLabel", "label", 'for="bDown"') + '\n            <div class="money"><input id="bDown" type="text" inputmode="numeric" autocomplete="off" ' + P("bDownPh") + '></div>\n          </div>\n' +
      '          <div class="field">\n            ' + x("bFirstLabel", "span", 'class="lbl-q" id="bFirstQ"') + '\n            <div class="choice-group two" role="radiogroup" aria-labelledby="bFirstQ">\n' +
      '              <label class="choice"><input type="radio" name="bFirst" value="yes"><span class="dot"></span>' + x("yes") + '</label>\n' +
      '              <label class="choice"><input type="radio" name="bFirst" value="no"><span class="dot"></span>' + x("no") + '</label>\n            </div>\n          </div>\n' +
      '          <div class="field">\n            ' + x("bPathLabel", "span", 'class="lbl-q" id="bPathQ"') + '\n            <div class="choice-group" role="radiogroup" aria-labelledby="bPathQ">\n' +
      '              <label class="choice"><input type="radio" name="bPath" value="office"><span class="dot"></span>\n                <span>' + x("pathOffice") + x("pathOfficeSmall", "small") + '</span></label>\n' +
      '              <label class="choice"><input type="radio" name="bPath" value="call"><span class="dot"></span>\n                <span>' + x("pathCall") + x("pathCallSmall", "small") + '</span></label>\n            </div>\n          </div>\n' +
      '          <div class="reveal" id="bPreBox" hidden>\n            <div class="field">\n              ' + x("bTypeLabel", "label", 'for="bType"') + '\n              <select id="bType">\n                ' + opt("pick", 'value=""') + '\n' +
      typeOpts.concat(["tUnsure"]).map(function (k) { return '                ' + opt(k); }).join("\n") + '\n              </select>\n            </div>\n' +
      '            <div class="field">\n              ' + x("bPreAmtLabel", "label", 'for="bPreAmt"') + '\n              <div class="money"><input id="bPreAmt" type="text" inputmode="numeric" autocomplete="off" ' + P("bPreAmtPh") + '></div>\n            </div>\n          </div>\n' +
      '          <p class="need" id="bNeed" role="alert"></p>\n          <button type="submit" class="btn btn-lime form-btn">' + IC.cal + x("sendBook") + '</button>\n          ' + x("howItWorks", "p", 'class="reply-note"') + '\n        </form>\n      </div>\n\n' +
      /* SELL */
      '      <div class="panel" id="panelSell" role="tabpanel" aria-labelledby="tabSell" hidden>\n        <form class="contact glass" id="sellForm" novalidate>\n' +
      '          ' + x("sellTitle", "h2") + '\n          ' + x("formSubSell", "p", 'class="sub"') + '\n' +
      '          <div class="field">\n            ' + x("fNameLabel", "label", 'for="sName"') + '\n            <input id="sName" type="text" autocomplete="name" maxlength="80" ' + P("fNamePh") + '>\n          </div>\n' +
      '          <div class="field">\n            ' + x("fPhoneLabel", "label", 'for="sPhone"') + '\n            <input id="sPhone" type="tel" autocomplete="tel" inputmode="tel" maxlength="30" ' + P("fPhonePh") + '>\n          </div>\n' +
      '          <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">\n' +
      '          <div class="field">\n            ' + x("sAddrLabel", "label", 'for="sAddr"') + '\n            <input id="sAddr" type="text" autocomplete="street-address" ' + P("sAddrPh") + '>\n          </div>\n' +
      '          <div class="field">\n            ' + x("sTypeLabel", "label", 'for="sType"') + '\n            <select id="sType">\n              ' + opt("pick", 'value=""') + '\n' +
      typeOpts.concat(["tOther"]).map(function (k) { return '              ' + opt(k); }).join("\n") + '\n            </select>\n          </div>\n' +
      '          <div class="field">\n            ' + x("sUnitsLabel", "label", 'for="sUnits"') + '\n            <input id="sUnits" type="number" inputmode="numeric" min="1" max="500" ' + P("sUnitsPh") + '>\n          </div>\n' +
      '          <div class="field">\n            ' + x("sDetailsLabel", "label", 'for="sDetails"') + '\n            <textarea id="sDetails" ' + P("sDetailsPh") + '></textarea>\n          </div>\n' +
      '          <div class="field">\n            ' + x("sWhenLabel", "label", 'for="sWhen"') + '\n            <select id="sWhen">\n              ' + opt("pick", 'value=""') + '\n' +
      ["whenAsap", "when13", "when36", "when612", "whenLook"].map(function (k) { return '              ' + opt(k); }).join("\n") + '\n            </select>\n          </div>\n' +
      '          <div class="field">\n            ' + x("sPathLabel", "span", 'class="lbl-q" id="sPathQ"') + '\n            <div class="choice-group" role="radiogroup" aria-labelledby="sPathQ">\n' +
      '              <label class="choice"><input type="radio" name="sPath" value="eval"><span class="dot"></span>\n                <span>' + x("pathEval") + x("pathEvalSmall", "small") + '</span></label>\n' +
      '              <label class="choice"><input type="radio" name="sPath" value="visit"><span class="dot"></span>\n                <span>' + x("pathVisit") + x("pathVisitSmall", "small") + '</span></label>\n            </div>\n          </div>\n' +
      '          <p class="need" id="sNeed" role="alert"></p>\n          <button type="submit" class="btn btn-lime form-btn">' + IC.cal + x("sendSell") + '</button>\n          ' + x("replyNote", "p", 'class="reply-note"') + '\n        </form>\n      </div>\n\n' +
      bookPanel(x, T, c) + '    </div>\n  </section>\n</main>\n' + footer(c, x, "shareBtn");

    var specific = [
      '  var tab = "buy";',
      '  function HEADS(s, d){ return ({ office:[d.bookOfficeTitle, d.bookOfficeSub], call:[d.bookCallTitle, d.bookCallSub], visit:[d.bookVisitTitle, d.bookVisitSub] })[s.kind] || ["", ""]; }',
      '  function HIDE_FORMS(){ $("panelBuy").hidden = true; $("panelSell").hidden = true; }',
      '  function setTab(next, scroll){',
      '    tab = next === "sell" ? "sell" : "buy"; step = null; $("book").hidden = true;',
      '    $("tabBuy").setAttribute("aria-selected", tab === "buy" ? "true" : "false"); $("tabSell").setAttribute("aria-selected", tab === "sell" ? "true" : "false");',
      '    $("panelBuy").hidden = tab !== "buy"; $("panelSell").hidden = tab !== "sell";',
      '    if (scroll) $("elige").scrollIntoView({ behavior: "smooth", block: "start" });',
      '  }',
      '  document.querySelectorAll("[data-tab]").forEach(function(b){ b.addEventListener("click", function(){ setTab(b.getAttribute("data-tab"), false); }); });',
      '  document.querySelectorAll("[data-go]").forEach(function(a){ a.addEventListener("click", function(e){ e.preventDefault(); setTab(a.getAttribute("data-go"), true); }); });',
      '  $("bookBack").addEventListener("click", function(){ setTab(tab, true); });',
      '  var fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });',
      '  function moneyOf(id){ var raw = $(id).value.replace(/[^0-9.]/g, ""); var n = parseFloat(raw); return isNaN(n) ? "" : "$" + fmt.format(Math.round(n)); }',
      '  ["bBudget", "bDown", "bPreAmt"].forEach(function(id){ $(id).addEventListener("blur", function(){ var m = moneyOf(id); this.value = m ? m.slice(1) : ""; }); });',
      '  document.querySelectorAll(\'input[name="bPath"]\').forEach(function(r){ r.addEventListener("change", function(){ $("bPreBox").hidden = radio("bPath") !== "office"; $("bNeed").textContent = ""; }); });',
      '  document.querySelectorAll(\'input[name="sPath"]\').forEach(function(r){ r.addEventListener("change", function(){ $("sNeed").textContent = ""; }); });',
      '  /* start loading the times as soon as they pick an appointment type */',
      '  document.querySelectorAll(\'input[name="bPath"], input[name="sPath"]\').forEach(function(r){ r.addEventListener("change", function(){ if (CAL && r.value !== "eval") loadSlots(r.value).catch(function(){}); }); });',
      '  $("buyForm").addEventListener("submit", function(e){',
      '    e.preventDefault();',
      '    var d = T[lang], name = $("bName").value.trim(), phone = $("bPhone").value.trim(), path = radio("bPath");',
      '    if (!name) { $("bNeed").textContent = d.needName; $("bName").focus(); return; }',
      '    var n = digits(phone).length; if (n < 10 || n > 15) { $("bNeed").textContent = d.needPhone; $("bPhone").focus(); return; }',
      '    if (!path) { $("bNeed").textContent = d.needBuyPath; return; }',
      '    $("bNeed").textContent = "";',
      '    var text = d.mHello + put(d.mName, name) + d.mBuy;',
      '    var budget = moneyOf("bBudget"), down = moneyOf("bDown"), first = radio("bFirst");',
      '    if (budget) text += put(d.mBudget, budget); if (down) text += put(d.mDown, down);',
      '    if (first === "yes") text += d.mFirstYes; if (first === "no") text += d.mFirstNo;',
      '    var answers = { kind: "buy", budget: budget, down: down, firstTime: first };',
      '    if (path === "office") { var amt = moneyOf("bPreAmt"), type = picked("bType"); text += d.mOffice + (amt ? put(d.mPreAmt, amt) : "") + (type ? put(d.mType, type) : ".") + d.mOfficeEnd; answers.prequal = amt; answers.investment = type; }',
      '    else { text += d.mCall; }',
      '    var s = { kind: path, name: name, phone: phone, answers: answers, waText: text, leadId: newId(), hp: hpValue(this) };',
      '    var lead = { action: "lead", stage: "started", type: path, leadId: s.leadId, name: name, phone: phone, lang: lang, website: s.hp };',
      '    Object.keys(answers).forEach(function(k){ lead[k] = answers[k]; }); sendLead(lead);',
      '    openStep(s);',
      '  });',
      '  $("sellForm").addEventListener("submit", function(e){',
      '    e.preventDefault();',
      '    var d = T[lang], name = $("sName").value.trim(), phone = $("sPhone").value.trim(), addr = $("sAddr").value.trim(), path = radio("sPath");',
      '    if (!name) { $("sNeed").textContent = d.needName; $("sName").focus(); return; }',
      '    var n = digits(phone).length; if (n < 10 || n > 15) { $("sNeed").textContent = d.needPhone; $("sPhone").focus(); return; }',
      '    if (!addr) { $("sNeed").textContent = d.needAddr; $("sAddr").focus(); return; }',
      '    if (!path) { $("sNeed").textContent = d.needSellPath; return; }',
      '    $("sNeed").textContent = "";',
      '    var text = d.mHello + put(d.mName, name) + d.mSell + put(d.mAddr, addr);',
      '    var type = picked("sType"), units = $("sUnits").value.trim(), det = $("sDetails").value.trim(), when = picked("sWhen");',
      '    if (type) text += put(d.mSType, type); if (units) text += put(d.mUnits, units); if (det) text += put(d.mDetails, det); if (when) text += put(d.mWhen, when);',
      '    text += path === "visit" ? d.mVisit : d.mEval;',
      '    var answers = { kind: "sell", address: addr, propertyType: type, units: units, details: det, timeline: when };',
      '    var s = { kind: path, name: name, phone: phone, answers: answers, waText: text, leadId: newId(), hp: hpValue(this) };',
      '    var lead = { action: "lead", stage: path === "eval" ? "eval" : "started", type: path, leadId: s.leadId, name: name, phone: phone, lang: lang, website: s.hp };',
      '    Object.keys(answers).forEach(function(k){ lead[k] = answers[k]; }); sendLead(lead);',
      '    if (path === "eval") { step = s; s.view = "eval"; render(); $("book").scrollIntoView({ behavior: "smooth", block: "start" }); }',
      '    else { openStep(s); }',
      '  });',
      '  stickyWatch(document.querySelector(".choose-row"));',
      '  /* A link ending in #vender or #sell opens on the Sell side */',
      '  var h = (location.hash || "").toLowerCase();',
      '  if (h === "#vender" || h === "#sell") setTab("sell", false);'
    ].join("\n");
    return html + wrapScript(T, [commonScript(c), bookingScript(c), specific, startLang(c)]);
  }

  /* ======================================================================
     2) ONE PROPERTY — copy of the Seaview master
     ====================================================================== */
  function factsProperty(p) {
    var out = [];
    if (p.lot) { var ac = (p.lot / 43560); out.push({ es: "Lote de " + num(p.lot) + " pies² (" + ac.toFixed(2) + " acres)", en: num(p.lot) + " sq ft lot (" + ac.toFixed(2) + " acre)" }); }
    if (p.bldg) out.push({ es: "Edificio ≈ " + num(p.bldg) + " pies²", en: "Building ≈ " + num(p.bldg) + " sq ft" });
    if (p.units) out.push({ es: p.units + (p.units == 1 ? " unidad" : " unidades"), en: p.units + (p.units == 1 ? " unit" : " units") });
    if (p.beds) out.push({ es: p.beds + " habitaciones", en: p.beds + " bedrooms" });
    if (p.baths) out.push({ es: p.baths + " baños", en: p.baths + " baths" });
    if (p.year) out.push({ es: "Construida en " + p.year, en: "Built in " + p.year });
    if (p.zoning) out.push({ es: "Zona " + p.zoning, en: "Zoning " + p.zoning });
    (p.extra || []).forEach(function (e) { if (e.en || e.es) out.push({ es: e.es || e.en, en: e.en || e.es }); });
    return out;
  }

  function buildProperty(c, css) {
    var p = c.property, f = c.agent.first, price = money(p.price);
    var facts = factsProperty(p);
    var upd = c.today || new Date();   /* state rule: a page with property facts shows when they were last updated */
    var W = { es: {}, en: {} };
    W.es = {
      factsUpdated: "Información de la propiedad actualizada: " + upd.getDate() + " de " + MONTHS_ES[upd.getMonth()] + " de " + upd.getFullYear(),
      featuredTitle: "Propiedad destacada", featName: p.nameEs, featBody: p.bodyEs, featCta: "Preguntar por esta propiedad",
      estTitle: "Estima tu pago mensual",
      estSub: "Para esta propiedad de " + price + " — a " + p.years + " años, con los impuestos incluidos en el total. Ajusta el enganche y la tasa para ver tu pago.",
      estMonthlyLabel: "Pago mensual estimado", estPerMonth: "por mes", estDownLabel: "Enganche (down payment)", estRateLabel: "Tasa de interés (interest rate)", estLoanLabel: "Préstamo",
      estBreak: "Capital e intereses {pi} + impuestos {tax}/mes",
      estNote: "Estimado solamente: tasa del {rate}%, " + p.years + " años, impuestos de " + money(p.taxes) + " al año incluidos. No incluye seguro; la tasa final depende del comprador y el banco.",
      contactTitle: "Hablemos", contactSub: "Completa esto y se abre WhatsApp con tu mensaje listo para enviarme.",
      fNameLabel: "Tu nombre", fNamePh: "Ej. María González", fInterestLabel: "Estoy interesado en", optBuy: "Comprar", optInvest: "Invertir", optSell: "Vender",
      fMsgLabel: "Tu mensaje", fMsgPh: "Cuéntame qué estás buscando…", formBtn: "Enviar por WhatsApp",
      shareBtn: "Compartir este flyer", toastCopied: "Enlace del flyer copiado.",
      waGeneric: "Hola " + f + ", vi tu flyer y quiero más información.",
      waProperty: "Hola " + f + ", quiero información sobre la propiedad en " + p.address + " (" + price + ").",
      msgHello: "Hola " + f + ", vi tu flyer.", msgName: " Soy {name}.", msgInterest: " Estoy interesado en: {opt}."
    };
    W.en = {
      factsUpdated: "Property information last updated: " + MONTHS_EN[upd.getMonth()] + " " + upd.getDate() + ", " + upd.getFullYear(),
      featuredTitle: "Featured listing", featName: p.nameEn, featBody: p.bodyEn, featCta: "Ask about this property",
      estTitle: "Estimate your monthly payment",
      estSub: "For this " + price + " property — " + p.years + " years, with taxes included in the total. Adjust the down payment and the rate to see your payment.",
      estMonthlyLabel: "Estimated monthly payment", estPerMonth: "per month", estDownLabel: "Down payment", estRateLabel: "Interest rate", estLoanLabel: "Loan amount",
      estBreak: "Principal & interest {pi} + taxes {tax}/mo",
      estNote: "Estimate only: {rate}% rate, " + p.years + " years, property taxes of " + money(p.taxes) + "/year included. Insurance not included; the final rate depends on the buyer and the lender.",
      contactTitle: "Let's talk", contactSub: "Fill this in and WhatsApp opens with your message ready to send me.",
      fNameLabel: "Your name", fNamePh: "e.g. Maria Gonzalez", fInterestLabel: "I'm interested in", optBuy: "Buying", optInvest: "Investing", optSell: "Selling",
      fMsgLabel: "Your message", fMsgPh: "Tell me what you're looking for…", formBtn: "Send via WhatsApp",
      shareBtn: "Share this flyer", toastCopied: "Flyer link copied.",
      waGeneric: "Hi " + f + ", I saw your flyer and I'd like more information.",
      waProperty: "Hi " + f + ", I'd like information about the property at " + p.address + " (" + price + ").",
      msgHello: "Hi " + f + ", I saw your flyer.", msgName: " I'm {name}.", msgInterest: " I'm interested in: {opt}."
    };
    facts.forEach(function (fa, i) { W.es["fact" + i] = fa.es; W.en["fact" + i] = fa.en; });
    var cw = commonWords(c);
    var T = { es: merge(cw.es, W.es), en: merge(cw.en, W.en) };
    var x = textFn(T, c), P = function (k) { return ph(T, c, k); };
    var og = {
      title: (c.lang === "both" ? p.nameEn : p.nameEn) + " — " + p.address + " | " + price,
      desc: (p.ogLine ? p.ogLine + " " : "") + c.agent.name + ", Las Americas Real Estate — " + c.agent.phone + "."
    };
    var html = head(c, og, css, "") + chrome(c) + '\n<main>\n' + heroTop(c, x) + heroCallWa(c, x) + '\n' +
      '  <section>\n    <div class="wrap">\n      ' + x("featuredTitle", "h2") + '\n      <article class="featured glass">\n        <div class="feat-photo">\n' +
      '          <img src="assets/property.jpg" alt="' + esc("Foto de la propiedad en " + p.address + " / Photo of the property at " + p.address) + '" width="1280" height="760">\n' +
      '          <div class="price">' + esc(price) + '</div>\n        </div>\n        <div class="feat-body">\n          ' + x("featName", "h3") + '\n' +
      '          <div class="addr">\n            ' + IC.pin + '\n            <span>' + esc(p.address) + '</span>\n          </div>\n          <div class="facts">\n' +
      facts.map(function (fa, i) { return '            ' + x("fact" + i, "span", 'class="fact"'); }).join("\n") + '\n          </div>\n' +
      '          ' + x("factsUpdated", "p", 'class="note"') + '\n' +
      '          ' + x("featBody", "p", 'class="feat-text"') + '\n' +
      '          <a class="btn btn-lime feat-cta" data-wa="property" target="_blank" rel="noopener" href="https://wa.me/' + esc(c.agent.wa) + '">\n            ' + IC.wa + '\n            ' + x("featCta") + '\n          </a>\n        </div>\n      </article>\n    </div>\n  </section>\n\n' +
      '  <section>\n    <div class="wrap">\n      <div class="estimator glass">\n        ' + x("estTitle", "h2") + '\n        ' + x("estSub", "p", 'class="sub"') + '\n' +
      '        <div class="est-out" aria-live="polite">\n          ' + x("estMonthlyLabel", "div", 'class="lbl"') + '\n          <div class="num" id="estMonthly"></div>\n          ' + x("estPerMonth", "div", 'class="per"') + '\n        </div>\n' +
      '        <div class="ctrl">\n          <div class="ctrl-head">\n            ' + x("estDownLabel", "label", 'for="downNum"') + '\n            <span class="num-wrap"><input id="downNum" type="number" inputmode="numeric" min="0" max="80" step="1" value="' + esc(p.down) + '"> %</span>\n          </div>\n' +
      '          <input id="downRange" type="range" min="0" max="80" step="1" value="' + esc(p.down) + '" aria-label="Down payment %">\n        </div>\n' +
      '        <div class="ctrl">\n          <div class="ctrl-head">\n            ' + x("estRateLabel", "label", 'for="rateNum"') + '\n            <span class="num-wrap"><input id="rateNum" type="number" inputmode="decimal" min="4" max="14" step="0.25" value="' + esc(p.rate) + '"> %</span>\n          </div>\n' +
      '          <input id="rateRange" type="range" min="4" max="14" step="0.25" value="' + esc(p.rate) + '" aria-label="Interest rate %">\n        </div>\n' +
      '        <div class="stats">\n          <div class="stat">' + x("estDownLabel") + '<strong id="estDown"></strong></div>\n          <div class="stat">' + x("estLoanLabel") + '<strong id="estLoan"></strong></div>\n        </div>\n' +
      '        <p class="breakdown" id="estBreak"></p>\n        <p class="note" id="estNote"></p>\n      </div>\n    </div>\n  </section>\n\n' +
      '  <section>\n    <div class="wrap">\n      <form class="contact glass" id="contactForm" novalidate>\n        ' + x("contactTitle", "h2") + '\n        ' + x("contactSub", "p", 'class="sub"') + '\n' +
      '        <div class="field">\n          ' + x("fNameLabel", "label", 'for="fName"') + '\n          <input id="fName" type="text" autocomplete="name" ' + P("fNamePh") + '>\n        </div>\n' +
      '        <div class="field">\n          ' + x("fInterestLabel", "label", 'for="fInterest"') + '\n          <select id="fInterest">\n' +
      '            <option value="buy" data-i18n="optBuy" selected>' + esc(T[c.defLang].optBuy) + '</option>\n            <option value="invest" data-i18n="optInvest">' + esc(T[c.defLang].optInvest) + '</option>\n            <option value="sell" data-i18n="optSell">' + esc(T[c.defLang].optSell) + '</option>\n          </select>\n        </div>\n' +
      '        <div class="field">\n          ' + x("fMsgLabel", "label", 'for="fMsg"') + '\n          <textarea id="fMsg" ' + P("fMsgPh") + '></textarea>\n        </div>\n' +
      '        <button type="submit" class="btn btn-wa form-btn">\n          ' + IC.wa + '\n          ' + x("formBtn") + '\n        </button>\n        ' + x("replyNote", "p", 'class="reply-note"') + '\n      </form>\n    </div>\n  </section>\n</main>\n' +
      footer(c, x, "shareBtn");

    var specific = [
      '  var PRICE = ' + Number(p.price) + ', MONTHS = ' + (Number(p.years) * 12) + ', TAX_MONTH = ' + Number(p.taxes) + ' / 12;',
      '  var fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });',
      '  function money(n){ return "$" + fmt.format(Math.round(n)); }',
      '  function clamp(v, lo, hi){ return Math.min(hi, Math.max(lo, v)); }',
      '  var downR = $("downRange"), downN = $("downNum"), rateR = $("rateRange"), rateN = $("rateNum");',
      '  function calc(){',
      '    var pct = parseFloat(downR.value), rate = parseFloat(rateR.value);',
      '    var down = PRICE * pct / 100, loan = PRICE - down, mr = rate / 100 / 12, pi;',
      '    if (loan <= 0) pi = 0; else if (mr === 0) pi = loan / MONTHS; else pi = loan * mr / (1 - Math.pow(1 + mr, -MONTHS));',
      '    /* whole dollars first, so the two parts shown always add up to the total shown */',
      '    pi = Math.round(pi); var total = pi + Math.round(TAX_MONTH), d = T[lang];',
      '    $("estMonthly").textContent = money(total); $("estDown").textContent = money(down); $("estLoan").textContent = money(loan);',
      '    $("estBreak").textContent = d.estBreak.replace("{pi}", money(pi)).replace("{tax}", money(TAX_MONTH));',
      '    $("estNote").textContent = d.estNote.replace("{rate}", String(rate));',
      '    downR.setAttribute("aria-label", d.estDownLabel + " %"); rateR.setAttribute("aria-label", d.estRateLabel + " %");',
      '  }',
      '  onLang.push(calc);',
      '  downR.addEventListener("input", function(){ downN.value = downR.value; calc(); });',
      '  rateR.addEventListener("input", function(){ rateN.value = rateR.value; calc(); });',
      '  downN.addEventListener("input", function(){ var v = parseFloat(downN.value); if (!isNaN(v)) { downR.value = clamp(Math.round(v), 0, 80); calc(); } });',
      '  rateN.addEventListener("input", function(){ var v = parseFloat(rateN.value); if (!isNaN(v)) { rateR.value = clamp(Math.round(v * 4) / 4, 4, 14); calc(); } });',
      '  downN.addEventListener("change", function(){ var v = parseFloat(downN.value); if (isNaN(v)) v = parseFloat(downR.value); v = clamp(Math.round(v), 0, 80); downN.value = v; downR.value = v; calc(); });',
      '  rateN.addEventListener("change", function(){ var v = parseFloat(rateN.value); if (isNaN(v)) v = parseFloat(rateR.value); v = clamp(Math.round(v * 4) / 4, 4, 14); rateN.value = v; rateR.value = v; calc(); });',
      '  $("contactForm").addEventListener("submit", function(e){',
      '    e.preventDefault(); var d = T[lang];',
      '    var name = $("fName").value.trim(), sel = $("fInterest"), opt = sel.options[sel.selectedIndex].text, msg = $("fMsg").value.trim();',
      '    var text = d.msgHello; if (name) text += d.msgName.replace("{name}", name); text += d.msgInterest.replace("{opt}", opt); if (msg) text += " " + msg;',
      '    window.open(waLink(text), "_blank");',
      '  });',
      '  stickyWatch(document.querySelector(".cta-row"));'
    ].join("\n");
    return html + wrapScript(T, [commonScript(c), specific, startLang(c)]);
  }

  /* ======================================================================
     3) HOME VALUE — copy of the 90 Lorraine master, with his 2026-12-10 note
     ====================================================================== */
  function factsValue(v) {
    var out = [];
    if (v.homeTypeEn || v.homeTypeEs) out.push({ es: v.homeTypeEs || v.homeTypeEn, en: v.homeTypeEn || v.homeTypeEs });
    if (v.beds || v.baths) out.push({ es: [v.beds ? v.beds + " habitaciones" : "", v.baths ? v.baths + " baños" : ""].filter(Boolean).join(" · "), en: [v.beds ? v.beds + " bedrooms" : "", v.baths ? v.baths + " baths" : ""].filter(Boolean).join(" · ") });
    if (v.units) out.push({ es: v.units + (v.units == 1 ? " unidad" : " unidades"), en: v.units + (v.units == 1 ? " unit" : " units") });
    if (v.living) out.push({ es: num(v.living) + " pies² habitables", en: num(v.living) + " sq ft living area" });
    if (v.bsmt) out.push({ es: "+ " + num(v.bsmt) + " pies² de sótano terminado", en: "+ " + num(v.bsmt) + " sq ft finished basement" });
    if (v.lotAcres) out.push({ es: "Lote de " + v.lotAcres + " acres", en: v.lotAcres + "-acre lot" });
    if (v.year) out.push({ es: "Construida en " + v.year, en: "Built in " + v.year });
    return out;
  }

  function buildValue(c, css) {
    var v = c.value, f = c.agent.first, cal = c.agent.calendar;
    var now = c.today || new Date();
    var dEs = now.getDate() + " de " + MONTHS_ES[now.getMonth()] + " de " + now.getFullYear(), dEn = MONTHS_EN[now.getMonth()] + " " + now.getDate() + ", " + now.getFullYear();
    var mEs = MONTHS_ES[now.getMonth()] + " de " + now.getFullYear(), mEn = MONTHS_EN[now.getMonth()] + " " + now.getFullYear();
    var range = money(v.low) + "–" + money(v.high);
    var consultCall = v.consult !== "office";
    var facts = factsValue(v);
    var W = {
      es: {
        valueTitle: "El valor estimado de tu casa", prepared: "Preparado para " + v.ownerFirst, rangeLabel: "Rango de valor estimado",
        condHead: "Importante:", condBody: "este estimado no toma en cuenta la condición de la casa. Pide una inspección en persona. No es una tasación (appraisal).",
        valueCta: "Pide tu evaluación detallada en persona",
        source: "Datos de la casa: registro del tasador " + (v.townKind === "town" ? "del Pueblo de " : "de la Ciudad de ") + v.town + ", revisado el " + dEs + ". Estimado de valor: " + c.agent.name + ", " + mEs + ".",
        nextTitle: "Tu próximo paso",
        eWhenLabel: "¿Qué tan pronto piensas vender? (opcional)", pick: "Escoge una",
        whenAsap: "Lo antes posible", when13: "En 1 a 3 meses", when36: "En 3 a 6 meses", when612: "En 6 a 12 meses", whenLook: "Solo estoy explorando",
        eDetailsLabel: "¿Algo que deba saber de la casa? (opcional)", eDetailsPh: "Arreglos que le hiciste, si está rentada, lo que quieras contarme…",
        nextQ: "¿Qué te gustaría?",
        pathVisit: "Escoger el día de la visita", pathVisitSmall: "Evaluación detallada en tu casa · 30 minutos",
        pathConsult: "¿Cuál es mi mejor próximo paso?", pathConsultSmall: "Cuéntame tu meta y te doy una estrategia · " + (consultCall ? "Llamada, 20 minutos" : "En la oficina, 45 minutos"),
        needPath: "Escoge la visita o la consulta.",
        sendNext: "Continuar", replyNote: "Te respondo personalmente. — " + f,
        bookCallTitle: "Escoge la hora de tu llamada", bookCallSub: "20 minutos por teléfono. Me cuentas tu meta y te doy una estrategia.",
        bookOfficeSub: "45 minutos en persona · 2190 Madison Ave, Bridgeport, CT. Me cuentas tu meta y te doy una estrategia.",
        bookVisitSub: "30 minutos en tu casa · " + v.address + ".",
        shareBtn: "Compartir esta página", toastCopied: "Enlace copiado.",
        waGeneric: "Hola " + f + ", vi el estimado de valor de " + v.street + " y tengo unas preguntas.",
        mHello: "Hola " + f + ", vi el estimado de valor de " + v.street + ".", mName: " Soy {v}.",
        mWhen: " Pienso vender: {v}.", mDetails: " Detalles: {v}.",
        mVisit: cal ? " Quiero la evaluación detallada en persona; voy a agendar la visita." : " Quiero la evaluación detallada en persona.",
        mConsult: cal ? " Quiero saber cuál es mi mejor próximo paso; voy a agendar la consulta." : " Quiero saber cuál es mi mejor próximo paso; me gustaría una consulta.",
        calType: v.homeTypeEs || v.homeTypeEn,
        calNote: "Desde la página de valor de " + v.street + " (estimado " + range + ").",
        calConsult: " Consulta: quiere su mejor próximo paso — comparte su meta, le das una estrategia."
      },
      en: {
        valueTitle: "Your home's estimated value", prepared: "Prepared for " + v.ownerFirst, rangeLabel: "Estimated value range",
        condHead: "Important:", condBody: "this estimate does not consider the condition of the house. Request an in-person inspection. It is not an appraisal.",
        valueCta: "Ask for your detailed in-person evaluation",
        source: "Home details: " + (v.townKind === "town" ? "Town of " : "City of ") + v.town + " assessor's record, checked " + dEn + ". Value estimate: " + c.agent.name + ", " + mEn + ".",
        nextTitle: "Your next step",
        eWhenLabel: "How soon are you thinking of selling? (optional)", pick: "Choose one",
        whenAsap: "As soon as possible", when13: "In 1 to 3 months", when36: "In 3 to 6 months", when612: "In 6 to 12 months", whenLook: "Just exploring",
        eDetailsLabel: "Anything I should know about the house? (optional)", eDetailsPh: "Updates you've made, whether it's rented, anything you want to tell me…",
        nextQ: "What would you like?",
        pathVisit: "Pick the day of the visit", pathVisitSmall: "Detailed evaluation at your home · 30 minutes",
        pathConsult: "What's my best next move?", pathConsultSmall: "Tell me your goal, I'll give you a strategy · " + (consultCall ? "Phone call, 20 minutes" : "At the office, 45 minutes"),
        needPath: "Choose the visit or the consultation.",
        sendNext: "Continue", replyNote: "I reply personally. — " + f,
        bookCallTitle: "Pick a time for your call", bookCallSub: "20 minutes by phone. Tell me your goal and I'll give you a strategy.",
        bookOfficeSub: "45 minutes in person · 2190 Madison Ave, Bridgeport, CT. Tell me your goal and I'll give you a strategy.",
        bookVisitSub: "30 minutes at your home · " + v.address + ".",
        shareBtn: "Share this page", toastCopied: "Link copied.",
        waGeneric: "Hi " + f + ", I saw the value estimate for " + v.street + " and I have some questions.",
        mHello: "Hi " + f + ", I saw the value estimate for " + v.street + ".", mName: " I'm {v}.",
        mWhen: " I'm thinking of selling: {v}.", mDetails: " Details: {v}.",
        mVisit: cal ? " I'd like the detailed in-person evaluation; I'm booking the visit." : " I'd like the detailed in-person evaluation.",
        mConsult: cal ? " I'd like to know my best next move; I'm booking the consultation." : " I'd like to know my best next move; I'd like a consultation.",
        calType: v.homeTypeEn || v.homeTypeEs,
        calNote: "From the " + v.street + " value page (estimate " + range + ").",
        calConsult: " Consultation: wants their best next move — shares their goal, you give a strategy."
      }
    };
    facts.forEach(function (fa, i) { W.es["fact" + i] = fa.es; W.en["fact" + i] = fa.en; });
    var cw = commonWords(c), bw = bookWords(c);
    var T = { es: merge(merge(cw.es, bw.es), W.es), en: merge(merge(cw.en, bw.en), W.en) };
    var x = textFn(T, c), P = function (k) { return ph(T, c, k); };
    var og = { title: (c.lang === "both" ? "Valor estimado de tu casa — " + v.address + " | Your home's estimated value" : "Your home's estimated value — " + v.address), desc: c.agent.name + ", " + c.agent.title + " · Las Americas Real Estate · " + c.agent.phone + " · Se habla español.", noindex: true };
    function opt(k, attr) { return '<option' + (attr ? " " + attr : "") + ' data-i18n="' + k + '">' + esc(T[c.defLang][k]) + '</option>'; }
    var html = head(c, og, css, "") + chrome(c) + '\n<main>\n' + heroTop(c, x) + heroCallWa(c, x) + '\n' +
      '  <section>\n    <div class="wrap">\n      ' + x("valueTitle", "h2") + '\n      <article class="value-card glass">\n        ' + x("prepared", "p", 'class="prepared"') + '\n' +
      '        <div class="addr">\n          ' + IC.pin + '\n          <span>' + esc(v.address) + '</span>\n        </div>\n\n' +
      '        <div class="range">\n          ' + x("rangeLabel", "div", 'class="lbl"') + '\n          <div class="num"><span>' + esc(money(v.low)) + '</span> – <span>' + esc(money(v.high)) + '</span></div>\n        </div>\n\n' +
      '        <div class="facts">\n' + facts.map(function (fa, i) { return '          ' + x("fact" + i, "span", 'class="fact"'); }).join("\n") + '\n        </div>\n\n' +
      '        <p class="cond">' + x("condHead", "strong") + ' ' + x("condBody") + '</p>\n\n' +
      '        <a class="btn btn-lime feat-cta" href="#evaluacion" data-go="eval">\n          ' + IC.cal + '\n          ' + x("valueCta") + '\n        </a>\n\n' +
      '        ' + x("source", "p", 'class="src"') + '\n      </article>\n    </div>\n  </section>\n\n' +
      '  <section id="evaluacion">\n    <div class="wrap">\n      <form class="contact glass" id="evalForm" novalidate>\n        ' + x("nextTitle", "h2") + '\n' +
      '        <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">\n' +
      '        <div class="field">\n          ' + x("eWhenLabel", "label", 'for="eWhen"') + '\n          <select id="eWhen">\n            ' + opt("pick", 'value=""') + '\n' +
      ["whenAsap", "when13", "when36", "when612", "whenLook"].map(function (k) { return '            ' + opt(k); }).join("\n") + '\n          </select>\n        </div>\n' +
      '        <div class="field">\n          ' + x("eDetailsLabel", "label", 'for="eDetails"') + '\n          <textarea id="eDetails" maxlength="1000" ' + P("eDetailsPh") + '></textarea>\n        </div>\n' +
      '        <div class="field">\n          ' + x("nextQ", "span", 'class="lbl-q" id="nextQ"') + '\n          <div class="choice-group" role="radiogroup" aria-labelledby="nextQ">\n' +
      '            <label class="choice"><input type="radio" name="ePath" value="visit"><span class="dot"></span>\n              <span>' + x("pathVisit") + x("pathVisitSmall", "small") + '</span></label>\n' +
      '            <label class="choice"><input type="radio" name="ePath" value="consult"><span class="dot"></span>\n              <span>' + x("pathConsult") + x("pathConsultSmall", "small") + '</span></label>\n          </div>\n        </div>\n' +
      '        <p class="need" id="eNeed" role="alert"></p>\n        <button type="submit" class="btn btn-lime form-btn">' + IC.cal + x("sendNext") + '</button>\n        ' + x("replyNote", "p", 'class="reply-note"') + '\n      </form>\n\n' +
      bookPanel(x, T, c) + '    </div>\n  </section>\n</main>\n' + footer(c, x, "shareBtn");

    var specific = [
      '  var HOUSE = ' + jsonForScript(v.address) + ';',
      '  /* the owner: he already has the name and phone, so the page carries them and does not ask */',
      '  var OWNER = ' + jsonForScript({ name: v.ownerName, phone: v.ownerPhone }) + ';',
      '  var CONSULT = ' + JSON.stringify(consultCall ? "call" : "office") + ';',
      '  function HEADS(s, d){ return ({ office:[d.bookOfficeTitle, d.bookOfficeSub], call:[d.bookCallTitle, d.bookCallSub], visit:[d.bookVisitTitle, d.bookVisitSub] })[s.kind] || ["", ""]; }',
      '  function HIDE_FORMS(){ $("evalForm").hidden = true; }',
      '  function showForm(){ step = null; $("book").hidden = true; $("evalForm").hidden = false; }',
      '  document.querySelectorAll(\'[data-go="eval"]\').forEach(function(a){',
      '    a.addEventListener("click", function(e){',
      '      e.preventDefault(); if (step) showForm();',
      '      $("evaluacion").scrollIntoView({ behavior: "smooth", block: "start" });',
      '      var vr = document.querySelector(\'input[name="ePath"][value="visit"]\'); if (vr && !radio("ePath")) vr.checked = true;',
      '    });',
      '  });',
      '  document.querySelectorAll(\'input[name="ePath"]\').forEach(function(r){',
      '    r.addEventListener("change", function(){ $("eNeed").textContent = ""; if (CAL) loadSlots(r.value === "visit" ? "visit" : CONSULT).catch(function(){}); });',
      '  });',
      '  $("bookBack").addEventListener("click", function(){ showForm(); $("evaluacion").scrollIntoView({ behavior: "smooth", block: "start" }); });',
      '  $("evalForm").addEventListener("submit", function(e){',
      '    e.preventDefault();',
      '    var d = T[lang], path = radio("ePath");',
      '    if (!path) { $("eNeed").textContent = d.needPath; return; }',
      '    $("eNeed").textContent = "";',
      '    var when = picked("eWhen"), det = $("eDetails").value.trim();',
      '    var text = d.mHello + put(d.mName, OWNER.name);',
      '    if (when) text += put(d.mWhen, when); if (det) text += put(d.mDetails, det);',
      '    text += path === "visit" ? d.mVisit : d.mConsult;',
      '    var kind = path === "visit" ? "visit" : CONSULT;',
      '    var answers = { kind: "sell", address: HOUSE, propertyType: d.calType, units: ' + jsonForScript(String(v.units || "1")) + ',',
      '                    details: d.calNote + (path === "visit" ? "" : d.calConsult) + (det ? " — " + det : ""), timeline: when };',
      '    var s = { kind: kind, name: OWNER.name, phone: OWNER.phone, answers: answers, waText: text, leadId: newId(), hp: hpValue(this) };',
      '    var lead = { action: "lead", stage: "started", type: kind, leadId: s.leadId, name: OWNER.name, phone: OWNER.phone, lang: lang, website: s.hp };',
      '    Object.keys(answers).forEach(function(k){ lead[k] = answers[k]; }); sendLead(lead);',
      '    openStep(s);',
      '  });',
      '  stickyWatch(document.querySelector(".cta-row"));'
    ].join("\n");
    return html + wrapScript(T, [commonScript(c), bookingScript(c), specific, startLang(c)]);
  }

  /* ---------- entry ---------- */
  function build(cfg, css) {
    var c = JSON.parse(JSON.stringify(cfg));
    if (cfg.today) c.today = new Date(cfg.today);
    c.defLang = c.lang === "en" ? "en" : "es";
    c.url = "https://jonathanaquinorealtor.github.io/" + c.folder + "/";
    if (c.lang === "en") {
      /* English only: the Spanish words still get a copy so nothing is ever blank */
      if (c.property) { c.property.nameEs = c.property.nameEs || c.property.nameEn; c.property.bodyEs = c.property.bodyEs || c.property.bodyEn; }
      c.agent.taglineEs = c.agent.taglineEs || c.agent.taglineEn;
      c.areaEs = c.areaEs || c.areaEn;
    }
    if (c.type === "buysell") return buildBuySell(c, css);
    if (c.type === "property") return buildProperty(c, css);
    if (c.type === "value") return buildValue(c, css);
    throw new Error("Unknown flyer type");
  }

  root.FlyerBuild = { build: build, money: money, CAL_URL: CAL_URL };
})(typeof window !== "undefined" ? window : this);
