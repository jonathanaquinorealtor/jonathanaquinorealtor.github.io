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

/* ---------------- the app screen in Spanish or English (Spanish first: most of the team) ---------------- */
const ES = window.FM_ES || {};
const EN_OF = {}; Object.keys(ES).forEach((k) => { EN_OF[ES[k]] = k; });
const UI = { lang: localStorage.getItem("fmUi") === "en" ? "en" : "es" };
function t(en) { return (en && UI.lang === "es" && ES[en]) || en; }
function translatePage() {
  document.documentElement.lang = UI.lang;
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest("script,style,iframe,#mineList,#resultLink,#linkShow")) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach((n) => {
    if (n._en === undefined) { const k0 = n.nodeValue.trim(); n._en = EN_OF[k0] ? n.nodeValue.replace(k0, EN_OF[k0]) : n.nodeValue; }
    const k = n._en.trim(); if (!k) return;
    n.nodeValue = (UI.lang === "es" && ES[k]) ? n._en.replace(k, ES[k]) : n._en;
  });
  document.querySelectorAll("[placeholder]").forEach((el) => {
    if (el.dataset.phEn === undefined) el.dataset.phEn = EN_OF[el.placeholder] || el.placeholder;
    el.placeholder = t(el.dataset.phEn);
  });
  document.querySelectorAll("[data-ui]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ui === UI.lang ? "true" : "false"));
}
document.querySelectorAll("[data-ui]").forEach((b) => b.addEventListener("click", () => {
  UI.lang = b.dataset.ui; localStorage.setItem("fmUi", UI.lang);
  translatePage(); updateCalNote(); showLink(); renderMine();
}));
translatePage();
const S = { type: null, folderTouched: false, password: sessionStorage.getItem("fmPw") || "", built: null, shareJpg: null, editing: null, folderBase: null, folderN: 1, photoSlot: null };

/* ---------------- password ---------------- */
async function callPublisher(body) {
  let r, j;
  try { r = await fetch(PUBLISHER, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }); }
  catch (e) { throw new Error(t("Could not reach the publisher. Check your internet and try again.")); }
  if (!r.ok) throw new Error(t("The publisher did not answer. Wait a minute and try again."));
  try { j = await r.json(); } catch (e) { throw new Error(t("The publisher did not answer. Wait a minute and try again.")); }
  if (j && j.code === "bad_password" && body.action !== "check") passwordGone();
  return j;
}
/* the password was changed while they had the app open: back to the password screen; what they typed stays */
function passwordGone() {
  S.password = ""; sessionStorage.removeItem("fmPw");
  $("appView").hidden = true; $("gateView").hidden = false;
  $("gateErr").textContent = t("The team password changed. Type the new one.");
  window.scrollTo(0, 0);
}
function openApp() { $("gateView").hidden = true; $("appView").hidden = false; }
if (!PUBLISHER) { $("notConnected").hidden = false; $("publishBtn").disabled = true; openApp(); }
else if (S.password) openApp();
else $("gateView").hidden = false;

$("pwShow").addEventListener("change", () => { $("pw").type = $("pwShow").checked ? "text" : "password"; });
$("gateForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const pw = $("pw").value; $("gateErr").textContent = "";
  if (!pw) { $("gateErr").textContent = t("Type the password."); return; }
  $("gateBtn").innerHTML = '<span class="spin"></span>';
  try {
    const r = await callPublisher({ action: "check", password: pw });
    if (r.ok) { S.password = pw; sessionStorage.setItem("fmPw", pw); openApp(); }
    else $("gateErr").textContent = r.code === "bad_password" ? t("Wrong password. Capital letters count. Tap Show the password to check what you typed.") : (t(r.msg) || t("Wrong password."));
  } catch (err) { $("gateErr").textContent = t("Could not check the password. Check your internet. If you opened the link inside WhatsApp or Instagram, open it in Chrome or Safari instead."); }
  $("gateBtn").textContent = t("Open");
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
function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(t("Could not open that picture."))); i.src = src; }); }
function fileToImg(file) { return loadImg(URL.createObjectURL(file)); }
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("load " + src)); document.head.appendChild(s); }); }

/* ---------------- 1. pick the flyer ---------------- */
document.querySelectorAll(".type").forEach((b) => b.addEventListener("click", () => {
  S.type = b.dataset.type; S.editing = null; S.folderTouched = false; S.folderBase = null;
  document.querySelectorAll(".type").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  $("youCard").hidden = false;
  $("propCard").hidden = S.type !== "property";
  $("valueCard").hidden = S.type !== "value";
  $("finishCard").hidden = false;
  $("lastNo").textContent = S.type === "buysell" ? "3" : "4";
  $("previewCard").hidden = true;
  suggestFolder();
  if (!val("aName") && localStorage.getItem("fmName")) { $("aName").value = localStorage.getItem("fmName"); $("aName").dispatchEvent(new Event("input")); }
  findLastFlyer();
}));

/* ---------------- 2. the agent ---------------- */
/* his own flyers use his booking calendar; everyone else finishes on WhatsApp (his decision 2026-12-10) */
function isJonathan() { return val("aName").toLowerCase() === "jonathan aquino" && digits(val("aPhone")).slice(-10) === "4754194315"; }
function updateCalNote() {
  $("calNote").textContent = isJonathan()
    ? t("Bookings from this flyer go straight onto your calendar.")
    : t("Clients finish by sending you their answers on WhatsApp, and you set the time with them.");
}
["aName", "aPhone"].forEach((id) => $(id).addEventListener("input", () => { updateCalNote(); suggestFolder(); }));

/* ---------------- past photos: once the agent types their name, show every photo from their earlier flyers ---------------- */
let pastTimer = null, pastFor = "", pastNo = 0;
function nameKey(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
async function sameBytes(blob) {       /* a short fingerprint, so the same photo used on several flyers shows once */
  const buf = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return [...new Uint8Array(buf)].slice(0, 12).join(".");
}
/* every finished photo is also kept on this phone, so a photo shows up again even if that flyer was never put online or was changed later */
const PHOTO_DB = "fmPhotos";
function photoDb() {
  return new Promise((res, rej) => {
    const q = indexedDB.open(PHOTO_DB, 1);
    q.onupgradeneeded = () => q.result.createObjectStore("p", { keyPath: "key" });
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
}
async function keepPhoto(name, blob, slot) {
  try {
    const key = nameKey(name) + "|" + slot;
    const db = await photoDb();
    const all = await new Promise((res) => { const r = db.transaction("p").objectStore("p").getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); });
    const tx = db.transaction("p", "readwrite"), st = tx.objectStore("p");
    st.put({ key, name: nameKey(name), blob, at: Date.now() });
    all.filter((x) => x.name === nameKey(name) && x.key !== key).sort((x, y) => y.at - x.at).slice(29).forEach((x) => st.delete(x.key));  /* keep the newest 30 */
  } catch (e) { /* private browsing can block this; the online photos still work */ }
}
async function keptPhotos(name) {
  try {
    const db = await photoDb();
    const all = await new Promise((res) => { const r = db.transaction("p").objectStore("p").getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); });
    return all.filter((x) => x.name === nameKey(name)).map((x) => ({ blob: x.blob, at: x.at, label: "" }));
  } catch (e) { return []; }
}
/* pages that were built by hand before the app existed: their photo counts as a past photo too */
const OUTSIDE_PHOTOS = { "jonathan aquino": ["90-lorraine/assets/jonathan-headshot-centered.jpg"] };
function findLastFlyer() {
  clearTimeout(pastTimer);
  const name = val("aName").replace(/\s+/g, " ");
  if (nameKey(name) === pastFor) return;
  pastFor = ""; $("pastPhotos").hidden = true; $("thumbs").textContent = ""; $("pastState").textContent = "";
  if (name.split(" ").length < 2) return;
  const my = ++pastNo;
  pastTimer = setTimeout(async () => {
    $("pastState").textContent = t("Looking for photos from your earlier flyers…");
    const found = [];                                         /* {blob, at, label} */
    let netOk = true;
    if (PUBLISHER && S.password) {
      try {
        const r = await callPublisher({ action: "list", by: name, password: S.password });
        if (my !== pastNo) return;
        if (!r.ok) netOk = false;
        for (const f of ((r.ok && r.flyers) || []).slice(0, 20)) {
          try { found.push({ blob: await getBlob(SITE + f.folder + "/assets/headshot.jpg"), at: Date.parse(f.at) || 0, label: f.title || f.folder }); }
          catch (e) { /* that flyer was taken down: skip it */ }
          if (my !== pastNo) return;
        }
      } catch (e) { netOk = false; }
    }
    for (const path of OUTSIDE_PHOTOS[nameKey(name)] || []) {
      try { found.push({ blob: await getBlob(SITE + path), at: 1, label: path.split("/")[0] }); } catch (e) {}
    }
    found.push(...await keptPhotos(name));
    if (my !== pastNo) return;
    pastFor = nameKey(name);
    found.sort((x, y) => y.at - x.at);                        /* newest first */
    const seen = new Set(), photos = [];
    for (const p of found) { const k = await sameBytes(p.blob); if (!seen.has(k)) { seen.add(k); photos.push(p); } }
    if (my !== pastNo) return;
    if (!photos.length) {
      $("pastState").textContent = netOk ? t("No earlier flyers under this name yet. Upload your photo. (If you made one before, type your name exactly as it was on it.)")
                                         : t("Could not check for your earlier photos. Check your internet.");
      return;
    }
    $("pastState").textContent = "";
    const box = $("thumbs"); box.textContent = "";
    photos.forEach(({ blob, label }) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "thumb"; b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", t("Use this photo") + (label ? " — " + label : ""));
      const im = document.createElement("img"); im.alt = ""; im.src = URL.createObjectURL(blob); b.appendChild(im);
      b.addEventListener("click", async () => {
        box.querySelectorAll(".thumb").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
        try { useFinishedHead(await fileToImg(blob), t("Your photo from an earlier flyer. Drag or zoom if you want to adjust it.")); }
        catch (e) { $("headStatus").textContent = t("Could not open that picture."); }
      });
      box.appendChild(b);
    });
    $("pastPhotos").hidden = false;
  }, 700);
}$("aName").addEventListener("input", findLastFlyer);
$("aName").addEventListener("change", findLastFlyer);
$("toMine").addEventListener("click", (e) => { e.preventDefault(); $("mineCard").scrollIntoView({ behavior: "smooth", block: "start" }); setTimeout(() => $("mineName").focus(), 400); });
$("headFile").addEventListener("change", () => $("thumbs").querySelectorAll(".thumb").forEach((x) => x.setAttribute("aria-pressed", "false")));
/* back from the preview to the form */
document.querySelectorAll(".backBtn").forEach((b) => b.addEventListener("click", () => $("youCard").scrollIntoView({ behavior: "smooth", block: "start" })));
/* a photo that was already centered and fixed on a flyer goes in exactly as it was */
function useFinishedHead(img, msg) {
  S.photoSlot = null;
  head.img = img; head.lut = null; head.face = null; head.exact = true;
  head.base = { cx: img.naturalWidth / 2, cy: img.naturalHeight / 2, s: HEAD_W / img.naturalWidth };
  head.dx = 0; head.dy = 0; $("headZoom").value = 1; $("headLight").checked = false;
  $("headStatus").textContent = msg;
  $("headCtl").hidden = false; $("headEmpty").hidden = true; drawHead();
}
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
  S.photoSlot = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  $("headStatus").textContent = t("Fixing your photo…");
  try {
    const img = await fileToImg(file);
    const cv = normalize(img, 1600);
    head.img = cv; head.exact = false; head.dx = 0; head.dy = 0; $("headZoom").value = 1; $("headLight").checked = true;
    const face = await findFace(cv);
    head.face = face || null;
    if (face) {
      const s = (FACE.w * HEAD_W) / face.w;
      head.base = { cx: face.x + face.w / 2 + (0.5 - FACE.cx) * HEAD_W / s, cy: face.y + face.h / 2 + (0.5 - FACE.cy) * HEAD_H / s, s };
      $("headStatus").textContent = face.n > 1 ? t("I found more than one face and centered the biggest. Drag to adjust if needed.") : t("Centered on your face. Drag or zoom if you want to adjust it.");
    } else {
      const s = Math.max(HEAD_W / cv.width, HEAD_H / cv.height);
      head.base = { cx: cv.width / 2, cy: Math.min(cv.height / 2, HEAD_H / s / 2 + cv.height * 0.05), s };
      $("headStatus").textContent = face === undefined
        ? t("The face finder did not load (check your internet), so I placed the photo in the middle. Drag and zoom to center your face.")
        : t("I could not find a face in this photo. Drag and zoom to center it, or try a clearer photo.");
    }
    head.lut = makeLut(cv, head.face);
    $("headCtl").hidden = false; $("headEmpty").hidden = true; drawHead();
  } catch (err) { $("headStatus").textContent = err.message || t("Could not open that picture."); }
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
  $("propHint").textContent = (prop.img.width < 1000) ? t("This photo is small, so it may look soft. A bigger photo looks sharper.") : t("Drag the photo to choose what shows. The photo is not changed otherwise.");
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
  $("extraFacts").appendChild(row); applyLang(); translatePage();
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
  if (!f && (val("aName") || val("pAddr") || val("vAddr"))) f = "flyer";      /* a name with no plain letters still gets a link */
  if (f && f === S.folderBase && slug($("folder").value).startsWith(f)) return showLink();   /* already picked from this: just check it again */
  S.folderBase = f; S.folderN = 1;
  $("folder").value = f; showLink();
}
/* the first link name not used yet: name, name-2, name-3 ... */
async function nextFree(folder) {
  const base = folder.replace(/-\d{1,2}$/, "").slice(0, 56).replace(/-+$/, "");
  for (let n = 2; n <= 40; n++) {
    const f = base + "-" + n;
    const r = await callPublisher({ action: "exists", folder: f, password: S.password });
    if (r.ok && r.free) return f;
  }
  return null;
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
      if (S.editing && f === S.editing && r.ours) { $("linkState").textContent = t("✓ your flyer: it keeps this same link"); $("linkState").className = "ok"; return; }
      if (!r.free && !S.folderTouched && S.folderBase && S.folderN < 40) {
        S.folderN++; $("folder").value = S.folderBase.slice(0, 56).replace(/-+$/, "") + "-" + S.folderN; showLink(); return;
      }
      $("linkState").textContent = r.free ? t("✓ free") : t("— already used. A free name is picked when you put it online.");
      $("linkState").className = r.free ? "ok" : "warn";
    } catch (e) {}
  }, 500);
}

/* ---------------- read the form ---------------- */
function collect() {
  const need = (cond, msg, id) => { if (!cond) { const e = new Error(msg); e.field = id; throw e; } };
  const both = $("lang").value === "both";
  const name = val("aName").replace(/\s+/g, " ");
  need(S.type, t("Pick which flyer first."));
  need(name.split(" ").length >= 2, t("Write your first and last name."), "aName");
  need(digits(val("aPhone")).length >= 10, t("Write your cell phone with area code."), "aPhone");
  need(head.img, t("Upload your headshot."), "headFile");
  need(val("aTagEn"), t("Write the line under your name in English."), "aTagEn");
  if (both) need(val("aTagEs"), t("Write the line under your name in Spanish."), "aTagEs");
  const folder = slug($("folder").value);
  const parts = name.split(" ");
  const cfg = {
    type: S.type, lang: $("lang").value, folder, today: new Date().toISOString(),
    rating: RATING, areaEn: AREA.en, areaEs: AREA.es, leadUrl: PUBLISHER,
    agent: { name, first: parts[0], last: parts.slice(1).join(" "), title: val("aTitle") || "REALTOR®",
      phone: fmtPhone(val("aPhone")), tel: "+" + intl(val("aPhone")), wa: intl(val("aWa") || val("aPhone")),
      taglineEn: val("aTagEn"), taglineEs: val("aTagEs") || val("aTagEn"), calendar: isJonathan() }
  };
  if (S.type === "property") {
    need(val("pAddr"), t("Write the property address."), "pAddr");
    need(numOf(val("pPrice")), t("Write the price."), "pPrice");
    need(numOf(val("pTax")) !== null, t("Write the property taxes per year (the calculator needs them)."), "pTax");
    need(val("pNameEn"), t("Write the headline in English."), "pNameEn");
    need(val("pBodyEn"), t("Write the short description in English."), "pBodyEn");
    if (both) { need(val("pNameEs"), t("Write the headline in Spanish."), "pNameEs"); need(val("pBodyEs"), t("Write the short description in Spanish."), "pBodyEs"); }
    need(prop.img, t("Upload the property photo."), "propFile");
    const extra = [...document.querySelectorAll("#extraFacts .factRow")].map((r) => ({ en: r.querySelector(".fEn").value.trim(), es: both ? r.querySelector(".fEs").value.trim() : "" })).filter((x) => x.en || x.es);
    if (both) extra.forEach((x) => need(x.en && x.es, t("Each extra fact needs English and Spanish."), "addFact"));
    cfg.property = { address: val("pAddr"), price: numOf(val("pPrice")), taxes: numOf(val("pTax")),
      nameEn: val("pNameEn"), nameEs: val("pNameEs"), bodyEn: val("pBodyEn"), bodyEs: val("pBodyEs"),
      lot: numOf(val("pLot")), bldg: numOf(val("pBldg")), units: val("pUnits"), beds: val("pBeds"), baths: val("pBaths"),
      year: val("pYear"), zoning: val("pZone"), extra,
      down: Math.min(80, Math.max(0, Math.round(numOf(val("pDown")) ?? 20))),
      rate: Math.min(14, Math.max(4, Math.round((numOf(val("pRate")) ?? 7) * 4) / 4)), years: Number($("pYears").value), ogLine: "" };
  }
  if (S.type === "value") {
    need(val("vFirst"), t("Write the owner's first name."), "vFirst");
    need(val("vName"), t("Write the owner's full name (it goes on the booking)."), "vName");
    need(digits(val("vPhone")).length >= 10, t("Write the owner's phone with area code (it goes on the booking)."), "vPhone");
    need(val("vTown"), t("Write the town."), "vTown");
    need(val("vAddr").includes(","), t("Write the full address, like: 90 Lorraine St, Bridgeport, CT 06604"), "vAddr");
    const lo = numOf(val("vLow")), hi = numOf(val("vHigh"));
    need(lo && hi && lo < hi, t("Write the value range: the low number, then the high number."), "vLow");
    need(val("vTypeEn"), t("Write the type of home in English."), "vTypeEn");
    if (both) need(val("vTypeEs"), t("Write the type of home in Spanish."), "vTypeEs");
    cfg.value = { ownerFirst: val("vFirst"), ownerName: val("vName"), ownerPhone: fmtPhone(val("vPhone")),
      address: val("vAddr"), street: val("vAddr").split(",")[0].trim(), town: val("vTown"), townKind: $("vTownKind").value,
      low: lo, high: hi, homeTypeEn: val("vTypeEn"), homeTypeEs: val("vTypeEs"),
      beds: val("vBeds"), baths: val("vBaths"), units: val("vUnits"), living: numOf(val("vLiving")), bsmt: numOf(val("vBsmt")),
      lotAcres: val("vLot"), year: val("vYear"), consult: $("vConsult").value };
  }
  /* last, so the messages follow the order of the form */
  need(/^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(folder), t("Write a link name (letters, numbers and dashes)."), "folder");
  return cfg;
}
function formSnap() {
  const values = {};
  document.querySelectorAll("#youCard [id], #propCard [id], #valueCard [id], #finishCard [id]").forEach((el) => {
    if (!/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || el.type === "file" || el.type === "range" || el.type === "checkbox") return;
    values[el.id] = el.value;
  });
  const facts = [...document.querySelectorAll("#extraFacts .factRow")].map((r) => [r.querySelector(".fEn").value, r.querySelector(".fEs").value]);
  return { v: 1, type: S.type, values, facts };
}
function titleOf(cfg) {
  if (cfg.type === "buysell") return "Buy or sell — " + cfg.agent.name;
  if (cfg.type === "property") return "Property — " + cfg.property.address;
  return "Home value — " + cfg.value.address;
}

/* ---------------- build + preview ---------------- */
let cssP = null;
const getCss = () => (cssP = cssP || fetch("flyer.css?v=20261228b").then((r) => { if (!r.ok) throw new Error("css"); return r.text(); }));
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
  let html = window.FlyerBuild.build(cfg, css);
  /* the form itself rides inside the page (not shown), so "Change it" can open it again later */
  const at = html.lastIndexOf("</body>");
  if (at > 0) html = html.slice(0, at) + '<script type="application/json" id="flyerForm">' + JSON.stringify(formSnap()).replace(/</g, "\\u003c") + "</script>\n" + html.slice(at);
  const headJpg = $("headCanvas").toDataURL("image/jpeg", 0.9);
  if (S.photoSlot) { const slot = S.photoSlot; fetch(headJpg).then((r) => r.blob()).then((bl) => { keepPhoto(cfg.agent.name, bl, slot); pastFor = ""; }); }   /* only a photo they uploaded; one slot per upload, so dragging it around does not pile up copies */
  const logo = await urlToDataUrl("assets/las-americas-logo.png");
  const assets = { "headshot.jpg": headJpg, "las-americas-logo.png": logo };
  if (cfg.type === "property") assets["property.jpg"] = $("propCanvas").toDataURL("image/jpeg", 0.86);
  return { cfg, html, assets };
}
function frameLoaded(fr, html) { return new Promise((res) => { fr.onload = () => res(); fr.srcdoc = html; }); }
/* a picture that came out empty (one color) does not count */
async function looksBlank(jpg) {
  if (!jpg) return true;
  const im = await loadImg(jpg), c = document.createElement("canvas"); c.width = 60; c.height = 32;
  const x = c.getContext("2d"); x.drawImage(im, 0, 0, 60, 32);
  const d = x.getImageData(0, 0, 60, 32).data; let lo = 255, hi = 0;
  for (let i = 0; i < d.length; i += 4) { const v = (d[i] + d[i + 1] + d[i + 2]) / 3; if (v < lo) lo = v; if (v > hi) hi = v; }
  return hi - lo < 25;
}
/* the simpler link picture: black and green, the agent's photo, name, title and line, and the logo */
async function simpleSharePic(cfg) {
  try { await Promise.all([document.fonts.load('900 60px "Archivo"'), document.fonts.load('600 30px "Archivo"')]); } catch (e) {}
  const W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(300, 300, 40, 300, 300, 700); g.addColorStop(0, "rgba(132,196,65,.38)"); g.addColorStop(1, "rgba(132,196,65,0)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const round = (px, py, w, h, r) => { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); };
  const hw = 430, hh = Math.round(hw * 870 / 800), hx = 80, hy = Math.round((H - hh) / 2);
  x.save(); round(hx, hy, hw, hh, 28); x.clip(); x.drawImage($("headCanvas"), hx, hy, hw, hh); x.restore();
  round(hx, hy, hw, hh, 28); x.lineWidth = 4; x.strokeStyle = "#84c441"; x.stroke();
  const tx = 580, maxW = W - tx - 60;
  try { const logo = await loadImg("assets/las-americas-logo.png"); const lh = 74; x.drawImage(logo, tx, 70, logo.naturalWidth * lh / logo.naturalHeight, lh); } catch (e) {}
  const fit = (text, weight, size, min) => { let s = size; do { x.font = weight + " " + s + 'px "Archivo", system-ui, sans-serif'; if (x.measureText(text).width <= maxW) break; s -= 2; } while (s > min); return s; };
  const lines = (text, maxLines) => { const out = []; let cur = ""; String(text || "").split(/\s+/).forEach((w) => { const n = cur ? cur + " " + w : w; if (x.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; }); if (cur) out.push(cur); return out.slice(0, maxLines); };
  x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
  /* state rule: the brokerage name is written as big as the agent name */
  const ns = fit(cfg.agent.name, "900", 52, 30); x.fillText(cfg.agent.name, tx, 236);
  const bl = ["Las Americas", "Real Estate"]; bl.forEach((l, i) => x.fillText(l, tx, 236 + (i + 1) * Math.round(ns * 1.12)));
  const ty = 236 + bl.length * Math.round(ns * 1.12) + 48;
  x.fillStyle = "#84c441"; fit(cfg.agent.title, "800", 30, 20); x.fillText(cfg.agent.title, tx, ty);
  const line = cfg.lang === "en" ? cfg.agent.taglineEn : cfg.agent.taglineEs;
  x.fillStyle = "#e6e6e6"; x.font = '600 30px "Archivo", system-ui, sans-serif';
  lines(line, 2).forEach((l, i) => x.fillText(l, tx, ty + 56 + i * 40));
  return c.toDataURL("image/jpeg", 0.88);
}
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
  pubWait(); S.shareJpg = null;
  let b;
  try { b = await buildAll(); }
  catch (err) {
    const msg = err.message || t("Something is missing.");
    $("formErr").textContent = msg;
    if (!$("previewCard").hidden) $("shareStatus").textContent = t("Not updated yet:") + " " + msg;
    $("publishBtn").textContent = t("Put it online"); $("publishBtn").disabled = true;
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
  $("shareStatus").textContent = wasHidden ? t("Making the picture…") : t("Updating the picture…");
  let jpg = null;
  try { jpg = await makeSharePic(withAssets(b.html, b.assets)); if (await looksBlank(jpg)) jpg = null; }
  catch (err) { console.warn(err); }
  if (my !== buildNo) return;
  /* iPhones often refuse to turn the whole page into a picture: then draw a simpler one, so the flyer can still go online */
  if (!jpg) { try { jpg = await simpleSharePic(b.cfg); } catch (err) { console.warn(err); } }
  if (my !== buildNo) return;
  if (jpg) { S.shareJpg = jpg; $("sharePic").src = jpg; $("shareStatus").textContent = ""; }
  else $("shareStatus").textContent = t("I could not make the picture (check your internet and press See the flyer again).");
  pubReady();
}
function previewStale() {
  if ($("previewCard").hidden) return;
  liveNo++; S.shareJpg = null; pubWait(); $("result").hidden = true;
  $("shareStatus").textContent = t("Updating the preview…");
  clearTimeout(changeTimer); changeTimer = setTimeout(() => showPreview(false), 900);
}
$("appView").addEventListener("input", previewStale);
$("appView").addEventListener("change", previewStale);
$("previewBtn").addEventListener("click", () => { clearTimeout(changeTimer); showPreview(true); });

/* ---------------- publish ---------------- */
function pubWait() { $("publishBtn").disabled = true; $("publishBtn").textContent = t("Getting it ready…"); }
function pubReady() { $("publishBtn").textContent = t("Put it online"); $("publishBtn").disabled = !PUBLISHER; }
$("publishBtn").addEventListener("click", async () => {
  let b = S.built;
  if ($("publishBtn").dataset.busy) return;
  $("pubErr").textContent = "";
  if (!b) { $("pubErr").textContent = t("Press See the flyer first."); return; }
  $("publishBtn").dataset.busy = "1"; $("publishBtn").disabled = true;
  /* never stop without a word: no picture yet means make the simple one now */
  if (!S.shareJpg) { try { S.shareJpg = await simpleSharePic(b.cfg); $("sharePic").src = S.shareJpg; $("shareStatus").textContent = ""; } catch (e) { $("pubErr").textContent = t("Could not make the picture. Press See the flyer again."); delete $("publishBtn").dataset.busy; pubReady(); return; } }
  $("publishBtn").innerHTML = '<span class="spin"></span> ' + t("Putting it online…"); $("publishBtn").disabled = true;
  try {
    let ex = await callPublisher({ action: "exists", folder: b.cfg.folder, password: S.password });
    if (!ex.ok) throw new Error(t(ex.msg) || t("Could not check the link name."));
    if (S.editing && b.cfg.folder === S.editing && ex.ours) {
      /* "Change it": the same flyer, same link, updated */
    } else if (!ex.free) {
      /* a new flyer never replaces another one: it takes the next free name */
      const free = await nextFree(b.cfg.folder);
      if (!free) throw new Error(t("Could not find a free link name. Change the link name and try again."));
      $("folder").value = free; S.folderTouched = true; showLink();
      b = await buildAll(); S.built = b;
      ex = { ok: true, free: true };
    }
    const send = () => {
      const files = [{ path: "index.html", b64: btoa(unescape(encodeURIComponent(b.html))) }];
      files.push({ path: "assets/headshot.jpg", b64: b.assets["headshot.jpg"].split(",")[1] });
      files.push({ path: "assets/las-americas-logo.png", b64: b.assets["las-americas-logo.png"].split(",")[1] });
      files.push({ path: "assets/share-preview.jpg", b64: S.shareJpg.split(",")[1] });
      if (b.assets["property.jpg"]) files.push({ path: "assets/property.jpg", b64: b.assets["property.jpg"].split(",")[1] });
      return callPublisher({ action: "publish", password: S.password, folder: b.cfg.folder, title: titleOf(b.cfg), by: b.cfg.agent.name, update: !ex.free, files });
    };
    let r = await send();
    if (!r.ok && r.code === "taken") {
      /* someone else took this name a second ago: take the next free one */
      const free = await nextFree(b.cfg.folder);
      if (!free) throw new Error(t("Could not find a free link name. Change the link name and try again."));
      $("folder").value = free; S.folderTouched = true; showLink();
      b = await buildAll(); S.built = b; ex = { ok: true, free: true };
      r = await send();
    }
    if (!r.ok) throw new Error(r.code === "server" ? t("The website did not take it this time. Wait a minute and press Put it online again.") : (t(r.msg) || t("It did not go online.")));
    /* from now on this is their flyer: fixing a typo and pressing Put it online again updates it, it does not make a second one */
    S.editing = b.cfg.folder; S.folderTouched = true;
    $("result").hidden = false; $("sendTip").hidden = true;
    $("resultTitle").textContent = r.updated ? t("Your flyer is updated") : t("Your flyer is online");
    $("resultLink").textContent = r.url; $("openBtn").href = r.url;
    waitLive(r.url, b.html);
    localStorage.setItem("fmName", b.cfg.agent.name); if (!val("mineName")) $("mineName").value = b.cfg.agent.name;
  } catch (err) {
    $("pubErr").textContent = err.message || t("It did not go online. Try again.");
    if (/password/i.test(err.message || "")) { sessionStorage.removeItem("fmPw"); }
  }
  delete $("publishBtn").dataset.busy;
  if (S.shareJpg) pubReady(); else pubWait();     /* they changed something while it was going online: it rebuilds first */
});
$("copyBtn").addEventListener("click", () => copyWithFlash($("copyBtn"), $("resultLink").textContent, "Copy the link"));
/* The Copy button only appears once the website shows THIS version of the page and its picture.
   A link sent before that makes WhatsApp/Messages remember "no preview" for it. */
let liveNo = 0;
function shareReady(on) {
  $("shareRow").hidden = false;
  ["shareBtn", "copyBtn"].forEach((id) => { $(id).disabled = !on; });
  $("shareBtn").textContent = on ? t("Share it") : t("Getting it ready…");
}
async function waitLive(url, html) {
  const my = ++liveNo;
  shareReady(false); $("sendTip").hidden = true;
  $("liveState").textContent = t("Putting it on the website. This takes about a minute. The Share button turns on when it is ready.");
  const img = url + "assets/share-preview.jpg";
  for (let i = 0; i < 48; i++) {
    try {
      const p = await fetch(url + "?t=" + Date.now(), { cache: "no-store" });
      if (my !== liveNo) return;
      if (p.ok && (await p.text()) === html) {
        const q = await fetch(img + "?t=" + Date.now(), { cache: "no-store" });
        if (q.ok && my === liveNo) {
          shareReady(true); $("sendTip").hidden = false;
          $("liveState").textContent = t("✓ It is live, with its picture. You can send it now.");
          return;
        }
      }
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 5000));
    if (my !== liveNo) return;
  }
  shareReady(true); $("sendTip").hidden = false;
  $("liveState").textContent = t("The website is slow today. Press Open it first: only send the link once it opens and shows the new version.");
}

/* ---------------- fresh link: same flyer, a link the message apps have not seen yet ---------------- */
function freshLink(url) { return url + "?v=" + Date.now().toString(36).slice(-5); }
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
  try {                                   /* older phones and in-app browsers */
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch (e) { return false; }
}
async function copyWithFlash(btn, text, label) {
  const ok = await copyText(text);
  btn.textContent = ok ? t("Copied ✓ Paste it in your message.") : t("Press and hold the link to copy it.");
  setTimeout(() => { btn.textContent = t(label); }, ok ? 2500 : 5000);
}
/* the link goes alone, with no words around it, so WhatsApp and Messages show the picture */
async function shareLink(btn, url, label) {
  if (navigator.share) {
    try { await navigator.share({ url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }   /* they closed the menu */
  }
  copyWithFlash(btn, url, label);
}
$("shareBtn").addEventListener("click", () => shareLink($("shareBtn"), $("resultLink").textContent, "Share it"));
$("freshBtn").addEventListener("click", () => copyWithFlash($("freshBtn"), freshLink($("resultLink").textContent), "No picture showed? Copy a fresh link"));

/* ---------------- your flyers: find them, copy the link, or change one ---------------- */
let mineFlyers = null;
$("mineName").value = localStorage.getItem("fmName") || "";
$("mineBtn").addEventListener("click", showMine);
$("mineName").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); showMine(); } });
async function showMine() {
  const name = val("mineName").replace(/\s+/g, " ");
  mineFlyers = null; $("mineList").textContent = "";
  if (name.split(" ").length < 2) { $("mineState").textContent = t("Write your first and last name, as on your flyers."); return; }
  localStorage.setItem("fmName", name);
  $("mineState").textContent = t("Looking…");
  try {
    const r = await callPublisher({ action: "list", by: name, password: S.password });
    if (!r.ok) { $("mineState").textContent = t(r.msg) || t("Could not get your flyers. Check your internet and try again."); return; }
    mineFlyers = r.flyers || [];
    $("mineState").textContent = mineFlyers.length ? "" : t("No flyers made with this app under that name yet.");
    renderMine();
  } catch (e) { $("mineState").textContent = t("Could not get your flyers. Check your internet and try again."); }
}
function renderMine() {
  const box = $("mineList"); box.textContent = "";
  if (!mineFlyers) return;
  mineFlyers.forEach((f) => {
    const url = SITE + f.folder + "/";
    const item = document.createElement("div"); item.className = "mineItem";
    const title = document.createElement("b");
    const parts = String(f.title || f.folder).split(" — ");
    title.textContent = parts.length > 1 ? t(parts[0]) + " — " + parts.slice(1).join(" — ") : parts[0];
    const when = document.createElement("span"); when.className = "when";
    const d = new Date(f.at);
    when.textContent = t("Made") + " " + (isNaN(d) ? "" : d.toLocaleDateString(UI.lang === "es" ? "es-US" : "en-US", { month: "long", day: "numeric", year: "numeric" })) + " · " + url.replace("https://", "");
    const row = document.createElement("div"); row.className = "row";
    const open = document.createElement("a"); open.className = "btn btn-ghost"; open.href = url; open.target = "_blank"; open.rel = "noopener"; open.textContent = t("Open it");
    const share = document.createElement("button"); share.type = "button"; share.className = "btn btn-lime"; share.textContent = t("Share it");
    share.addEventListener("click", () => shareLink(share, url, "Share it"));
    const copy = document.createElement("button"); copy.type = "button"; copy.className = "btn btn-ghost"; copy.textContent = t("Copy link");
    copy.addEventListener("click", () => copyWithFlash(copy, url, "Copy link"));
    const change = document.createElement("button"); change.type = "button"; change.className = "btn btn-ghost"; change.textContent = t("Change it");
    change.addEventListener("click", () => loadFlyer(f.folder));
    const fresh = document.createElement("button"); fresh.type = "button"; fresh.className = "btn btn-ghost"; fresh.textContent = t("No picture? Fresh link");
    fresh.addEventListener("click", () => copyWithFlash(fresh, freshLink(url), "No picture? Fresh link"));
    row.append(share, open, copy, change, fresh);
    item.append(title, when, row); box.appendChild(item);
  });
}
async function getBlob(url) {
  const r = await fetch(url + "?t=" + Date.now(), { cache: "no-store" });
  if (!r.ok) throw new Error("http " + r.status);
  return r.blob();
}
/* a value written into an older flyer page as  var NAME = {...};  */
function pageVar(html, name) {
  const at = html.indexOf("var " + name + " = ");
  if (at < 0) return null;
  let i = at + name.length + 7, depth = 0, inStr = false, esc = false;
  const start = i;
  for (; i < html.length; i++) {
    const c = html[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) break; }
  }
  try { return JSON.parse(html.slice(start, i + 1)); } catch (e) { return null; }
}
/* older buy-or-sell flyers kept no form, but the page itself still says who the agent is */
function oldSnap(html) {
  if (!/id="buyForm"/.test(html)) return null;
  const A = pageVar(html, "AGENT"), T = pageVar(html, "T");
  if (!A || !T || !A.name) return null;
  const pm = html.match(/var PHONE = "(\d+)"/);
  const cell = digits(A.tel || "").slice(-10), wa = pm ? pm[1].slice(-10) : "";
  const tagEn = (T.en && T.en.tagline) || "", tagEs = (T.es && T.es.tagline) || "";
  return { v: 0, type: "buysell", facts: [], values: {
    aName: A.name, aTitle: A.title || "REALTOR®", aPhone: fmtPhone(cell), aWa: wa && wa !== cell ? fmtPhone(wa) : "",
    aTagEn: tagEn || tagEs, aTagEs: tagEs, lang: T.es ? "both" : "en" } };
}
async function loadFlyer(folder) {
  $("mineState").textContent = t("Opening your flyer…");
  try {
    const base = SITE + folder + "/";
    const html = await (await getBlob(base)).text();
    const m = html.match(/<script type="application\/json" id="flyerForm">([\s\S]*?)<\/script>/);
    const snap = m ? JSON.parse(m[1]) : oldSnap(html);
    if (!snap) { $("mineState").textContent = t("This flyer was made before changes were possible. Make it again with the same link name to replace it."); return; }
    const typeBtn = document.querySelector('.type[data-type="' + snap.type + '"]');
    if (!typeBtn) throw new Error("type");
    typeBtn.click();
    Object.entries(snap.values || {}).forEach(([id, v]) => { const el = $(id); if (el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && el.type !== "file") el.value = v; });
    $("extraFacts").textContent = ""; (snap.facts || []).forEach(([en, es]) => addFact(en, es));
    S.folderTouched = true; S.editing = folder; $("folder").value = folder;
    /* the photos come back exactly as they were published */
    useFinishedHead(await fileToImg(await getBlob(base + "assets/headshot.jpg")), t("Your photo from this flyer."));
    if (snap.type === "property") {
      prop.img = normalize(await fileToImg(await getBlob(base + "assets/property.jpg")), 2400); prop.ox = 0.5; prop.oy = 0.5;
      $("propEmpty").hidden = true; drawProp();
    }
    applyLang(); updateCalNote(); showLink(); drawHead(); findLastFlyer();
    $("mineState").textContent = t("Your flyer is open below. Change what you need, then press See the flyer.");
    $("youCard").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { console.warn(e); $("mineState").textContent = t("Could not open that flyer. Check your internet and try again."); }
}

/* for testing */
window.FM = { simpleSharePic, looksBlank, head, prop, collect, buildAll, makeSharePic, findFace, normalize, loadImg, FACE, S, waitLive, loadFlyer, formSnap, t, UI };
