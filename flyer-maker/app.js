/* FLYER MAKER — the app screen.
   Pick a flyer, fill it in, upload a headshot (auto-centered), preview, put it online. */

/* The publishing helper's address (Apps Script web app). Empty = not set up yet: preview works, Publish is off. */
const PUBLISHER = "https://script.google.com/macros/s/AKfycbzbVPU6L1bTu2Qqjffm7zpJ5pC-j9-UUfjI0b-acEJD6Ygw-GLAcgGxF0fxEuH2V-7zgg/exec";

const SITE = "https://jonathanaquinorealtor.github.io/";
const RATING = { stars: "4.8", count: "84" };           /* Las Americas on Google, checked 2026-12-10 */
const AREA = { en: "All of Connecticut", es: "Todo Connecticut" };

/* Where the face sits in the finished headshot (measured on the approved team headshot). */
const HEAD_W = 800, HEAD_H = 870;
const FACE = { w: 0.391, cx: 0.5, cy: 0.505 };   /* face width / photo width, face center x and y as share of the photo */

const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const MP_MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const H2I = "https://cdn.jsdelivr.net/npm/html-to-image@1.11.11/dist/html-to-image.js";
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&display=swap";

const $ = (id) => document.getElementById(id);
const S = { type: null, folderTouched: false, password: sessionStorage.getItem("fmPw") || "", built: null, shareJpg: null };

/* ---------------- password ---------------- */
async function callPublisher(body) {
  const r = await fetch(PUBLISHER, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("The publisher answered " + r.status);
  return r.json();
}
function openApp() { $("gateView").hidden = true; $("appView").hidden = false; }
if (!PUBLISHER) { $("notConnected").hidden = false; $("publishBtn").disabled = true; openApp(); }
else if (S.password) openApp();
else $("gateView").hidden = false;

$("gateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pw = $("pw").value; $("gateErr").textContent = "";
  if (!pw) { $("gateErr").textContent = "Type the password."; return; }
  $("gateBtn").innerHTML = '<span class="spin"></span>';
  try {
    const r = await callPublisher({ action: "check", password: pw });
    if (r.ok) { S.password = pw; sessionStorage.setItem("fmPw", pw); openApp(); }
    else $("gateErr").textContent = r.msg || "Wrong password.";
  } catch (err) { $("gateErr").textContent = "Could not check the password. Check your internet and try again."; }
  $("gateBtn").textContent = "Open";
});

/* ---------------- helpers ---------------- */
const digits = (v) => String(v || "").replace(/\D/g, "");
const numOf = (v) => { const n = parseFloat(String(v || "").replace(/[^0-9.]/g, "")); return isNaN(n) ? null : n; };
const val = (id) => $(id).value.trim();
function slug(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, ""); }
function fmtPhone(v) { let d = digits(v); if (d.length === 11 && d[0] === "1") d = d.slice(1); return d.length === 10 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : v.trim(); }
function intl(v) { let d = digits(v); if (d.length === 10) d = "1" + d; return d; }
function canvasToB64(cv, type, q) { return cv.toDataURL(type, q).split(",")[1]; }
async function urlToDataUrl(url) {
  const b = await (await fetch(url)).blob();
  return new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); });
}
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("Could not open that picture.")); i.src = src; }); }
function fileToImg(file) { return loadImg(URL.createObjectURL(file)); }
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("load " + src)); document.head.appendChild(s); }); }

/* ---------------- 1. pick the flyer ---------------- */
document.querySelectorAll(".type").forEach((b) => b.addEventListener("click", () => {
  S.type = b.dataset.type;
  document.querySelectorAll(".type").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  $("youCard").hidden = false;
  $("propCard").hidden = S.type !== "property";
  $("valueCard").hidden = S.type !== "value";
  $("finishCard").hidden = false;
  $("lastNo").textContent = S.type === "buysell" ? "3" : "4";
  $("previewCard").hidden = true;
  suggestFolder();
}));

/* ---------------- 2. the agent ---------------- */
/* his own flyers use his booking calendar; everyone else finishes on WhatsApp (his decision 2026-12-10) */
function isJonathan() { return val("aName").toLowerCase() === "jonathan aquino" && digits(val("aPhone")).slice(-10) === "4754194315"; }
function updateCalNote() {
  $("calNote").textContent = isJonathan()
    ? "Bookings from this flyer go straight onto your calendar."
    : "Clients finish by sending you their answers on WhatsApp, and you set the time with them.";
}
["aName", "aPhone"].forEach((id) => $(id).addEventListener("input", () => { updateCalNote(); suggestFolder(); }));
$("aPhone").addEventListener("blur", () => { $("aPhone").value = fmtPhone($("aPhone").value); });
$("aWa").addEventListener("blur", () => { if (val("aWa")) $("aWa").value = fmtPhone($("aWa").value); });
updateCalNote();

/* ---------------- headshot cleanup ---------------- */
const head = { img: null, base: null, dx: 0, dy: 0, face: null, lut: null, exact: false };
let detectorP = null;
function getDetector() {
  if (!detectorP) detectorP = (async () => {
    const vision = await import(MP + "/vision_bundle.mjs");
    const files = await vision.FilesetResolver.forVisionTasks(MP + "/wasm");
    return vision.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: MP_MODEL, delegate: "CPU" }, runningMode: "IMAGE", minDetectionConfidence: 0.5 });
  })();
  return detectorP;
}
/* shrink very big photos first so everything stays fast */
function normalize(img, max) {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c;
}
async function findFace(cv) {
  try {
    const det = await getDetector();
    const r = det.detect(cv);
    const list = (r && r.detections) || [];
    if (!list.length) return null;
    list.sort((a, b) => b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height);
    const bb = list[0].boundingBox;
    return { x: bb.originX, y: bb.originY, w: bb.width, h: bb.height, n: list.length };
  } catch (e) { console.warn("face finder", e); return undefined; }
}
/* light: stretch each color a little (fixes dull or tinted photos), then brighten or darken the face toward a natural level */
function makeLut(cv, face) {
  const W = cv.width, H = cv.height, d = cv.getContext("2d").getImageData(0, 0, W, H).data;
  const hist = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)];
  const step = Math.max(1, Math.floor((W * H) / 250000));
  let n = 0;
  for (let i = 0; i < W * H; i += step) { const p = i * 4; hist[0][d[p]]++; hist[1][d[p + 1]]++; hist[2][d[p + 2]]++; n++; }
  const pct = (h, q) => { let a = 0; const t = n * q; for (let v = 0; v < 256; v++) { a += h[v]; if (a >= t) return v; } return 255; };
  const lo = hist.map((h) => pct(h, 0.005)), hi = hist.map((h) => pct(h, 0.995));
  const stretch = (c, v) => { const span = Math.max(40, hi[c] - lo[c]); const s = Math.min(255, Math.max(0, (v - lo[c]) * 255 / span)); return v + (s - v) * 0.5; };
  /* face brightness after the stretch */
  let fx = W * 0.3, fy = H * 0.2, fw = W * 0.4, fh = H * 0.4;
  if (face) { fx = face.x; fy = face.y; fw = face.w; fh = face.h; }
  let sum = 0, m = 0;
  for (let y = Math.max(0, Math.floor(fy + fh * 0.2)); y < Math.min(H, fy + fh * 0.8); y += 2)
    for (let x = Math.max(0, Math.floor(fx + fw * 0.2)); x < Math.min(W, fx + fw * 0.8); x += 2) {
      const p = (y * W + x) * 4; sum += 0.299 * stretch(0, d[p]) + 0.587 * stretch(1, d[p + 1]) + 0.114 * stretch(2, d[p + 2]); m++;
    }
  const mean = m ? sum / m / 255 : 0.5;
  const target = 0.6;
  let g = Math.log(target) / Math.log(Math.min(0.95, Math.max(0.05, mean)));
  g = Math.min(1.35, Math.max(0.75, g));
  return [0, 1, 2].map((c) => { const t = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) t[v] = Math.round(255 * Math.pow(stretch(c, v) / 255, g)); return t; });
}
async function setHeadFile(file) {
  $("headStatus").textContent = "Fixing your photo…";
  try {
    const img = await fileToImg(file);
    const cv = normalize(img, 1600);
    head.img = cv; head.exact = false; head.dx = 0; head.dy = 0; $("headZoom").value = 1; $("headLight").checked = true;
    const face = await findFace(cv);
    head.face = face || null;
    if (face) {
      const s = (FACE.w * HEAD_W) / face.w;
      head.base = { cx: face.x + face.w / 2 + (0.5 - FACE.cx) * HEAD_W / s, cy: face.y + face.h / 2 + (0.5 - FACE.cy) * HEAD_H / s, s };
      $("headStatus").textContent = face.n > 1 ? "I found more than one face and centered the biggest. Drag to adjust if needed." : "Centered on your face. Drag or zoom if you want to adjust it.";
    } else {
      const s = Math.max(HEAD_W / cv.width, HEAD_H / cv.height);
      head.base = { cx: cv.width / 2, cy: Math.min(cv.height / 2, HEAD_H / s / 2 + cv.height * 0.05), s };
      $("headStatus").textContent = face === undefined
        ? "The face finder did not load (check your internet), so I placed the photo in the middle. Drag and zoom to center your face."
        : "I could not find a face in this photo. Drag and zoom to center it, or try a clearer photo.";
    }
    head.lut = makeLut(cv, head.face);
    $("headCtl").hidden = false; $("headEmpty").hidden = true; drawHead();
  } catch (err) { $("headStatus").textContent = err.message || "Could not open that picture."; }
}
$("headFile").addEventListener("change", (e) => { const f = e.target.files[0]; if (f) setHeadFile(f); e.target.value = ""; });
$("headZoom").addEventListener("input", drawHead);
$("headLight").addEventListener("change", drawHead);
$("headReset").addEventListener("click", () => { head.dx = 0; head.dy = 0; $("headZoom").value = 1; drawHead(); });

function drawHead() {
  if (!head.img) return;
  const cv = $("headCanvas"), ctx = cv.getContext("2d");
  const W = head.img.naturalWidth || head.img.width, H = head.img.naturalHeight || head.img.height;
  const z = parseFloat($("headZoom").value), s = head.base.s * z;
  const cx = head.base.cx - head.dx / s, cy = head.base.cy - head.dy / s;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, HEAD_W, HEAD_H);
  /* behind the photo: a soft, stretched copy of it, so no empty corners show when the photo is moved */
  const sc = Math.max(HEAD_W / W, HEAD_H / H) * 1.15;
  ctx.filter = "blur(30px)";
  ctx.drawImage(head.img, (HEAD_W - W * sc) / 2, (HEAD_H - H * sc) / 2, W * sc, H * sc);
  ctx.filter = "none";
  ctx.setTransform(s, 0, 0, s, HEAD_W / 2 - cx * s, HEAD_H / 2 - cy * s);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(head.img, 0, 0);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if ($("headLight").checked && head.lut) {
    const im = ctx.getImageData(0, 0, HEAD_W, HEAD_H), d = im.data, L = head.lut;
    for (let i = 0; i < d.length; i += 4) { d[i] = L[0][d[i]]; d[i + 1] = L[1][d[i + 1]]; d[i + 2] = L[2][d[i + 2]]; }
    ctx.putImageData(im, 0, 0);
  }
  previewStale();
}
function dragOn(el, onMove) {
  let last = null;
  el.addEventListener("pointerdown", (e) => { last = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; });
  el.addEventListener("pointermove", (e) => { if (!last) return; onMove(e.clientX - last.x, e.clientY - last.y); last = { x: e.clientX, y: e.clientY }; });
  const end = () => { last = null; el.style.cursor = ""; };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
}
dragOn($("headFrame"), (dx, dy) => { if (!head.img) return; const k = HEAD_W / $("headFrame").clientWidth; head.dx += dx * k; head.dy += dy * k; drawHead(); });

/* ---------------- property photo (cropped only, never retouched) ---------------- */
const prop = { img: null, ox: 0.5, oy: 0.5 };
$("propFile").addEventListener("change", async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { prop.img = normalize(await fileToImg(f), 2400); prop.ox = 0.5; prop.oy = 0.5; $("propEmpty").hidden = true; drawProp(); }
  catch (err) { $("propHint").textContent = err.message; }
});
function drawProp() {
  if (!prop.img) return;
  const cv = $("propCanvas"), ctx = cv.getContext("2d"), W = prop.img.width, H = prop.img.height;
  const s = Math.max(1280 / W, 760 / H), dw = W * s, dh = H * s;
  ctx.drawImage(prop.img, (1280 - dw) * prop.ox, (760 - dh) * prop.oy, dw, dh);
  if (W * s < 1279 || H * s < 759) {} /* never happens: cover */
  $("propHint").textContent = (prop.img.width < 1000) ? "This photo is small, so it may look soft. A bigger photo looks sharper." : "Drag the photo to choose what shows. The photo is not changed otherwise.";
  previewStale();
}
dragOn($("propFrame"), (dx, dy) => {
  if (!prop.img) return;
  const W = prop.img.width, H = prop.img.height, s = Math.max(1280 / W, 760 / H), k = 1280 / $("propFrame").clientWidth;
  const ex = W * s - 1280, ey = H * s - 760;
  if (ex > 1) prop.ox = Math.min(1, Math.max(0, prop.ox - dx * k / ex));
  if (ey > 1) prop.oy = Math.min(1, Math.max(0, prop.oy - dy * k / ey));
  drawProp();
});
$("addFact").addEventListener("click", () => addFact());
function addFact(en, es) {
  const row = document.createElement("div"); row.className = "factRow";
  row.innerHTML = '<input type="text" maxlength="40" placeholder="English" class="fEn"><input type="text" maxlength="40" placeholder="Spanish" class="fEs esOnly"><button type="button" class="btn btn-ghost" style="padding:8px 12px" aria-label="Remove this fact">✕</button>';
  row.querySelector(".fEn").value = en || ""; row.querySelector(".fEs").value = es || "";
  row.querySelector("button").addEventListener("click", () => row.remove());
  $("extraFacts").appendChild(row); applyLang();
}

/* ---------------- language + link name ---------------- */
function applyLang() { const en = $("lang").value === "en"; document.querySelectorAll(".esOnly").forEach((el) => { el.hidden = en; }); }
$("lang").addEventListener("change", applyLang);
applyLang();
function suggestFolder() {
  if (S.folderTouched) return showLink();
  let f = "";
  if (S.type === "buysell") f = slug(val("aName"));
  if (S.type === "property") f = slug(val("pAddr").split(",")[0]);
  if (S.type === "value") f = slug(val("vAddr").split(",")[0].split(/\s+/).slice(0, 2).join(" "));
  $("folder").value = f; showLink();
}
["pAddr", "vAddr"].forEach((id) => $(id).addEventListener("input", suggestFolder));
$("folder").addEventListener("input", () => { S.folderTouched = true; showLink(); });
$("folder").addEventListener("blur", () => { $("folder").value = slug($("folder").value); showLink(); });
let existsTimer = null;
function showLink() {
  const f = slug($("folder").value);
  $("linkShow").textContent = "jonathanaquinorealtor.github.io/" + (f || "…") + "/";
  $("linkState").textContent = "";
  clearTimeout(existsTimer);
  if (!PUBLISHER || !S.password || f.length < 3) return;
  existsTimer = setTimeout(async () => {
    try {
      const r = await callPublisher({ action: "exists", folder: f, password: S.password });
      if (slug($("folder").value) !== f) return;
      if (!r.ok) return;
      $("linkState").textContent = r.free ? "✓ free" : r.ours ? "— a flyer made here already uses this name (it will be updated)" : "— already used on the website, pick another name";
      $("linkState").className = r.free ? "ok" : "warn";
    } catch (e) {}
  }, 500);
}

/* ---------------- read the form ---------------- */
function collect() {
  const need = (cond, msg, id) => { if (!cond) { const e = new Error(msg); e.field = id; throw e; } };
  const both = $("lang").value === "both";
  const name = val("aName").replace(/\s+/g, " ");
  need(S.type, "Pick which flyer first.");
  need(name.split(" ").length >= 2, "Write your first and last name.", "aName");
  need(digits(val("aPhone")).length >= 10, "Write your cell phone with area code.", "aPhone");
  need(head.img, "Upload your headshot.", "headFile");
  need(val("aTagEn"), "Write the line under your name in English.", "aTagEn");
  if (both) need(val("aTagEs"), "Write the line under your name in Spanish.", "aTagEs");
  const folder = slug($("folder").value);
  need(/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(folder), "Write a link name (letters, numbers and dashes).", "folder");
  const parts = name.split(" ");
  const cfg = {
    type: S.type, lang: $("lang").value, folder, today: new Date().toISOString(),
    rating: RATING, areaEn: AREA.en, areaEs: AREA.es,
    agent: { name, first: parts[0], last: parts.slice(1).join(" "), title: val("aTitle") || "REALTOR®",
      phone: fmtPhone(val("aPhone")), tel: "+" + intl(val("aPhone")), wa: intl(val("aWa") || val("aPhone")),
      taglineEn: val("aTagEn"), taglineEs: val("aTagEs") || val("aTagEn"), calendar: isJonathan() }
  };
  if (S.type === "property") {
    need(val("pAddr"), "Write the property address.", "pAddr");
    need(numOf(val("pPrice")), "Write the price.", "pPrice");
    need(numOf(val("pTax")) !== null, "Write the property taxes per year (the calculator needs them).", "pTax");
    need(val("pNameEn"), "Write the headline in English.", "pNameEn");
    need(val("pBodyEn"), "Write the short description in English.", "pBodyEn");
    if (both) { need(val("pNameEs"), "Write the headline in Spanish.", "pNameEs"); need(val("pBodyEs"), "Write the short description in Spanish.", "pBodyEs"); }
    need(prop.img, "Upload the property photo.", "propFile");
    const extra = [...document.querySelectorAll("#extraFacts .factRow")].map((r) => ({ en: r.querySelector(".fEn").value.trim(), es: both ? r.querySelector(".fEs").value.trim() : "" })).filter((x) => x.en || x.es);
    if (both) extra.forEach((x) => need(x.en && x.es, "Each extra fact needs English and Spanish.", "addFact"));
    cfg.property = { address: val("pAddr"), price: numOf(val("pPrice")), taxes: numOf(val("pTax")),
      nameEn: val("pNameEn"), nameEs: val("pNameEs"), bodyEn: val("pBodyEn"), bodyEs: val("pBodyEs"),
      lot: numOf(val("pLot")), bldg: numOf(val("pBldg")), units: val("pUnits"), beds: val("pBeds"), baths: val("pBaths"),
      year: val("pYear"), zoning: val("pZone"), extra,
      down: Math.min(80, Math.max(0, Math.round(numOf(val("pDown")) ?? 20))),
      rate: Math.min(14, Math.max(4, Math.round((numOf(val("pRate")) ?? 7) * 4) / 4)), years: Number($("pYears").value), ogLine: "" };
  }
  if (S.type === "value") {
    need(val("vFirst"), "Write the owner's first name.", "vFirst");
    need(val("vName"), "Write the owner's full name (it goes on the booking).", "vName");
    need(digits(val("vPhone")).length >= 10, "Write the owner's phone with area code (it goes on the booking).", "vPhone");
    need(val("vTown"), "Write the town.", "vTown");
    need(val("vAddr").includes(","), "Write the full address, like: 90 Lorraine St, Bridgeport, CT 06604", "vAddr");
    const lo = numOf(val("vLow")), hi = numOf(val("vHigh"));
    need(lo && hi && lo < hi, "Write the value range: the low number, then the high number.", "vLow");
    need(val("vTypeEn"), "Write the type of home in English.", "vTypeEn");
    if (both) need(val("vTypeEs"), "Write the type of home in Spanish.", "vTypeEs");
    cfg.value = { ownerFirst: val("vFirst"), ownerName: val("vName"), ownerPhone: fmtPhone(val("vPhone")),
      address: val("vAddr"), street: val("vAddr").split(",")[0].trim(), town: val("vTown"), townKind: $("vTownKind").value,
      low: lo, high: hi, homeTypeEn: val("vTypeEn"), homeTypeEs: val("vTypeEs"),
      beds: val("vBeds"), baths: val("vBaths"), units: val("vUnits"), living: numOf(val("vLiving")), bsmt: numOf(val("vBsmt")),
      lotAcres: val("vLot"), year: val("vYear"), consult: $("vConsult").value };
  }
  return cfg;
}
function titleOf(cfg) {
  if (cfg.type === "buysell") return "Buy or sell — " + cfg.agent.name;
  if (cfg.type === "property") return "Property — " + cfg.property.address;
  return "Home value — " + cfg.value.address;
}

/* ---------------- build + preview ---------------- */
let cssP = null;
const getCss = () => (cssP = cssP || fetch("flyer.css").then((r) => { if (!r.ok) throw new Error("css"); return r.text(); }));
let fontCssP = null;
/* the Archivo letters, packed inside the picture maker so the preview picture uses the right font */
function getFontCss() {
  return (fontCssP = fontCssP || (async () => {
    let css = await (await fetch(FONT_CSS)).text();
    const urls = [...new Set(css.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [])];
    for (const u of urls) css = css.split(u).join(await urlToDataUrl(u));
    return css;
  })());
}
function withAssets(html, assets) {
  return html.replace(/(["(])assets\/([a-z0-9._-]+)/g, (m, q, f) => assets[f] ? q + assets[f] : m);
}
async function buildAll() {
  const cfg = collect();
  const css = await getCss();
  const html = window.FlyerBuild.build(cfg, css);
  const headJpg = $("headCanvas").toDataURL("image/jpeg", 0.9);
  const logo = await urlToDataUrl("assets/las-americas-logo.png");
  const assets = { "headshot.jpg": headJpg, "las-americas-logo.png": logo };
  if (cfg.type === "property") assets["property.jpg"] = $("propCanvas").toDataURL("image/jpeg", 0.86);
  return { cfg, html, assets };
}
function frameLoaded(fr, html) { return new Promise((res) => { fr.onload = () => res(); fr.srcdoc = html; }); }
async function makeSharePic(html) {
  const fr = $("shot");
  await frameLoaded(fr, html);
  const w = fr.contentWindow, doc = fr.contentDocument;
  await doc.fonts.ready;
  await Promise.all([...doc.images].map((im) => im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })));
  /* for the picture only: the bottom call bar stays hidden (as on the real top of the page), and the green glow
     is painted on the page itself, because the picture maker does not see the page's background layer */
  const st = doc.createElement("style");
  st.textContent = ".sticky{display:none !important} html{background:#000 !important} body{background:transparent !important} .aurora{position:absolute !important;height:630px}";
  doc.head.appendChild(st);
  await new Promise((r) => setTimeout(r, 700));
  if (!w.htmlToImage) await new Promise((res, rej) => { const s = doc.createElement("script"); s.src = H2I; s.onload = res; s.onerror = rej; doc.head.appendChild(s); });
  const fontEmbedCSS = await getFontCss();
  const opts = { width: 1200, height: 630, canvasWidth: 1200, canvasHeight: 630, pixelRatio: 1, quality: 0.88, backgroundColor: "#000", fontEmbedCSS, cacheBust: false };
  await w.htmlToImage.toJpeg(doc.documentElement, opts);        /* first pass warms up the pictures */
  return w.htmlToImage.toJpeg(doc.documentElement, opts);
}
/* The preview always follows the form: any change (a word, the photo, a drag, the language) rebuilds it a moment later.
   Publish stays off until the preview and its picture match what is on the form. */
let building = false, again = false, changeTimer = null, buildNo = 0;
async function showPreview(scroll) {
  if (building) { again = true; return; }
  building = true;
  try { await doPreview(scroll); } finally { building = false; }
  if (again) { again = false; showPreview(false); }
}
async function doPreview(scroll) {
  const my = ++buildNo;
  $("formErr").textContent = "";
  $("publishBtn").disabled = true; S.shareJpg = null;
  let b;
  try { b = await buildAll(); }
  catch (err) {
    const msg = err.message || "Something is missing.";
    $("formErr").textContent = msg;
    if (!$("previewCard").hidden) $("shareStatus").textContent = "Not updated yet: " + msg;
    if (scroll && err.field) { const el = $(err.field); el.scrollIntoView({ behavior: "smooth", block: "center" }); if (el.focus) setTimeout(() => el.focus(), 300); }
    return;
  }
  S.built = b;
  const wasHidden = $("previewCard").hidden;
  $("previewCard").hidden = false; $("result").hidden = true; $("pubErr").textContent = "";
  /* keep the phone scrolled where they were looking */
  let y = 0; try { y = wasHidden ? 0 : $("phoneFrame").contentWindow.scrollY; } catch (e) {}
  $("phoneFrame").onload = () => { try { if (y) $("phoneFrame").contentWindow.scrollTo(0, y); } catch (e) {} };
  $("phoneFrame").srcdoc = withAssets(b.html, b.assets);
  if (scroll) $("previewCard").scrollIntoView({ behavior: "smooth", block: "start" });
  $("shareStatus").textContent = wasHidden ? "Making the picture…" : "Updating the picture…";
  let jpg = null;
  try { jpg = await makeSharePic(withAssets(b.html, b.assets)); }
  catch (err) { console.warn(err); }
  if (my !== buildNo) return;
  if (jpg) { S.shareJpg = jpg; $("sharePic").src = jpg; $("shareStatus").textContent = ""; }
  else $("shareStatus").textContent = "I could not make the picture (check your internet and press See the flyer again).";
  $("publishBtn").disabled = !PUBLISHER || !S.shareJpg;
}
function previewStale() {
  if ($("previewCard").hidden) return;
  liveNo++; S.shareJpg = null; $("publishBtn").disabled = true; $("result").hidden = true;
  $("shareStatus").textContent = "Updating the preview…";
  clearTimeout(changeTimer); changeTimer = setTimeout(() => showPreview(false), 900);
}
$("appView").addEventListener("input", previewStale);
$("appView").addEventListener("change", previewStale);
$("previewBtn").addEventListener("click", () => { clearTimeout(changeTimer); showPreview(true); });

/* ---------------- publish ---------------- */
$("publishBtn").addEventListener("click", async () => {
  const b = S.built; if (!b || !S.shareJpg) return;
  $("pubErr").textContent = "";
  $("publishBtn").innerHTML = '<span class="spin"></span> Putting it online…'; $("publishBtn").disabled = true;
  try {
    const ex = await callPublisher({ action: "exists", folder: b.cfg.folder, password: S.password });
    if (!ex.ok) throw new Error(ex.msg || "Could not check the link name.");
    if (!ex.free && !ex.ours) throw new Error("That link name is already used on the website. Change the link name and press See the flyer again.");
    if (!ex.free && ex.ours && !confirm("A flyer with the link name \"" + b.cfg.folder + "\" already exists. Replace it with this one?")) throw new Error("Not published. Change the link name to keep both.");
    const files = [{ path: "index.html", b64: btoa(unescape(encodeURIComponent(b.html))) }];
    files.push({ path: "assets/headshot.jpg", b64: b.assets["headshot.jpg"].split(",")[1] });
    files.push({ path: "assets/las-americas-logo.png", b64: b.assets["las-americas-logo.png"].split(",")[1] });
    files.push({ path: "assets/share-preview.jpg", b64: S.shareJpg.split(",")[1] });
    if (b.assets["property.jpg"]) files.push({ path: "assets/property.jpg", b64: b.assets["property.jpg"].split(",")[1] });
    const r = await callPublisher({ action: "publish", password: S.password, folder: b.cfg.folder, title: titleOf(b.cfg), by: b.cfg.agent.name, update: !ex.free, files });
    if (!r.ok) throw new Error(r.msg || "It did not go online.");
    $("result").hidden = false; $("shareRow").hidden = true; $("sendTip").hidden = true;
    $("resultTitle").textContent = r.updated ? "Your flyer is updated" : "Your flyer is online";
    $("resultLink").textContent = r.url; $("openBtn").href = r.url;
    waitLive(r.url, b.html);
  } catch (err) {
    $("pubErr").textContent = err.message || "It did not go online. Try again.";
    if (/password/i.test(err.message || "")) { sessionStorage.removeItem("fmPw"); }
  }
  $("publishBtn").textContent = "Put it online"; $("publishBtn").disabled = false;
});
$("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("resultLink").textContent); $("copyBtn").textContent = "Copied ✓"; setTimeout(() => { $("copyBtn").textContent = "Copy the link"; }, 2000); } catch (e) {}
});
/* The Copy button only appears once the website shows THIS version of the page and its picture.
   A link sent before that makes WhatsApp/Messages remember "no preview" for it. */
let liveNo = 0;
async function waitLive(url, html) {
  const my = ++liveNo;
  $("shareRow").hidden = true; $("sendTip").hidden = true;
  $("liveState").textContent = "Putting it on the website. This takes about a minute. The Copy button shows up when it is ready.";
  const img = url + "assets/share-preview.jpg";
  for (let i = 0; i < 48; i++) {
    try {
      const p = await fetch(url + "?t=" + Date.now(), { cache: "no-store" });
      if (my !== liveNo) return;
      if (p.ok && (await p.text()) === html) {
        const q = await fetch(img + "?t=" + Date.now(), { cache: "no-store" });
        if (q.ok && my === liveNo) {
          $("shareRow").hidden = false; $("sendTip").hidden = false;
          $("liveState").textContent = "✓ It is live, with its picture. You can send it now.";
          return;
        }
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 5000));
    if (my !== liveNo) return;
  }
  $("shareRow").hidden = false; $("sendTip").hidden = false;
  $("liveState").textContent = "The website is slow today. Press Open it first: only send the link once it opens and shows the new version.";
}

/* for testing */
window.FM = { head, prop, collect, buildAll, makeSharePic, findFace, normalize, loadImg, FACE, S, waitLive };
