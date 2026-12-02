/* Custom label and tag request designer for mgmehta.in. Runs inside a shadow root (#studio) so the site's styles and these styles never mix.
   It shows no rates: the customer designs, adds artwork and company details, and sends the request on WhatsApp. */
(function () {
const host = document.getElementById("studio"), tpl = document.getElementById("studio-template");
if (!host || !tpl || !host.attachShadow) return;
const root = host.attachShadow({ mode: "open" });
root.appendChild(tpl.content.cloneNode(true));
const rootEl = root.getElementById("ls");
/* ===================== EDIT HERE: the options shown on the page ===================== */
const CONFIG = {
  contact: { whatsapp: "919727771607", display: "97277 71607" },
  minQty: 5000,   // labels: this many pieces or more. Tags: only multiples of this number.
  /* 20 most used sizes: [length, width, unit]. Sizes are WITHOUT stitching margin. */
  sizes: [[2.5,1,"in"],[2,1.5,"in"],[2,0.5,"in"],[3,1.5,"in"],[75,20,"mm"],[2.5,1.25,"in"],[2.5,1.75,"in"],[2.3,1.5,"in"],[2.75,1,"in"],[5,1.25,"in"],
          [3,1.25,"in"],[3,1,"in"],[3.5,1.5,"in"],[2.75,0.5,"in"],[2,1,"in"],[4.5,1.25,"in"],[4,1.5,"in"],[40,20,"mm"],[2.5,1.5,"in"],[3.75,0.75,"in"]],
  tagSizes: [[32,113,"mm"],[50,85,"mm"],[45,100,"mm"],[56,89,"mm"],[50,100,"mm"],[58,108,"mm"],[72,87,"mm"]],   // hang tag sizes (width x height, mm)
  /* Cut styles. Stitching margins are added outside the size: centre fold 0.5 inch at the top, cut fold 0.5 inch at both ends, cut seal 1 inch on one side. */
  finishes: [
    { id: "roll", name: "Roll form" }, { id: "cut", name: "Cut fold" }, { id: "centre", name: "Centre fold" }, { id: "seal", name: "Cut seal" }, { id: "meter", name: "Meter fold" }
  ],
  colours: [   // 20 named colours, used for label / tag colour, printed background and writing colour
    ["Royal Blue","#1f4fbf"],["Navy Blue","#1d2f57"],["Sky Blue","#7ec0ee"],["Black","#111111"],["White","#ffffff"],["Off White","#f4efe6"],["Cream","#efe3c2"],
    ["Yellow","#f3cf2f"],["Red","#c8261e"],["Maroon","#6d1420"],["Orange","#ee7b1c"],["Green","#2e9b4f"],["Bottle Green","#14503a"],["Pink","#e88aa8"],
    ["Purple","#6b3a8f"],["Grey","#8b9298"],["Brown","#6f4527"],["Gold","#c9a227"],["Silver","#b9bec4"],["Turquoise","#1fa6a3"]
  ].map(([name, hex]) => ({ id: name.toLowerCase().replace(/ /g, "_").replace("off_white","offwhite"), name, hex })),
  products: {
    woven: { name: "Woven", note: "Damask weave, sharp detail", kind: "woven",
      qualities: [{ id: "low", name: "Low" }, { id: "med", name: "Medium" }, { id: "high", name: "High" }],
      bases: ["#ffffff","#111111","#1d2f57","#b3261e","#e8dcc3","#7d8791","#4b5a3a","#1f5fbf"] },
    satin: { name: "Satin", note: "Smooth glossy finish, printed", kind: "printed",
      variants: [
        { id: "w_reg",   name: "White, regular",                         base: "#ffffff" },
        { id: "w_bord",  name: "White, bordered",                        base: "#ffffff", border: true },
        { id: "b_reg",   name: "Black, silver print",                    base: "#111111", art: "silver" },
        { id: "b_bord",  name: "Black bordered, silver print",           base: "#111111", art: "silver", border: true },
        { id: "w_back",  name: "White, backside print",                  base: "#ffffff" },
        { id: "w_bback", name: "White bordered, backside print",         base: "#ffffff", border: true },
        { id: "n_bord",  name: "Navy blue, bordered",                    base: "#1d2f57", art: "white", border: true },
        { id: "b_wsp",   name: "Black bordered, white screen print",     base: "#111111", art: "white", border: true },
        { id: "b_wspb",  name: "Black bordered, white print + backside", base: "#111111", art: "white", border: true }
      ] },
    taffeta: { name: "Taffeta", note: "Crisp, light, high sheen", kind: "printed", variants: [{ id: "reg", name: "Regular", base: "#ffffff" }] },
    cotton: { name: "Cotton", note: "Cotton tape, soft natural feel", kind: "printed", variants: [{ id: "cream", name: "Cream", base: "#f1e8d2" }, { id: "white", name: "White", base: "#ffffff" }] },
    tag: { name: "Hang tag", note: "UV / matt paper tags", kind: "tag", bases: ["#ffffff","#f1e8d2","#111111","#1d2f57","#b3261e","#d9b44a","#7d8791"] }
  }
};
CONFIG.artColors = [{ id: "orig", name: "Original colours", hex: null }, ...CONFIG.colours];
const CUTIMG = window.STUDIO_IMG || {};
const CARE = [
  ["Wash", [["Machine wash cold", "tub", { d: 1 }], ["Machine wash warm", "tub", { d: 2 }], ["Machine wash hot", "tub", { d: 3 }], ["Wash at 30°C", "tub", { t: "30" }], ["Wash at 40°C", "tub", { t: "40" }], ["Wash at 60°C", "tub", { t: "60" }], ["Delicate wash", "tub", { bars: 1 }], ["Hand wash", "tub", { hand: 1 }], ["Do not wash", "tub", { x: 1 }]]],
  ["Bleach", [["Any bleach", "tri", {}], ["Non-chlorine bleach only", "tri", { lines: 1 }], ["Do not bleach", "tri", { fill: 1, x: 1 }]]],
  ["Dry", [["Tumble dry low", "tum", { d: 1 }], ["Tumble dry medium", "tum", { d: 2 }], ["Tumble dry high", "tum", { d: 3 }], ["Do not tumble dry", "tum", { x: 1 }], ["Hang dry", "sq", { hang: 1 }], ["Drip dry", "sq", { drip: 1 }], ["Dry flat", "sq", { flat: 1 }], ["Dry in shade", "sq", { shade: 1 }], ["Do not wring", "wring", { x: 1 }]]],
  ["Iron", [["Iron low", "iron", { d: 1 }], ["Iron medium", "iron", { d: 2 }], ["Iron high", "iron", { d: 3 }], ["Do not steam", "iron", { nosteam: 1 }], ["Do not iron", "iron", { x: 1 }]]],
  ["Dry clean", [["Dry clean", "circ", {}], ["Do not dry clean", "circ", { x: 1 }]]]
];
const CARE_MAP = Object.fromEntries(CARE.flatMap(([g, items]) => items.map(([n, k, o]) => [n, [k, o]])));
const POS = [["top", "Top"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"], ["centre", "Centre"], ["back", "Back side"]];
/* ======================================================================================================================= */

const $ = id => root.getElementById(id);
const fmt = n => Number(n).toLocaleString("en-IN");
const r2 = x => Math.round(x * 100) / 100;
const num = x => String(Math.round(x * 100) / 100);
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

const S = { product: "woven", variant: "w_reg", quality: "med", size: 0, orient: "wide", seal: "top", finish: "roll", colours: 1, bgOn: false, bgIdx: 0, baseIdx: CONFIG.colours.findIndex(c => c.id === "white"), rot: 0, care: [], carePos: "bottom", careMode: "both", sample: false, customOn: false, custom: { l: 60, b: 25, u: "mm" }, msgs: [],
  layout: "both", art: "orig", text: "YOUR BRAND", qty: 0, bySize: false, rows: [],
  tag: { back: "none", foil: false, plastic: false, dori: "none", fitting: false, paste: false },
  logo: null, file: null, fileObj: null };

const prod = () => CONFIG.products[S.product];
const variant = () => { const P = prod(); return P.variants ? (P.variants.find(v => v.id === S.variant) || P.variants[0]) : null; };
const finishObj = () => CONFIG.finishes.find(f => f.id === S.finish);
const sizeList = () => prod().kind === "tag" ? CONFIG.tagSizes : CONFIG.sizes;
const sizeArea = i => { const [L, B, u] = sizeList()[i]; return u === "mm" ? (L * B) / 645.16 : L * B; };
const sizeOrder = () => sizeList().map((s, i) => i).sort((a, b) => sizeArea(a) - sizeArea(b));
const curSize = () => S.customOn ? [S.custom.l, S.custom.b, S.custom.u] : sizeList()[S.size];
const curName = () => { const [L, B, u] = curSize(); return `${L} × ${B} ${u === "mm" ? "mm" : "inch"}${S.customOn ? " (custom)" : ""}`; };
const sizeName = i => { const [L, B, u] = sizeList()[i]; return `${L} × ${B} ${u === "mm" ? "mm" : "inch"}`; };
const totalQty = () => S.bySize ? S.rows.reduce((a, r) => a + (+r.qty || 0), 0) : S.qty;

/* size of the artwork area (without stitching margin) */
function dims() {
  const [L, B, u] = curSize(), mm = u === "mm", Li = mm ? L / 25.4 : L, Bi = mm ? B / 25.4 : B, long = S.orient === "long" && prod().kind !== "tag";
  return { L, B, u, wIn: long ? Bi : Li, hIn: long ? Li : Bi, wTxt: long ? B : L, hTxt: long ? L : B, area: u === "mm" ? (L * B) / 645.16 : L * B };
}
/* stitching margin in inches, added outside the size */
function margins() {
  const P = prod(), d = dims(), m = { top: 0, bottom: 0, left: 0, right: 0 }, f = S.finish;
  if (P.kind === "tag") return m;
  if (f === "centre") m.top = 0.5;
  else if (f === "cut") { if (d.hIn > d.wIn) { m.top = 0.5; m.bottom = 0.5; } else { m.left = 0.5; m.right = 0.5; } }
  else if (f === "seal") m[S.seal] = 1;
  return m;
}
function marginText() {
  const m = margins(), parts = [];
  if (m.top && m.bottom) parts.push(`${m.top} inch at the top and bottom`); else { if (m.top) parts.push(`${m.top} inch at the top`); if (m.bottom) parts.push(`${m.bottom} inch at the bottom`); }
  if (m.left && m.right) parts.push(`${m.left} inch on the left and right`); else { if (m.left) parts.push(`${m.left} inch on the left`); if (m.right) parts.push(`${m.right} inch on the right`); }
  return parts.join(", ");
}
function cutSize() { const d = dims(), m = margins(), w = d.wIn + m.left + m.right, h = d.hIn + m.top + m.bottom; return { w, h, area: w * h }; }

/* ---------- checks (no pricing on this page) ---------- */
function check() {
  const qty = totalQty(); let err = "";
  if (S.bySize) {
    for (const r of S.rows) { if (!String(r.name).trim()) { err = "Write a size name in every row."; break; } if (!((+r.qty || 0) > 0)) { err = "Enter the number of pieces for every size."; break; } }
  }
  if (!err && S.customOn) { const [cl, cb, cu] = curSize(), f = cu === "mm" ? 1 : 25.4; if (!(cl * f >= 5 && cl * f <= 300 && cb * f >= 5 && cb * f <= 300)) err = "Enter a custom size between 5 and 300 mm on each side."; }
  if (!err && !(qty > 0)) err = "Enter the quantity you need, in step 7.";
  const qtyErr = qtyRule(qty); if (!err && qtyErr) err = qtyErr;
  return { qty, err, qtyErr };
}
/* quantity rules: hang tags only in multiples of 5,000; labels 5,000 pieces or more (the total, when sizes are listed separately) */
function qtyRule(qty) {
  if (!(qty > 0)) return "";
  const m = CONFIG.minQty;
  if (prod().kind === "tag") return qty >= m && qty % m === 0 ? "" : `Hang tags are made in multiples of ${fmt(m)} pieces, for example ${fmt(m)}, ${fmt(m * 2)} or ${fmt(m * 3)}.`;
  if (qty >= m) return "";
  return S.bySize ? `The total of all sizes must be at least ${fmt(m)} pieces.` : `Labels start at ${fmt(m)} pieces. Please enter ${fmt(m)} or more.`;
}
function describe() {
  const P = prod(); let mid = "";
  if (P.kind === "woven") mid = P.qualities.find(q => q.id === S.quality).name + " quality";
  else if (P.kind === "printed") mid = variant().name + `, ${S.colours} colour${S.colours > 1 ? "s" : ""}` + (S.bgOn ? ", printed background" : "");
  else mid = "UV / matt, " + (S.tag.paste ? "700 gsm pasting" : "350 gsm");
  const fin = P.kind === "tag" ? "" : ", " + finishObj().name.toLowerCase() + (S.orient === "long" ? ", long" : "");
  return `${P.name}, ${mid}, ${curName()}${fin}${S.sample && S.product === "woven" ? ", sample first" : ""}`;
}

/* ---------- option builders ---------- */
function btn(parent, html, pressed, onClick, cls = "opt") {
  const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = html;
  b.setAttribute("aria-pressed", pressed ? "true" : "false"); b.addEventListener("click", onClick); parent.appendChild(b); return b;
}
function lbl(parent, text) { const d = document.createElement("div"); d.className = "lbl"; d.textContent = text; parent.appendChild(d); }
function group(parent, cls = "opts") { const d = document.createElement("div"); d.className = cls; parent.appendChild(d); return d; }

function setProduct(id) {
  const wasTag = prod().kind === "tag"; S.product = id; const P = prod(); if (wasTag !== (P.kind === "tag")) { S.size = 0; S.customOn = false; } S.sample = false;
  S.qty = 0; S.bySize = false; S.rows = []; S.baseIdx = CONFIG.colours.findIndex(c => c.id === "white"); S.bgOn = false; S.bgIdx = 0;
  if (P.variants) S.variant = P.variants[0].id;
  const v = variant(); if (v && v.art) S.art = v.art; else if (S.art === "silver" || S.art === "white") S.art = "orig";
  refresh();
}
function buildProducts() {
  const el = $("prods"); el.innerHTML = "";
  Object.entries(CONFIG.products).forEach(([id, p]) => btn(el, `<b>${p.name}</b><span>${p.note}</span>`, id === S.product, () => setProduct(id)));
}
function buildStep2() {
  const P = prod(), el = $("s2c"); el.innerHTML = ""; const g = group(el);
  if (P.kind === "woven") { $("s2t").textContent = "Quality"; P.qualities.forEach(q => btn(g, `<b>${q.name}</b>`, q.id === S.quality, () => { S.quality = q.id; refresh(); })); }
  else if (P.kind === "printed") {
    $("s2t").textContent = S.product === "cotton" ? "Colour" : "Style";
    P.variants.forEach(v => btn(g, `<b>${v.name}</b>`, v.id === S.variant, () => { S.variant = v.id; if (v.art) S.art = v.art; refresh(); }));
  } else { $("s2t").textContent = "Tag type"; btn(g, "<b>UV / matt</b>", true, () => {}); }
}
function buildStep3() {
  const P = prod(), el = $("s3c"); el.innerHTML = "";
  if (S.customOn) {
    const tg = P.kind === "tag";
    lbl(el, tg ? "Custom tag size (width × height)" : "Custom label size (length × width, without stitching margin)");
    const r = document.createElement("div"); r.className = "qrow"; r.style.marginTop = "0";
    r.innerHTML = `<input type="number" id="cuL" min="1" step="any" inputmode="decimal" aria-label="${tg ? "Width" : "Length"}" value="${S.custom.l}"><span>×</span><input type="number" id="cuB" min="1" step="any" inputmode="decimal" aria-label="${tg ? "Height" : "Width"}" value="${S.custom.b}">`;
    el.appendChild(r);
    const upd = () => { S.custom.l = +$("cuL").value || 0; S.custom.b = +$("cuB").value || 0; chipText(); draw(); updateSummary(); };
    $("cuL").addEventListener("input", upd); $("cuB").addEventListener("input", upd);
    const gu = group(el); gu.style.marginTop = "8px";
    [["mm", "mm"], ["in", "inch"]].forEach(([id, n]) => btn(gu, n, S.custom.u === id, () => { S.custom.u = id; refresh(); }));
    const nt = document.createElement("p"); nt.className = "note"; nt.textContent = "Allowed: 5 to 300 mm on each side."; el.appendChild(nt);
  } $("s3t").textContent = P.kind === "tag" ? "Size and options" : "Size and cut style";
  if (P.kind !== "tag") {
    lbl(el, "Direction"); let g0 = group(el);
    [["wide", "Wide (length across)"], ["long", "Long (length up)"]].forEach(([id, n]) => btn(g0, n, S.orient === id, () => { S.orient = id; refresh(); }));
    lbl(el, "Cut style"); g0 = group(el, "fgrid");
    CONFIG.finishes.forEach(f => btn(g0, `<img class="fthumb" src="${CUTIMG[f.id]}" alt=""><b>${f.name}</b>`, f.id === S.finish, () => { S.finish = f.id; refresh(); }, "opt fopt"));
    if (S.finish === "seal") {
      lbl(el, "Put the 1 inch stitching margin on"); g0 = group(el);
      [["top", "Top"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]].forEach(([id, n]) => btn(g0, n, S.seal === id, () => { S.seal = id; refresh(); }));
    }
    return;
  }
  const T = S.tag;
  lbl(el, "Paper"); let g = group(el);
  btn(g, "<b>Normal</b><span>350 gsm</span>", !T.paste, () => { T.paste = false; refresh(); });
  btn(g, "<b>Pasting</b><span>700 gsm</span>", T.paste, () => { T.paste = true; refresh(); });
  lbl(el, "Backside print"); g = group(el);
  [["none", "None"], ["one", "Single colour"], ["four", "Four colour"]].forEach(([id, n]) => btn(g, n, T.back === id, () => { T.back = id; refresh(); }));
  lbl(el, "Extras"); g = group(el);
  [["foil", "Foil"], ["plastic", "Plastic"]].forEach(([k, n]) => btn(g, n, T[k], () => { T[k] = !T[k]; refresh(); }));
  lbl(el, "String"); g = group(el);
  [["none", "No string"], ["dori", "Dori"], ["elastic", "Elastic"]].forEach(([id, n]) => btn(g, n, T.dori === id, () => { T.dori = id; if (id === "none") T.fitting = false; refresh(); }));
  if (T.dori !== "none") { g = group(el); g.style.marginTop = "8px"; btn(g, "Fitting", T.fitting, () => { T.fitting = !T.fitting; refresh(); }); }
}
function swatchRow(parent, list, idx, onPick) {
  const w = document.createElement("div"); w.className = "cgrid"; parent.appendChild(w);
  CONFIG.colours.forEach((c, i) => btn(w, `<i class="dot" style="background:${c.hex}"></i>${c.name}`, i === idx, () => onPick(i), "opt cbtn"));
}
function buildStep5() {
  const P = prod(), el = $("s5c"); el.innerHTML = "";
  if (P.kind === "printed") {
    lbl(el, "Colours in your print"); const g = group(el);
    [1, 2, 3].forEach(n => btn(g, `${n} colour${n > 1 ? "s" : ""}`, S.colours === n, () => { S.colours = n; refresh(); }));
    lbl(el, "Background"); const g2 = group(el);
    btn(g2, "Plain " + variant().name.split(",")[0].toLowerCase(), !S.bgOn, () => { S.bgOn = false; refresh(); });
    btn(g2, "Printed background colour", S.bgOn, () => { S.bgOn = true; refresh(); });
    if (S.bgOn) { lbl(el, "Background colour"); swatchRow(el, CONFIG.bgColours, S.bgIdx, i => { S.bgIdx = i; refresh(); }); }
  } else {
    lbl(el, P.kind === "tag" ? "Tag colour" : "Label colour"); swatchRow(el, P.bases, S.baseIdx, i => { S.baseIdx = i; refresh(); });
  }
}
function buildArt() {
  const el = $("artColors"); el.innerHTML = "";
  CONFIG.artColors.forEach(c => btn(el, c.hex ? `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${c.hex};margin-right:6px;box-shadow:0 0 0 1px var(--line)"></span>${c.name}` : c.name, c.id === S.art, () => { S.art = c.id; refresh(); }));
}
function buildLayouts() {
  const el = $("layouts"); el.innerHTML = "";
  [["logo", "Artwork only"], ["both", "Artwork and text"], ["text", "Text only"]].forEach(([id, n]) => btn(el, n, id === S.layout, () => { S.layout = id; refresh(); }));
  if (S.layout !== "text") btn(el, `Rotate logo 90° (now ${S.rot * 90}°)`, S.rot !== 0, () => { S.rot = (S.rot + 1) % 4; refresh(); });
  $("txtLbl").style.display = $("txt").style.display = S.layout === "logo" ? "none" : "";
}
function buildQty() {
  const P = prod(), el = $("s6c"); el.innerHTML = "";
  if (S.product === "woven") {
    const gs = group(el); gs.style.marginBottom = "12px";
    btn(gs, "<b>Sample first</b><span>Approve a sample, then place the order</span>", S.sample, () => { S.sample = !S.sample; refresh(); });
  }
  const g = group(el); g.hidden = P.kind === "tag";
  btn(g, "One quantity", !S.bySize, () => { S.bySize = false; refresh(); });
  btn(g, "Different sizes (S, M, L… or 28, 30…)", S.bySize, () => {
    S.bySize = true;
    if (!S.rows.length) S.rows = ["S", "M", "L"].map(n => ({ name: n, qty: 0 }));
    refresh();
  });
  if (!S.bySize) {
    const tagQ = P.kind === "tag", r = document.createElement("div"); r.className = "qrow"; r.innerHTML = `<label for="qtyIn">Quantity (pieces)</label><input type="number" id="qtyIn" step="${tagQ ? CONFIG.minQty : 100}" min="${CONFIG.minQty}" inputmode="numeric" placeholder="e.g. ${tagQ ? CONFIG.minQty : 10000}" value="${S.qty || ""}">`;
    el.appendChild(r);
    $("qtyIn").addEventListener("input", e => { S.qty = Math.max(0, Math.round(+e.target.value || 0)); updateSummary(); });
  } else {
    const rows = document.createElement("div"); rows.className = "rows"; el.appendChild(rows);
    S.rows.forEach((r, i) => {
      const row = document.createElement("div"); row.className = "srow";
      row.innerHTML = `<input type="text" aria-label="Size name" placeholder="Size, e.g. XL or 32" maxlength="12" value="${esc(r.name)}"><input type="number" aria-label="Pieces" step="100" min="0" inputmode="numeric" placeholder="Pieces" value="${r.qty || ""}"><button type="button" aria-label="Remove size">×</button>`;
      const [n, q, x] = row.children;
      n.addEventListener("input", () => { r.name = n.value; updateSummary(); });
      q.addEventListener("input", () => { r.qty = Math.max(0, Math.round(+q.value || 0)); updateSummary(); });
      x.addEventListener("click", () => { if (S.rows.length > 1) { S.rows.splice(i, 1); refresh(); } });
      rows.appendChild(row);
    });
    const a = document.createElement("div"); a.className = "qrow";
    a.innerHTML = `<button type="button" class="opt" id="addRow"><b>+ Add size</b></button><span class="note" style="margin:0" id="rowsTot"></span>`;
    el.appendChild(a); $("addRow").addEventListener("click", () => { S.rows.push({ name: "", qty: 0 }); refresh(); });
  }
  const hint = document.createElement("p"); hint.className = "note"; hint.id = "qtyHint";
  hint.textContent = qtyHintText();
  el.appendChild(hint);
}
function drawCareIcon(c, kind, o, cx, cy, s, col) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = Math.max(1.1, s * 0.11); c.lineJoin = "round"; c.lineCap = "round"; c.setLineDash([]);
  const dots = (n, y) => { for (let i = 0; i < n; i++) { c.beginPath(); c.arc(cx + (i - (n - 1) / 2) * s * 0.3, y, s * 0.08 + 0.3, 0, 7); c.fill(); } };
  const line = (x1, y1, x2, y2) => { c.beginPath(); c.moveTo(cx + x1 * s, cy + y1 * s); c.lineTo(cx + x2 * s, cy + y2 * s); c.stroke(); };
  if (kind === "tub") {
    c.beginPath(); c.moveTo(cx - s, cy - s * .35); c.lineTo(cx - s * .7, cy + s * .8); c.lineTo(cx + s * .7, cy + s * .8); c.lineTo(cx + s, cy - s * .35); c.stroke();
    c.beginPath(); c.moveTo(cx - s, cy - s * .35); c.quadraticCurveTo(cx - s * .5, cy - s * .75, cx, cy - s * .35); c.quadraticCurveTo(cx + s * .5, cy + s * .05, cx + s, cy - s * .35); c.stroke();
    dots(o.d || 0, cy + s * .3);
    if (o.t) { c.font = `600 ${s * .62}px sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.t, cx, cy + s * .32); }
    if (o.bars) { line(-.7, 1.08, .7, 1.08); line(-.6, 1.32, .6, 1.32); }
    if (o.hand) { c.beginPath(); c.roundRect ? c.roundRect(cx - s * .3, cy - s * .75, s * .6, s * .5, s * .15) : c.rect(cx - s * .3, cy - s * .75, s * .6, s * .5); c.stroke(); line(-.15, -.75, -.15, -1.1); line(0, -.75, 0, -1.2); line(.15, -.75, .15, -1.1); }
  } else if (kind === "tri") {
    c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx + s * 1.05, cy + s * .85); c.lineTo(cx - s * 1.05, cy + s * .85); c.closePath();
    if (o.fill) { c.save(); c.globalAlpha = .35; c.fill(); c.restore(); } c.stroke();
    if (o.lines) { line(-.45, .35, .25, -.55); line(-.1, .55, .55, -.2); }
  } else if (kind === "tum") {
    c.strokeRect(cx - s, cy - s, s * 2, s * 2); c.beginPath(); c.arc(cx, cy, s * .72, 0, 7); c.stroke(); dots(o.d || 0, cy);
  } else if (kind === "sq") {
    c.strokeRect(cx - s, cy - s, s * 2, s * 2);
    if (o.hang) { c.beginPath(); c.moveTo(cx - s * .7, cy - s * .55); c.quadraticCurveTo(cx, cy + s * .25, cx + s * .7, cy - s * .55); c.stroke(); }
    if (o.drip) { line(-.45, -.5, -.45, .5); line(0, -.5, 0, .5); line(.45, -.5, .45, .5); }
    if (o.flat) line(-.5, 0, .5, 0);
    if (o.shade) line(-1, 0, 0, -1);
  } else if (kind === "wring") {
    c.beginPath(); c.moveTo(cx - s, cy - s * .3); c.quadraticCurveTo(cx - s * .5, cy - s * .8, cx, cy - s * .3); c.quadraticCurveTo(cx + s * .5, cy + s * .2, cx + s, cy - s * .3); c.stroke();
    c.beginPath(); c.moveTo(cx - s, cy + s * .3); c.quadraticCurveTo(cx - s * .5, cy - s * .2, cx, cy + s * .3); c.quadraticCurveTo(cx + s * .5, cy + s * .8, cx + s, cy + s * .3); c.stroke();
  } else if (kind === "iron") {
    c.beginPath(); c.moveTo(cx - s, cy + s * .7); c.lineTo(cx + s, cy + s * .7); c.lineTo(cx + s, cy + s * .25); c.lineTo(cx + s * .15, cy - s * .55); c.lineTo(cx - s * .9, cy - s * .55); c.closePath(); c.stroke(); dots(o.d || 0, cy + s * .38);
    if (o.nosteam) { line(-.45, .95, .45, 1.45); line(.45, .95, -.45, 1.45); }
  } else if (kind === "circ") { c.beginPath(); c.arc(cx, cy, s, 0, 7); c.stroke(); }
  if (o.x) { c.lineWidth = Math.max(1.4, s * .14); line(-1.05, -1.05, 1.05, 1.05); line(1.05, -1.05, -1.05, 1.05); }
  c.restore();
}
function buildCare() {
  const el = $("careBox"); el.innerHTML = ""; const ink = getComputedStyle(rootEl).color;
  lbl(el, "Wash care symbols (standard care chart)");
  CARE.forEach(([gname, items]) => {
    const d = document.createElement("div"); d.className = "note"; d.style.margin = "10px 0 4px"; d.textContent = gname; el.appendChild(d);
    const gr = group(el, "cgrid");
    items.forEach(([n, k, o]) => {
      const b = btn(gr, `<canvas class="cic" width="52" height="52"></canvas><span>${n}</span>`, S.care.includes(n), () => { const i = S.care.indexOf(n); if (i < 0) S.care.push(n); else S.care.splice(i, 1); refresh(); }, "opt cbtn");
      drawCareIcon(b.querySelector("canvas").getContext("2d"), k, o, 26, 25, 15, ink);
    });
  });
  lbl(el, "Show"); const gm = group(el);
  [["both", "Symbols and writing"], ["sym", "Symbols only"], ["txt", "Writing only"]].forEach(([id, n]) => btn(gm, n, S.careMode === id, () => { S.careMode = id; refresh(); }));
  lbl(el, "Place the wash care on"); const gp = group(el);
  POS.forEach(([id, n]) => btn(gp, n, S.carePos === id, () => { S.carePos = id; refresh(); }));
  lbl(el, "Custom messages, for example Made in India or a style number");
  const rows = document.createElement("div"); rows.className = "rows"; el.appendChild(rows);
  S.msgs.forEach((m, i) => {
    const row = document.createElement("div"); row.className = "srow";
    row.innerHTML = `<input type="text" aria-label="Message" maxlength="40" placeholder="Your message" value="${esc(m.text)}"><select aria-label="Position">${POS.map(([id, n]) => `<option value="${id}"${id === m.pos ? " selected" : ""}>${n}</option>`).join("")}</select><button type="button" aria-label="Remove message">×</button>`;
    const [tx, sel, x] = row.children;
    tx.addEventListener("input", () => { m.text = tx.value; draw(); });
    sel.addEventListener("change", () => { m.pos = sel.value; draw(); });
    x.addEventListener("click", () => { S.msgs.splice(i, 1); refresh(); });
    rows.appendChild(row);
  });
  if (S.msgs.length < 6) { const a = document.createElement("div"); a.className = "qrow"; el.appendChild(a); btn(a, "<b>+ Add message</b>", false, () => { S.msgs.push({ text: "", pos: "bottom" }); refresh(); }); }
  const n = document.createElement("p"); n.className = "note"; n.textContent = "Back side text is printed on the back and is not shown in the preview. We send a proof before production."; el.appendChild(n);
}
function zoneInfo() {
  const Z = {}, g = p => (Z[p] = Z[p] || { msgs: [], care: false });
  if (S.care.length && S.carePos !== "back") g(S.carePos).care = true;
  S.msgs.forEach(m => { if (m.text.trim() && m.pos !== "back") g(m.pos).msgs.push(m.text.trim()); });
  return Z;
}
function drawFit(lines, x, y, w, h) {
  const fam = "500 {s}px Inter, 'Segoe UI', sans-serif"; let fs = Math.min(h * 0.5, 40), out = [];
  for (; fs >= 7; fs -= 1) {
    ctx.font = fam.replace("{s}", fs); out = [];
    lines.forEach(l => { let cur = ""; l.split(" ").forEach(wd => { const tt = cur ? cur + " " + wd : wd; if (ctx.measureText(tt).width > w && cur) { out.push(cur); cur = wd; } else cur = tt; }); out.push(cur); });
    if (out.length * fs * 1.2 <= h) break;
  }
  const lh = fs * 1.2; out.forEach((l, i) => ctx.fillText(l, x + w / 2, y + h / 2 - (out.length - 1) * lh / 2 + i * lh, w));
}
function drawCare(x, y, w, h, col) {
  const items = S.care, n = items.length, mode = S.careMode;
  if (mode === "txt") { drawFit([items.join(" · ")], x, y, w, h); return; }
  let best = null;
  for (let cols = 1; cols <= n; cols++) { const rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows, icon = Math.min(cw, mode === "sym" ? ch : ch / 1.4); if (!best || icon > best.icon) best = { cols, rows, cw, ch, icon }; }
  items.forEach((nm, i) => {
    const c = i % best.cols, r = Math.floor(i / best.cols), cx = x + (c + .5) * best.cw, top = y + r * best.ch, s = best.icon * 0.36;
    const iy = mode === "sym" ? top + best.ch / 2 : top + best.ch / 2 - best.icon * 0.2, [kind, o] = CARE_MAP[nm];
    drawCareIcon(ctx, kind, o, cx, iy, s, col);
    if (mode === "both") { ctx.save(); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `500 ${Math.max(6, best.icon * 0.15)}px Inter, 'Segoe UI', sans-serif`; ctx.fillText(nm.toUpperCase(), cx, iy + s * 1.35 + best.icon * 0.1, best.cw * 0.95); ctx.restore(); }
  });
}
function drawZone(info, x, y, w, h, col) {
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const both = info.msgs.length && info.care, mh = both ? h * 0.4 : h;
  if (info.msgs.length) drawFit(info.msgs, x, y, w, mh);
  if (info.care) drawCare(x, both ? y + mh : y, w, both ? h - mh : h, col);
}
function buildCutPic() {
  const P = prod(), box = $("cutPic");
  if (P.kind === "tag") { box.hidden = true; return; }
  box.hidden = false; $("cutImg").src = CUTIMG[S.finish]; $("cutName").textContent = finishObj().name;
  const mt = marginText(), c = cutSize();
  $("cutNote").textContent = mt ? `Stitching margin is added outside your size: ${mt}. The cut piece is ${num(c.w)} × ${num(c.h)} inch.` : "No stitching margin. The label is cut to your size.";
}

/* ---------- preview ---------- */
let proofMode = false;
const cv = $("cv"), ctx = cv.getContext("2d"), patCache = {};
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function pattern(kind) {
  if (patCache[kind]) return patCache[kind];
  const c = document.createElement("canvas"), x = c.getContext("2d");
  if (kind === "woven") { c.width = c.height = 4; x.fillStyle = "rgba(0,0,0,.16)"; x.fillRect(0, 0, 2, 2); x.fillRect(2, 2, 2, 2); x.fillStyle = "rgba(255,255,255,.14)"; x.fillRect(2, 0, 2, 2); x.fillRect(0, 2, 2, 2); }
  else if (kind === "cotton") { c.width = c.height = 96; const r = rng(11); x.fillStyle = "rgba(0,0,0,.05)"; for (let y = 0; y < 96; y += 3) x.fillRect(0, y, 96, 1); for (let i = 0; i < 120; i++) { x.fillStyle = r() > .5 ? "rgba(0,0,0,.09)" : "rgba(255,255,255,.22)"; x.fillRect(r() * 96, r() * 96, 3 + r() * 8, 1); } }
  else if (kind === "taffeta") { c.width = 4; c.height = 4; x.fillStyle = "rgba(0,0,0,.10)"; x.fillRect(0, 0, 4, 1); x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(0, 2, 4, 1); }
  else { c.width = c.height = 96; const r = rng(7); for (let i = 0; i < 900; i++) { x.fillStyle = r() > .5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.08)"; x.fillRect(r() * 96, r() * 96, 1 + r() * 1.4, 1 + r() * 1.4); } }
  return patCache[kind] = ctx.createPattern(c, "repeat");
}
function lum(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function tinted(img, w, h, hex) {
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext("2d"); x.drawImage(img, 0, 0, c.width, c.height);
  if (hex) { x.globalCompositeOperation = "source-in"; x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height); }
  return c;
}
function baseHex() { const P = prod(); if (P.kind === "printed" && !S.bgOn) return variant().base; return CONFIG.colours[P.kind === "printed" ? S.bgIdx : S.baseIdx].hex; }
function baseName() { const P = prod(); if (P.kind === "printed" && !S.bgOn) return variant().name; return CONFIG.colours[P.kind === "printed" ? S.bgIdx : S.baseIdx].name; }
function artName() { return CONFIG.artColors.find(c => c.id === S.art).name; }
function fileCard(bx, by, bw, bh, color) {
  const w = bw * 0.92, h = bh * 0.92, x = bx + (bw - w) / 2, y = by + (bh - h) / 2;
  ctx.save(); ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.globalAlpha = 0.85; rrect(x, y, w, h, Math.min(w, h) * 0.08); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const fs = Math.max(10, Math.min(h * 0.3, w * 0.16));
  ctx.font = `700 ${fs}px Inter, 'Segoe UI', sans-serif`; ctx.fillText(S.file.ext.toUpperCase(), x + w / 2, y + h * 0.4, w * 0.9);
  ctx.font = `500 ${fs * 0.5}px Inter, 'Segoe UI', sans-serif`; ctx.fillText("your artwork file", x + w / 2, y + h * 0.7, w * 0.9);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.06); ctx.lineTo(x + w / 2 - fs * 0.3, y + h * 0.06 + fs * 0.5); ctx.lineTo(x + w / 2 + fs * 0.3, y + h * 0.06 + fs * 0.5); ctx.fill(); ctx.restore();
}

function draw() {
  const P = prod(), d = dims(), mg = margins(), key = S.product, baseC = baseHex();
  const totW = d.wIn + mg.left + mg.right, totH = d.hIn + mg.top + mg.bottom, W = cv.width, H = cv.height, pad = 90;
  const k = Math.min((W - pad * 2) / totW, (H - pad * 2) / totH);
  const lw = totW * k, lh = totH * k, lx = (W - lw) / 2, ly = (H - lh) / 2 - 6, r = Math.min(lw, lh) * (key === "tag" ? 0.08 : 0.04);
  const mL = mg.left * k, mR = mg.right * k, mT = mg.top * k, mB = mg.bottom * k, px = lx + mL, py = ly + mT, pw = lw - mL - mR, ph = lh - mT - mB;
  ctx.clearRect(0, 0, W, H);
  const dark = lum(baseC) < 0.5, matText = proofMode ? "#222222" : getComputedStyle(rootEl).getPropertyValue("--mat-text").trim() || "#4a4a46";

  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.28)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8; rrect(lx, ly, lw, lh, r); ctx.fillStyle = baseC; ctx.fill(); ctx.restore();
  ctx.save(); rrect(lx, ly, lw, lh, r); ctx.clip();
  if (key === "satin") { const g = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.28, "rgba(255,255,255,.34)"); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(.78, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(0,0,0,.10)"); ctx.fillStyle = g; ctx.fillRect(lx, ly, lw, lh); }

  const inner = Math.min(pw, ph) * 0.12; let ax = px + inner, ay = py + inner, aw = pw - inner * 2, ah = ph - inner * 2;
  if (key === "tag") { const sh = Math.min(ph * 0.14, 60); ay += sh; ah -= sh; }
  const Z = zoneInfo(), zr = {}, thk = k => Z[k].care ? 0.34 : 0.22, thw = k => Z[k].care ? 0.3 : 0.2;
  if (Z.top) { const th = ph * thk("top"); zr.top = [ax, ay, aw, th]; ay += th; ah -= th; }
  if (Z.bottom) { const th = ph * thk("bottom"); zr.bottom = [ax, ay + ah - th, aw, th]; ah -= th; }
  if (Z.left) { const tw = pw * thw("left"); zr.left = [ax, ay, tw, ah]; ax += tw; aw -= tw; }
  if (Z.right) { const tw = pw * thw("right"); zr.right = [ax + aw - tw, ay, tw, ah]; aw -= tw; }
  if (Z.centre) zr.centre = [px + pw * 0.1, py + ph * (Z.centre.care ? 0.3 : 0.42), pw * 0.8, ph * (Z.centre.care ? 0.4 : 0.16)];
  const ac = CONFIG.artColors.find(c => c.id === S.art), fallback = dark ? "#f2f2f2" : "#16201b", tint = ac && ac.hex ? ac.hex : null, textHex = tint || fallback;
  const hasArt = S.layout !== "text" && (S.file || S.logo), showText = S.layout !== "logo" && S.text.trim();
  let logoBox = null, textBox = null;
  if (hasArt && showText) { logoBox = [ax, ay, aw, ah * 0.64]; textBox = [ax, ay + ah * 0.68, aw, ah * 0.32]; }
  else if (hasArt) logoBox = [ax, ay, aw, ah]; else if (showText) textBox = [ax, ay, aw, ah];
  if (logoBox) {
    const [bx, by, bw, bh] = logoBox, odd = S.rot % 2 === 1, fw = odd ? bh : bw, fh = odd ? bw : bh;
    ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.rotate(S.rot * Math.PI / 2);
    if (S.file) fileCard(-fw / 2, -fh / 2, fw, fh, textHex);
    else { const im = S.logo, ar = im.naturalWidth / im.naturalHeight || 1; let w = fw * 0.85, h = w / ar; if (h > fh * 0.85) { h = fh * 0.85; w = h * ar; } ctx.drawImage(tinted(im, w, h, tint), -w / 2, -h / 2, w, h); }
    ctx.restore();
  }
  if (textBox) {
    const [bx, by, bw, bh] = textBox, txt = S.text.trim(); let fs = bh * 0.7; const fam = "600 {s}px Inter, 'Segoe UI', sans-serif";
    ctx.font = fam.replace("{s}", fs); const tw = ctx.measureText(txt).width; if (tw > bw) fs *= bw / tw; fs = Math.min(fs, bh * 0.7);
    ctx.font = fam.replace("{s}", fs); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = textHex; ctx.fillText(txt, bx + bw / 2, by + bh / 2);
  }
  Object.entries(zr).forEach(([k, [x, y, w, h]]) => {
    ctx.save();
    if (k === "left" || k === "right") { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(k === "left" ? -Math.PI / 2 : Math.PI / 2); drawZone(Z[k], -h / 2, -w / 2, h, w, textHex); }
    else drawZone(Z[k], x, y, w, h, textHex);
    ctx.restore();
  });
  const v = variant();
  if (v && v.border) { ctx.lineWidth = Math.max(2, Math.min(pw, ph) * 0.025); ctx.strokeStyle = tint || fallback; const bo = Math.min(pw, ph) * 0.06; ctx.strokeRect(px + bo, py + bo, pw - bo * 2, ph - bo * 2); }

  if (key === "woven") { ctx.fillStyle = pattern("woven"); ctx.fillRect(lx, ly, lw, lh); }
  if (key === "cotton") { ctx.fillStyle = pattern("cotton"); ctx.fillRect(lx, ly, lw, lh); }
  if (key === "tag") { ctx.fillStyle = pattern("paper"); ctx.fillRect(lx, ly, lw, lh); if (S.tag.plastic) { const g = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(.4, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.15)"); ctx.fillStyle = g; ctx.fillRect(lx, ly, lw, lh); } }
  if (key === "taffeta") {
    ctx.fillStyle = pattern("taffeta"); ctx.fillRect(lx, ly, lw, lh);
    const g = ctx.createLinearGradient(lx, ly, lx + lw, ly); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.35, "rgba(255,255,255,.26)"); g.addColorStop(.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.08)"); ctx.fillStyle = g; ctx.fillRect(lx, ly, lw, lh);
  }
  ctx.restore();

  if (key === "woven") { ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = dark ? "rgba(255,255,255,.28)" : "rgba(0,0,0,.30)"; rrect(lx + 5, ly + 5, lw - 10, lh - 10, r); ctx.stroke(); ctx.restore(); }
  rrect(lx, ly, lw, lh, r); ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.stroke();

  if (key === "tag") {
    const hr = Math.min(lh * 0.035, 9), hx = lx + lw / 2, hy = ly + Math.min(lh * 0.07, 26);
    ctx.save(); ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fillStyle = proofMode ? "#ffffff" : (getComputedStyle(rootEl).getPropertyValue("--mat").trim() || "#ebeae6"); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.stroke();
    if (S.tag.dori !== "none") {
      ctx.lineWidth = S.tag.dori === "elastic" ? 2.5 : 5; ctx.strokeStyle = dark ? "#e8dcc3" : "#7a5a2e"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.bezierCurveTo(hx - 50, hy - 90, hx + 50, hy - 90, hx, hy); ctx.stroke();
    }
    ctx.restore();
  }
  if (key !== "tag" && (mT > 0 || mB > 0 || mL > 0 || mR > 0)) {
    ctx.save(); rrect(lx, ly, lw, lh, r); ctx.clip();
    ctx.fillStyle = "rgba(120,130,125,.5)";
    [[lx, ly, lw, mT], [lx, ly + lh - mB, lw, mB], [lx, ly, mL, lh], [lx + lw - mR, ly, mR, lh]].forEach(([x, y, w, h]) => { if (w > 0 && h > 0) ctx.fillRect(x, y, w, h); });
    ctx.setLineDash([6, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = dark ? "rgba(255,255,255,.75)" : "rgba(0,0,0,.6)";
    const seg = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    if (mT > 0) seg(lx, ly + mT, lx + lw, ly + mT);
    if (mB > 0) seg(lx, ly + lh - mB, lx + lw, ly + lh - mB);
    if (mL > 0) seg(lx + mL, ly, lx + mL, ly + lh);
    if (mR > 0) seg(lx + lw - mR, ly, lx + lw - mR, ly + lh);
    if (S.finish === "centre") seg(lx, ly + lh / 2, lx + lw, ly + lh / 2);
    ctx.restore();
    ctx.save(); ctx.font = "500 18px ui-monospace, Menlo, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = dark ? "#ffffff" : "#111111";
    const cap = (t, x, y, vert) => { ctx.save(); ctx.translate(x, y); if (vert) ctx.rotate(-Math.PI / 2); ctx.fillText(t, 0, 0); ctx.restore(); };
    if (mT > 26) cap(`${mg.top} in`, lx + lw / 2, ly + mT / 2, false);
    if (mB > 26) cap(`${mg.bottom} in`, lx + lw / 2, ly + lh - mB / 2, false);
    if (mL > 26) cap(`${mg.left} in`, lx + mL / 2, ly + lh / 2, true);
    if (mR > 26) cap(`${mg.right} in`, lx + lw - mR / 2, ly + lh / 2, true);
    ctx.restore();
  }
  /* dimension lines show the size you choose, without the stitching margin */
  ctx.save(); ctx.strokeStyle = matText; ctx.fillStyle = matText; ctx.lineWidth = 1.5; ctx.font = "500 22px ui-monospace, Menlo, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const dy = ly + lh + 30, dx = lx + lw + 30, unit = d.u === "mm" ? " mm" : " in";
  ctx.beginPath(); ctx.moveTo(px, dy); ctx.lineTo(px + pw, dy); ctx.moveTo(px, dy - 7); ctx.lineTo(px, dy + 7); ctx.moveTo(px + pw, dy - 7); ctx.lineTo(px + pw, dy + 7); ctx.stroke();
  ctx.fillText(d.wTxt + unit, px + pw / 2, dy + 22);
  ctx.beginPath(); ctx.moveTo(dx, py); ctx.lineTo(dx, py + ph); ctx.moveTo(dx - 7, py); ctx.lineTo(dx + 7, py); ctx.moveTo(dx - 7, py + ph); ctx.lineTo(dx + 7, py + ph); ctx.stroke();
  ctx.translate(dx + 24, py + ph / 2); ctx.rotate(Math.PI / 2); ctx.fillText(d.hTxt + unit, 0, 0); ctx.restore();
}

/* ---------- artwork file ---------- */
let sampleSrc = "";
function sampleLogo() {
  const c = document.createElement("canvas"); c.width = c.height = 240; const x = c.getContext("2d");
  x.fillStyle = "#1d2f57"; x.beginPath(); x.arc(120, 120, 112, 0, 7); x.fill();
  x.strokeStyle = "#d9b44a"; x.lineWidth = 8; x.beginPath(); x.arc(120, 120, 94, 0, 7); x.stroke();
  x.fillStyle = "#ffffff"; x.font = "700 110px Inter, 'Segoe UI', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("M", 120, 128); x.fillStyle = "#d9b44a"; x.beginPath(); x.moveTo(120, 34); x.lineTo(102, 64); x.lineTo(138, 64); x.fill();
  sampleSrc = c.toDataURL(); const i = new Image(); i.onload = () => { S.logo = i; if (!S.file) $("dropImg").src = sampleSrc; draw(); }; i.src = sampleSrc;
}
function iconFor(ext) {
  const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d");
  x.fillStyle = "#1d2f57"; x.beginPath(); x.roundRect ? x.roundRect(8, 4, 80, 88, 10) : x.rect(8, 4, 80, 88); x.fill();
  x.fillStyle = "#ffffff"; x.font = "700 30px Inter, 'Segoe UI', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ext.toUpperCase(), 48, 50); return c.toDataURL();
}
function resetDrop() { $("dropImg").src = sampleSrc; $("dropTitle").textContent = "Sample logo"; $("dropSub").innerHTML = 'Drop your file here or <span class="linkbtn">choose a file</span>. PDF, Adobe Illustrator (.ai) or CorelDRAW (.cdr) only.'; }
function loadFile(f) {
  const ext = ((f.name.split(".").pop()) || "").toLowerCase();
  if (!["pdf", "ai", "cdr"].includes(ext)) { $("dropSub").textContent = "Please upload a PDF, Adobe Illustrator (.ai) or CorelDRAW (.cdr) file."; return; }
  if (f.size > 20 * 1024 * 1024) { $("dropSub").textContent = "That file is over 20 MB. Please send a smaller file."; return; }
  S.file = { name: f.name, ext, size: f.size }; S.fileObj = f;
  $("dropImg").src = iconFor(ext); $("dropTitle").textContent = f.name;
  $("dropSub").innerHTML = 'Attached. <span class="linkbtn">Choose a different file</span> or <button type="button" class="linkbtn" id="rm">remove</button>';
  const rm = $("rm"); if (rm) rm.addEventListener("click", e => { e.stopPropagation(); S.file = null; S.fileObj = null; resetDrop(); draw(); chipText(); });
  draw(); chipText();
}
const drop = $("drop"), file = $("file");
drop.addEventListener("click", () => file.click());
drop.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
file.addEventListener("change", () => { if (file.files[0]) loadFile(file.files[0]); file.value = ""; });
["dragenter", "dragover"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave", "drop"].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) loadFile(f); });
$("txt").addEventListener("input", e => { S.text = e.target.value; draw(); });
$("sizeSel").addEventListener("change", e => {
  if (e.target.value === "custom") { S.customOn = true; S.custom = prod().kind === "tag" ? { l: 50, b: 100, u: "mm" } : { l: 60, b: 25, u: "mm" }; }
  else { S.customOn = false; S.size = +e.target.value; }
  refresh();
});

/* ---------- rate card ---------- */
function chipText() { $("chip").textContent = `${prod().name} · ${curName()}` + (!S.file && S.layout !== "text" ? " · sample logo" : ""); }
function updateSummary() {
  const c = check();
  $("reqTitle").textContent = describe();
  $("reqQty").textContent = c.qty > 0 ? `${fmt(c.qty)} pieces` : "Quantity not entered yet";
  const t = $("rowsTot"); if (t) t.textContent = `Total ${fmt(c.qty)} pieces`;
  const h = $("qtyHint"); if (h) { h.className = c.qtyErr ? "warn" : "note"; if (c.qtyErr) h.textContent = c.qtyErr; else h.textContent = qtyHintText(); }
}
function qtyHintText() { const m = CONFIG.minQty; return prod().kind === "tag" ? `Hang tags are made in multiples of ${fmt(m)} pieces: ${fmt(m)}, ${fmt(m * 2)}, ${fmt(m * 3)} and so on.` : S.bySize ? `Labels start at ${fmt(m)} pieces in total across all sizes.` : `Labels start at ${fmt(m)} pieces.`; }
function buildSizeSel() {
  const s = $("sizeSel"); s.innerHTML = "";
  sizeOrder().forEach(i => { const o = document.createElement("option"); o.value = String(i); o.textContent = `${sizeName(i)}  ·  ${num(sizeArea(i))} sq inch`; s.appendChild(o); });
  const oc = document.createElement("option"); oc.value = "custom"; oc.textContent = "Custom size…"; s.appendChild(oc);
  s.value = S.customOn ? "custom" : String(S.size);
}
function refresh() { refreshOrderLine(); buildSizeSel(); buildCare(); buildProducts(); buildStep2(); buildStep3(); buildArt(); buildLayouts(); buildStep5(); buildQty(); buildCutPic(); chipText(); draw(); updateSummary(); }

/* ---------- request: hand-off to WhatsApp ---------- */
let lastOrder = null;
/* Compact copy of the design choices, so our team can load the request into the private rate tool. */
function designCode() {
  const keys = ["product", "variant", "quality", "size", "orient", "seal", "finish", "colours", "bgOn", "bgIdx", "baseIdx", "rot", "care", "carePos", "careMode", "sample", "customOn", "custom", "msgs", "layout", "art", "text", "qty", "bySize", "rows", "tag"];
  const d = {}; keys.forEach(k => { d[k] = S[k]; });
  return btoa(unescape(encodeURIComponent(JSON.stringify(d))));
}
function orderText(o, withCode) {
  const L = ["Hi M.G. Mehta & Sons, I would like a rate for this custom order from your website.", "", `Request ${o.id}`, "This is a mock design from your website. Please confirm the final design and rate on WhatsApp.", `Product: ${o.label}`, `Quantity: ${o.qty > 0 ? fmt(o.qty) + " pcs" : "to be confirmed"}`];
  if (o.sample) L.push("Sample first: yes");
  if (o.sizes && o.sizes.length) L.push("Sizes: " + o.sizes.map(s => `${s.name} ${fmt(s.qty)}`).join(", "));
  if (o.margin) L.push(`Stitching margin: ${o.margin} (cut piece ${o.cutPiece} inch)`);
  if (o.layout !== "logo") L.push(`Text: ${o.text}`);
  L.push(`Writing / logo colour: ${o.writing}`); if (o.rot) L.push(`Logo rotated: ${o.rot} degrees`);
  if (o.care && o.care.length) L.push(`Wash care (${o.carePos}, ${o.careMode === "sym" ? "symbols only" : o.careMode === "txt" ? "writing only" : "symbols and writing"}): ${o.care.join(", ")}`);
  (o.msgs || []).forEach(m => L.push(`Message (${m.pos}): ${m.text}`));
  L.push(`Artwork: ${o.fileName} (I am attaching it in this chat)`, `Colour: ${o.colour}`);
  L.push("", `Name: ${o.name}`, `Company: ${o.firm}`); if (o.gstin) L.push(`GST number: ${o.gstin}`);
  L.push(`Phone: ${o.phone}`); if (o.mail) L.push(`Email: ${o.mail}`); L.push(`Address: ${o.addr}`); if (o.note) L.push(`Notes: ${o.note}`);
  L.push("", "Terms and conditions accepted by customer");
  if (withCode) L.push("", `Design code (for our team): ${o.code}`);
  return L.join("\n");
}
function show(id) { ["orderCard", "doneCard"].forEach(k => $(k).hidden = k !== id); $(id).scrollIntoView({ block: "start" }); }
function refreshOrderLine() { const c = check(); $("ordLine").textContent = describe() + (c.qty > 0 ? ` · ${fmt(c.qty)} pcs` : ""); }

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const v = id => $(id).value.trim(), err = $("err"); err.textContent = "";
  const c = check(); if (c.err) return void (err.textContent = c.err);
  if (!S.file) return void (err.textContent = "Please upload your artwork file in step 4. We share rates only for complete requests.");
  if (!v("fName")) return void (err.textContent = "Please enter your name.");
  if (!v("fFirm")) return void (err.textContent = "Please enter your company name.");
  if (!/^[+\d][\d\s-]{8,}$/.test(v("fPhone"))) return void (err.textContent = "Please enter a valid mobile number.");
  if (v("fMail") && !/^\S+@\S+\.\S+$/.test(v("fMail"))) return void (err.textContent = "That email address does not look right.");
  const gstin = v("fGst").toUpperCase().replace(/\s/g, "");
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(gstin)) return void (err.textContent = "That GST number does not look right. It has 15 characters, for example 24ABCDE1234F1Z5.");
  if (v("fAddr").length < 10) return void (err.textContent = "Please enter the full address with PIN code.");
  if (!$("fTerms").checked) return void (err.textContent = "Please accept the terms and conditions to continue.");
  const P = prod(), cs = cutSize(), d = new Date();
  const id = "WB" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const o = { id, label: describe(), qty: c.qty, sample: !!S.sample && S.product === "woven",
    sizes: S.bySize ? S.rows.map(r => ({ name: String(r.name).trim(), qty: +r.qty })) : [], margin: P.kind === "tag" ? "" : marginText(), cutPiece: P.kind === "tag" ? "" : `${num(cs.w)} × ${num(cs.h)}`,
    layout: S.layout, text: S.text.trim(), careMode: S.careMode, rot: S.rot * 90, care: S.care.slice(), carePos: S.carePos, msgs: S.msgs.filter(m => m.text.trim()).map(m => ({ text: m.text.trim(), pos: m.pos })), writing: artName(), fileName: S.file.name, colour: baseName(),
    name: v("fName"), firm: v("fFirm"), gstin, phone: v("fPhone"), mail: v("fMail"), addr: v("fAddr"), note: v("fNote"), code: designCode() };
  try { o.proof = makeProof(o); } catch (x) { proofMode = false; }
  lastOrder = o; finish();
});
function makeProof(o) {
  const d = dims(), mm = x => Math.round(x * 10) / 10, sz = d.u === "mm" ? `${d.wTxt}x${d.hTxt} mm` : `${mm(d.wTxt * 25.4)}x${mm(d.hTxt * 25.4)} mm`, P = prod();
  let l1, l2;
  if (P.kind === "tag") { const T = S.tag; l1 = fmt(o.qty) + " PCS" + (T.dori === "dori" ? " WITH DORI" : T.dori === "elastic" ? " WITH ELASTIC" : "") + (T.plastic ? " & PLASTIC" : ""); l2 = T.paste ? "PASTING" : "SINGLE UV"; }
  else { l1 = (o.qty > 0 ? fmt(o.qty) + " PCS" : "SAMPLE"); l2 = finishObj().name.toUpperCase() + (S.bySize ? ": " + S.rows.map(r => r.name + " " + fmt(r.qty)).join(", ") : ""); }
  proofMode = true; draw();
  const c = document.createElement("canvas"); c.width = 900; c.height = 870; const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, 900, 870); x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.fillStyle = "#c62828"; x.font = "700 52px Arial, sans-serif"; x.fillText(o.id, 450, 64);
  x.fillStyle = "#222"; x.font = "400 40px Arial, sans-serif"; x.fillText(sz, 450, 118);
  x.drawImage(cv, 40, 140, 820, 492);
  x.fillStyle = "#c62828"; x.font = "700 52px Arial, sans-serif"; x.fillText(l1, 450, 700, 840);
  x.fillStyle = "#222"; x.font = "700 46px Arial, sans-serif"; x.fillText(l2, 450, 765, 840);
  x.fillStyle = "#666"; x.font = "400 26px Arial, sans-serif"; x.fillText("MOCK DESIGN. Final design and rate will be shared on WhatsApp.", 450, 828, 860);
  proofMode = false; draw();
  return c.toDataURL("image/jpeg", 0.72);
}
function finish() {
  const o = lastOrder;
  $("doneTitle").textContent = "Your request is ready to send";
  $("doneSub").textContent = `Tap Send on WhatsApp. Your details fill in automatically. Please attach your artwork file (${o.fileName}) in the same chat before you send. The design shown is a mock design. We review complete requests and share the final design and rate on WhatsApp.`;
  $("summary").textContent = orderText(o, false);
  if (o.proof) { $("proofImg").src = o.proof; $("proofImg").hidden = false; $("dlProof").href = o.proof; $("dlProof").hidden = false; } else { $("proofImg").hidden = true; $("dlProof").hidden = true; }
  $("wa").href = "https://wa.me/" + CONFIG.contact.whatsapp + "?text=" + encodeURIComponent(orderText(o, true));
  show("doneCard");
}
$("copy").addEventListener("click", async () => {
  const b = $("copy"), t = orderText(lastOrder, true);
  try { await navigator.clipboard.writeText(t); b.textContent = "Copied"; }
  catch (x) { try { const r = document.createRange(); r.selectNodeContents($("summary")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected, press Copy"; } catch (y) { b.textContent = "Select the text above"; } }
  setTimeout(() => b.textContent = "Copy request details", 2000);
});
$("again").addEventListener("click", () => { $("orderCard").hidden = false; $("doneCard").hidden = true; $("fTerms").checked = false; host.scrollIntoView({ block: "start" }); });

/* ---------- boot ---------- */
resetDrop(); refresh(); sampleLogo();
if (document.fonts) { document.fonts.load("500 20px Inter").then(draw, () => {}); document.fonts.ready.then(draw); }
host.__studio = { CONFIG, S, check, refresh, setProduct, orderText, designCode };   // handle for automated tests

})();
