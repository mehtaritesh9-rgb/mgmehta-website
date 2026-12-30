/**
 * Loom: an end-fold woven label lying on the sheet, its weave raised as nine
 * weft rows. The pointer is projected onto the ground and the rows rise with
 * their distance to it, each on its own spring, as if the loom were beating
 * them in. At rest the weave is uneven, two rises, the tallest row bright.
 * The row under the pointer takes the bright stroke. The slider is the reach,
 * in rows.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS, seg,
  mk, pointer, put, register, disposer, solid,
} = HL;

const L = 118, W = 50, T = 1.6, FOLD = 11, ROWS = 9, RW = 3.2, X0 = 30, X1 = 88, HMAX = 11;
const ry = (j) => 7 + j * ((W - 14) / (ROWS - 1));

/** Share of full height at u reaches from the pointer: 1 → .31 at 42% → .09 beyond. */
const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.25);
  fit(C, [[-2, -2, 0], [L + 2, W + 2, 0], [L + 2, -2, 0], [-2, W + 2, 0], [X0, 0, HMAX + T], [X1, W, HMAX + T]], 200, 166);
  const P = proj(C), front = facing(C);
  let reach = value * (W / ROWS), over = null;

  const g = mk("g", {}, svg);
  // the label: one thin plate, its two folded ends marked by a dim crease each
  const [lr, li] = rings(0, 0, L, W, 3.2, 1.4);
  put(solid(g), prism(P, front, lr, li, 0, T));
  // the end-folds: each end turned under, so a second thin layer lies along it, its fold a dim line
  for (const [a, b] of [[0, FOLD], [L - FOLD, L]]) {
    const [fr, fi] = rings(a, 0, b, W, 2.4, 1);
    put(solid(g), prism(P, front, fr, fi, T, 2 * T));
  }
  mk("path", { d: seg(P(FOLD + 3, 2, T), P(FOLD + 3, W - 2, T)) + seg(P(L - FOLD - 3, 2, T), P(L - FOLD - 3, W - 2, T)), class: "nf lo dash" }, g);

  // weft rows, far to near (ascending y), so appending is painting back to front
  const rows = [];
  for (let j = 0; j < ROWS; j++) {
    const u = j / (ROWS - 1);
    const h0 = 0.9 + 6 * Math.exp(-((u - 0.28) ** 2) / 0.018) + 3.4 * Math.exp(-((u - 0.78) ** 2) / 0.012);
    const [ring, inner] = rings(X0, ry(j) - RW / 2, X1, ry(j) + RW / 2, 1.5, 0.6);
    rows.push({ j, h0, ring, inner, sp: spring(h0, { eps: 0.03 }), el: solid(g), drawn: NaN });
  }
  const peak = rows.reduce((a, b) => (b.h0 > a.h0 ? b : a));
  let lit = peak;

  function drawRow(r) {
    const h = Math.max(0.6, r.sp.x);
    if (h !== r.drawn) { r.drawn = h; put(r.el, prism(P, front, r.ring, r.inner, T, T + h)); }
    r.el.sil.classList.toggle("hi", r === lit);
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const r of rows) { if (stepS(r.sp, dt)) m = true; drawRow(r); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    const on = over && over[0] > -6 && over[0] < L + 6 && over[1] > -8 && over[1] < W + 8;
    for (const r of rows) {
      if (!on) { r.sp.t = r.h0; continue; }
      const dx = Math.max(0, X0 - over[0], over[0] - X1), dy = ry(r.j) - over[1];
      r.sp.t = clamp(HMAX * falloff(Math.hypot(dx * 0.35, dy) / reach), 0.6, HMAX);
    }
    if (on) {
      const j = clamp(Math.round((over[1] - 7) / ((W - 14) / (ROWS - 1))), 0, ROWS - 1);
      lit = rows[j];
      read.textContent = "weft " + String(j + 1).padStart(2, "0");
    } else { lit = peak; read.textContent = "rest"; }
    for (const r of rows) r.el.sil.classList.toggle("hi", r === lit);
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v * (W / ROWS); if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "loom",
  means: "A woven label on the sheet: its weft rows rise under the pointer, as if the loom were beating them in.",
  rules: [1, 3, 5, 9],
  range: [1.5, 3, 5],
  tour: [[186, 138], [196, 160], [210, 186], null],
  mount,
});
