// jacket.js: the particle jacket in the hero.
// Particles gather into a jacket, the zipper opens and closes, and choosing an
// accessory from the list lights up where it goes on the garment, and touching a
// part of the garment chooses that accessory in the list.
(function () {
  var canvas = document.getElementById('jacket-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DENSITY = window.innerWidth < 700 ? 0.6 : 1;

  // ---------- Geometry, drawn in a 1000 x 1000 box ----------
  var CX = 500, NECK_Y = 262, HEM_Y = 815, MAX_GAP = 74;
  function mirror(pts) { return pts.map(function (p) { return [1000 - p[0], p[1]]; }); }
  var bodyL = [[500, 262], [452, 256], [386, 206], [272, 242], [296, 402], [304, 760], [500, 760]];
  var sleeveL = [[272, 242], [206, 298], [152, 468], [128, 640], [214, 656], [262, 478], [296, 402]];
  var cuffL = [[128, 640], [214, 656], [210, 708], [120, 692]];
  var waistL = [[304, 760], [500, 760], [500, 815], [300, 815]];
  var pocketL = [[338, 556], [452, 556], [452, 690], [338, 690]];
  var flapL = [[334, 520], [456, 520], [456, 556], [334, 556]];
  var collarCurve = [[452, 258], [404, 228], [384, 196], [404, 168], [446, 152], [500, 148], [554, 152], [596, 168], [616, 196], [596, 228], [548, 258]];

  // ---------- Helpers ----------
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function inPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function bbox(poly) {
    var b = [1e9, 1e9, -1e9, -1e9];
    poly.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    return b;
  }
  function pathLength(path) { var L = 0; for (var i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); return L; }
  function pointAt(path, d) {
    for (var i = 1; i < path.length; i++) {
      var seg = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      if (d <= seg) { var f = d / seg; return [path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f, path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f, (path[i][0] - path[i - 1][0]) / seg, (path[i][1] - path[i - 1][1]) / seg]; }
      d -= seg;
    }
    var n = path.length - 1; return [path[n][0], path[n][1], 1, 0];
  }

  // ---------- Particles ----------
  // part: body, rib, zip, slider, seam, button, rivet, label, tag, lining, dust
  var P = [];
  function add(x, y, part, alpha, size, side, extra) {
    var p = { tx: x, ty: y, part: part, a: alpha, s: size, side: side || 0, k: rnd(), sx: rnd() * 1000, sy: rnd() * 1000 };
    if (extra) for (var key in extra) p[key] = extra[key];
    P.push(p);
    return p;
  }
  function sideOf(x) { return x < CX - 1 ? -1 : (x > CX + 1 ? 1 : 0); }
  function fillPoly(poly, n, part, aMin, aMax, size) {
    var b = bbox(poly), made = 0, guard = 0;
    n = Math.round(n * DENSITY);
    while (made < n && guard++ < n * 40) {
      var x = b[0] + rnd() * (b[2] - b[0]), y = b[1] + rnd() * (b[3] - b[1]);
      if (inPoly(x, y, poly)) { add(x, y, part, aMin + rnd() * (aMax - aMin), size, sideOf(x)); made++; }
    }
  }
  function strokePath(path, n, part, alpha, size, jitter, extra) {
    var L = pathLength(path);
    n = Math.round(n * DENSITY);
    for (var i = 0; i < n; i++) {
      var d = (i + rnd() * 0.6) / n * L, q = pointAt(path, d);
      var j = (rnd() - 0.5) * (jitter || 0);
      var e = extra ? Object.assign({ order: i / n }, extra) : { order: i / n };
      add(q[0] - q[3] * j, q[1] + q[2] * j, part, alpha * (0.75 + rnd() * 0.25), size, sideOf(q[0]), e);
    }
  }
  function dashed(path, n, part, alpha, size) {
    var L = pathLength(path), dash = 9, gap = 7;
    n = Math.round(n * DENSITY);
    for (var i = 0; i < n; i++) {
      var d = (i + 0.5) / n * L;
      if (d % (dash + gap) > dash) continue;
      var q = pointAt(path, d);
      add(q[0], q[1], part, alpha, size, sideOf(q[0]), { order: i / n });
    }
  }
  function ring(cx, cy, r, n, part, alpha, size, extra) {
    n = Math.max(6, Math.round(n * DENSITY));
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2;
      add(cx + Math.cos(t) * r, cy + Math.sin(t) * r, part, alpha, size, sideOf(cx), Object.assign({ cx: cx, cy: cy }, extra || {}));
    }
    add(cx, cy, part, alpha, size, sideOf(cx), Object.assign({ cx: cx, cy: cy }, extra || {}));
  }
  function both(fn, poly) { fn(poly); fn(mirror(poly)); }

  // Body and sleeves: soft fill plus a clear outline
  both(function (p) { fillPoly(p, 420, 'body', 0.10, 0.28, 1.6); }, bodyL);
  both(function (p) { fillPoly(p, 200, 'body', 0.10, 0.26, 1.6); }, sleeveL);
  both(function (p) { strokePath(p.slice(1, 6).concat([p[6]]), 300, 'body', 0.62, 1.8, 3); }, bodyL);
  both(function (p) { strokePath(p.concat([p[0]]), 260, 'body', 0.58, 1.8, 3); }, sleeveL);

  // Ribbing (elastic): collar, cuffs and hem band, drawn as short rib lines
  function ribBand(poly, ribs, along) {
    var b = bbox(poly), n = Math.round(ribs * DENSITY);
    for (var i = 0; i < n; i++) {
      var f = (i + 0.5) / n;
      for (var k = 0; k < 7; k++) {
        var x, y;
        if (along === 'x') { x = b[0] + f * (b[2] - b[0]); y = b[1] + (k + 0.5) / 7 * (b[3] - b[1]); }
        else { y = b[1] + f * (b[3] - b[1]); x = b[0] + (k + 0.5) / 7 * (b[2] - b[0]); }
        if (inPoly(x, y, poly)) add(x, y, 'rib', 0.5, 1.6, sideOf(x), { bx: (b[0] + b[2]) / 2 });
      }
    }
  }
  both(function (p) { ribBand(p, 46, 'x'); }, waistL);
  both(function (p) { ribBand(p, 22, 'x'); }, cuffL);
  (function collar() {
    var L = pathLength(collarCurve), n = Math.round(90 * DENSITY);
    for (var i = 0; i < n; i++) {
      var q = pointAt(collarCurve, (i + 0.5) / n * L);
      for (var k = -3; k <= 3; k++) {
        var x = q[0] + q[3] * k * 5.5, y = q[1] - q[2] * k * 5.5;
        add(x, y, 'rib', 0.5, 1.6, sideOf(x), { collar: 1, bx: CX });
      }
    }
  })();

  // Zipper teeth on both edges of the front opening
  for (var y = NECK_Y + 2; y < HEM_Y; y += 7) {
    add(CX - 4, y, 'zip', 0.85, 2.0, -1, { teeth: 1 });
    add(CX - 8, y + 1, 'zip', 0.5, 1.5, -1, { teeth: 1 });
    add(CX + 4, y + 3.5, 'zip', 0.85, 2.0, 1, { teeth: 1 });
    add(CX + 8, y + 4.5, 'zip', 0.5, 1.5, 1, { teeth: 1 });
  }
  // The slider and its pull tab (positioned every frame)
  var sliderShape = [];
  for (var sx = -11; sx <= 11; sx += 3.5) for (var sy = -8; sy <= 10; sy += 3.5) sliderShape.push([sx * (1 - Math.max(0, sy) / 22), sy]);
  for (var ty = 12; ty <= 44; ty += 3) { sliderShape.push([-5, ty]); sliderShape.push([5, ty]); }
  for (var tx = -5; tx <= 5; tx += 2.5) sliderShape.push([tx, 46]);
  sliderShape.forEach(function (o) { add(CX + o[0], HEM_Y + o[1], 'slider', 0.95, 2.0, 0, { ox: o[0], oy: o[1] }); });

  // Thread: dashed seams
  var seams = [
    [[386, 206], [272, 242]], [[272, 242], [296, 402]], [[296, 402], [304, 760]],
    [[296, 402], [262, 478], [214, 656]], [[304, 766], [500, 766]],
    [[338, 556], [338, 690], [452, 690], [452, 556]], [[486, 262], [486, 760]]
  ];
  seams.forEach(function (s) { dashed(s, Math.round(pathLength(s) / 4.2), 'seam', 0.55, 1.4); dashed(mirror(s), Math.round(pathLength(s) / 4.2), 'seam', 0.55, 1.4); });

  // Pockets and flaps
  both(function (p) { strokePath(p.concat([p[0]]), 110, 'body', 0.5, 1.6, 2); }, flapL);
  // Buttons: snaps on the pocket flaps and cuffs
  [[395, 538], [605, 538]].forEach(function (c) { ring(c[0], c[1], 10, 18, 'button', 0.85, 1.9); ring(c[0], c[1], 4, 7, 'button', 0.85, 1.6); });
  [[168, 680], [832, 680]].forEach(function (c) { ring(c[0], c[1], 8, 14, 'button', 0.85, 1.8); });
  // Rivets at the pocket corners
  [[342, 562], [448, 562], [552, 562], [658, 562], [312, 748], [688, 748]].forEach(function (c) { ring(c[0], c[1], 6, 10, 'rivet', 0.9, 1.9); ring(c[0], c[1], 2.5, 6, 'rivet', 0.9, 1.7); });
  // Labels: inside the back neck and on the left chest
  [[476, 172, 524, 196, 0], [358, 318, 422, 342, -1]].forEach(function (r) {
    for (var x = r[0]; x <= r[2]; x += 4) for (var y = r[1]; y <= r[3]; y += 4) {
      var edge = x - r[0] < 4 || r[2] - x < 4 || y - r[1] < 4 || r[3] - y < 4;
      add(x, y, 'label', edge ? 0.8 : 0.35, 1.6, r[4]);
    }
  });
  // Hang tag on a loop pin, hanging from the right cuff
  var PIVOT = [852, 700];
  strokePath([[852, 700], [868, 726], [874, 752]], 26, 'tag', 0.8, 1.5, 0, { pivot: 1 });
  (function tag() {
    var c = [[846, 756], [902, 764], [892, 852], [836, 844]];
    strokePath(c.concat([c[0]]), 120, 'tag', 0.85, 1.7, 0, { pivot: 1 });
    ring(870, 772, 4, 8, 'tag', 0.9, 1.5, { pivot: 1 });
    for (var y = 800; y < 836; y += 9) strokePath([[848, y], [884, y + 4]], 10, 'tag', 0.45, 1.4, 0, { pivot: 1 });
  })();
  // Loop-X drawcords: two flat cords leave the hem through eyelets and end in tips
  [-1, 1].forEach(function (sd) {
    var ax = CX + sd * 58, ay = 792, ex = { ax: ax, ay: ay, cs: sd };
    ring(ax, ay, 6, 12, 'cord', 0.9, 1.6, ex);
    var c0 = [ax, ay + 4], c1 = [ax + sd * 6, ay + 52], c2 = [ax + sd * 20, ay + 104];
    var n = Math.round(46 * DENSITY);
    for (var i = 0; i <= n; i++) {
      var t = i / n, mt = 1 - t;
      var x = mt * mt * c0[0] + 2 * mt * t * c1[0] + t * t * c2[0];
      var y = mt * mt * c0[1] + 2 * mt * t * c1[1] + t * t * c2[1];
      var dx = 2 * mt * (c1[0] - c0[0]) + 2 * t * (c2[0] - c1[0]);
      var dy = 2 * mt * (c1[1] - c0[1]) + 2 * t * (c2[1] - c1[1]);
      var L = Math.hypot(dx, dy) || 1;
      for (var k = -1; k <= 1; k++) add(x - dy / L * k * 3.2, y + dx / L * k * 3.2, 'cord', k === 0 ? 0.85 : 0.6, 1.7, 0, ex);
    }
    var tx = c2[0] - c1[0], ty = c2[1] - c1[1], TL = Math.hypot(tx, ty); tx /= TL; ty /= TL;
    for (var j = 1; j <= 9; j++) for (var k2 = -1; k2 <= 1; k2++) add(c2[0] + tx * j * 2.2 - ty * k2 * 2.2, c2[1] + ty * j * 2.2 + tx * k2 * 2.2, 'cord', 0.95, 1.8, 0, ex);
  });
  // Lining, only visible while the zipper is open
  for (var i = 0; i < Math.round(240 * DENSITY); i++) add(CX, NECK_Y + rnd() * (HEM_Y - 55 - NECK_Y), 'lining', 0.22 + rnd() * 0.2, 1.5, 0, { u: rnd() * 2 - 1 });
  // Ambient dust around the jacket
  for (var d = 0; d < Math.round(320 * DENSITY); d++) add(rnd() * 1000, rnd() * 1000, 'dust', 0.06 + rnd() * 0.22, 1 + rnd() * 1.4, 0, { vx: (rnd() - 0.5) * 6, vy: (rnd() - 0.5) * 6 });

  // ---------- State ----------
  var HIGHLIGHT = { zippers: ['zip', 'slider'], thread: ['seam'], buttons: ['button'], rivets: ['rivet'], elastic: ['rib'], labels: ['label'], tagpins: ['tag'], drawcords: ['cord'] };
  var active = 'zippers';
  // Where each caption's leader line ends on the garment
  var ANCHOR = { labels: [358, 330], drawcords: [578, 898], buttons: [168, 680], rivets: [312, 748], elastic: [372, 800], tagpins: [866, 850] };
  var stage = canvas.parentElement;
  var callout = document.getElementById('jacket-caption');
  var lineT = 1;
  var zipT = 0;            // 0 = open, 1 = closed
  var zipTarget = 0;
  var zipClock = 0;
  var start = performance.now();
  var last = start;
  var W = 0, H = 0, DPR = 1, scale = 1, offX = 0, offY = 0, running = true;

  function resize() {
    var r = canvas.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    scale = Math.min(W, H) / 1000 * 1.0;
    offX = (W - 1000 * scale) / 2 - 10 * scale; offY = (H - 1000 * scale) / 2 - 2 * scale;
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function openness(y, sliderY) {
    if (y >= sliderY) return 0;
    var span = Math.max(1, sliderY - NECK_Y);
    return Math.pow(Math.min(1, (sliderY - Math.max(y, NECK_Y)) / span), 0.85);
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = (now - start) / 1000;
    var intro = reduce ? 1 : Math.min(1, t / 2.2);

    // Zipper timeline: loops while zippers is selected, otherwise stays closed
    if (active === 'zippers' && !reduce) {
      zipClock += dt;
      var cyc = (zipClock - 2.6) % 8.4;
      if (zipClock < 2.6) zipTarget = 0;
      else if (cyc < 2.4) zipTarget = ease(cyc / 2.4);
      else if (cyc < 4.6) zipTarget = 1;
      else if (cyc < 7) zipTarget = 1 - ease((cyc - 4.6) / 2.4);
      else zipTarget = 0;
      zipT = zipTarget;
    } else {
      zipT += (1 - zipT) * Math.min(1, dt * 4);
    }
    var sliderY = HEM_Y - zipT * (HEM_Y - NECK_Y);
    var hi = HIGHLIGHT[active] || [];
    var swing = active === 'tagpins' && !reduce ? Math.sin(t * 2.1) * 0.16 : 0;
    var pulse = reduce ? 0 : Math.sin(t * 4.2);
    var stretch = active === 'elastic' && !reduce ? Math.sin(t * 3) * 0.07 : 0;
    var sewPhase = (t * 0.35) % 1;
    var cordSwing = active === 'drawcords' && !reduce;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    for (var pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass === 0 ? 'rgb(232,231,226)' : 'rgb(242,72,58)';
      for (var i = 0; i < P.length; i++) {
        var p = P[i], on = hi.indexOf(p.part) > -1;
        if ((pass === 1) !== on) continue;
        var x = p.tx, y = p.ty, a = p.a, s = p.s;

        if (p.part === 'dust') {
          if (!reduce) { p.tx = (p.tx + p.vx * dt + 1000) % 1000; p.ty = (p.ty + p.vy * dt + 1000) % 1000; }
        } else if (p.part === 'slider') {
          x = CX + p.ox; y = sliderY + p.oy;
        } else if (p.part === 'lining') {
          var o = openness(y, sliderY);
          if (o <= 0.02) continue;
          x = CX + p.u * MAX_GAP * o * 0.9; a = p.a * o;
        } else if (p.side !== 0 && (p.part !== 'tag')) {
          var op = openness(y, sliderY);
          if (op > 0) {
            var fall = p.teeth ? 1 : Math.pow(Math.max(0, 1 - Math.abs(x - CX) / 250), 1.3);
            if (!p.teeth) fall *= Math.max(0, Math.min(1, (y - 215) / 60));
            x += p.side * MAX_GAP * op * fall;
          }
        }

        if (p.part === 'cord' && cordSwing) {
          var ca = Math.sin(t * 2.4 + (p.cs > 0 ? 1.1 : 0)) * 0.14, cdx = x - p.ax, cdy = y - p.ay;
          x = p.ax + cdx * Math.cos(ca) - cdy * Math.sin(ca); y = p.ay + cdx * Math.sin(ca) + cdy * Math.cos(ca);
        }
        if (p.pivot && swing) {
          var dx = x - PIVOT[0], dy = y - PIVOT[1], c = Math.cos(swing), sn = Math.sin(swing);
          x = PIVOT[0] + dx * c - dy * sn; y = PIVOT[1] + dx * sn + dy * c;
        }
        if (on) {
          if ((p.part === 'button' || p.part === 'rivet') && p.cx !== undefined) {
            var g = 1 + pulse * 0.18; x = p.cx + (x - p.cx) * g; y = p.cy + (y - p.cy) * g;
          }
          if (p.part === 'rib') x = p.bx + (x - p.bx) * (1 + stretch);
          if (p.part === 'seam') { var dd = (p.order - sewPhase + 1) % 1; a = 0.5 + 0.5 * Math.max(0, 1 - dd * 3); }
          else a = Math.min(1, a + 0.25);
          s += (p.part === 'rivet' || p.part === 'button') ? 0.9 : 0.5;
        } else if (hi.length && p.part !== 'dust') {
          a *= 0.75;
        }

        if (intro < 1 && p.part !== 'dust') {
          var k = Math.max(0, Math.min(1, (intro - p.k * 0.45) / 0.55));
          var e = 1 - Math.pow(1 - k, 3);
          x = p.sx + (x - p.sx) * e; y = p.sy + (y - p.sy) * e; a *= 0.35 + 0.65 * e;
        }

        var px = offX + x * scale, py = offY + y * scale, size = Math.max(1.2, s * scale * 1.6);
        ctx.globalAlpha = a;
        ctx.fillRect(px - size / 2, py - size / 2, size, size);
      }
    }
    // Leader line from the part to its caption
    if (callout && callout.offsetParent) {
      lineT = reduce ? 1 : Math.min(1, lineT + dt * 3);
      var an = active === 'zippers' ? [CX, sliderY - 14] : ANCHOR[active];
      if (an) {
        var sr = canvas.getBoundingClientRect(), cr = callout.getBoundingClientRect();
        var ax = offX + an[0] * scale, ay = offY + an[1] * scale;
        var l = cr.left - sr.left - 6, r = cr.right - sr.left + 6, tp = cr.top - sr.top - 4, bt = cr.bottom - sr.top + 4;
        var bx = Math.max(l, Math.min(ax, r)), by = Math.max(tp, Math.min(ay, bt));
        if (bx > l && bx < r && by > tp && by < bt) by = ay < (tp + bt) / 2 ? tp : bt;
        var ex = ax + (bx - ax) * lineT, ey = ay + (by - ay) * lineT;
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = 'rgb(242,72,58)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = 'rgb(242,72,58)';
        ctx.beginPath(); ctx.arc(ax, ay, 3, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (running && !reduce) requestAnimationFrame(frame);
  }

  function go() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  resize();
  window.addEventListener('resize', function () { resize(); if (reduce) frame(performance.now()); });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) go(); else running = false;
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else go(); });
  if (reduce) { zipT = 1; frame(performance.now()); } else requestAnimationFrame(frame);

  // ---------- Touch a part of the jacket to choose it ----------
  // Pointing at a zipper, label, cord, button, rivet, rib or tag picks that accessory in the list.
  var PICK = { zip: 'zippers', slider: 'zippers', label: 'labels', cord: 'drawcords', button: 'buttons', rivet: 'rivets', rib: 'elastic', tag: 'tagpins' };
  function partAt(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    var x = (clientX - r.left - offX) / scale, y = (clientY - r.top - offY) / scale;
    var best = null, bestD = 26 * 26;
    for (var i = 0; i < P.length; i++) {
      var p = P[i], key = PICK[p.part];
      if (!key) continue;
      var px = p.part === 'slider' ? CX + p.ox : p.tx, py = p.part === 'slider' ? HEM_Y - zipT * (HEM_Y - NECK_Y) + p.oy : p.ty;
      var d = (px - x) * (px - x) + (py - y) * (py - y);
      if (d < bestD) { bestD = d; best = key; }
    }
    return best;
  }
  function pick(key) {
    if (!key || key === active) return;
    canvas.dispatchEvent(new CustomEvent('jacket:pick', { detail: key, bubbles: true }));
  }
  var hoverTimer = 0, hoverKey = null;
  canvas.addEventListener('pointermove', function (e) {
    var key = partAt(e.clientX, e.clientY);
    canvas.style.cursor = key ? 'pointer' : '';
    if (e.pointerType !== 'mouse' || key === hoverKey) return;
    hoverKey = key; clearTimeout(hoverTimer);
    if (key) hoverTimer = setTimeout(function () { pick(key); }, 140);
  });
  canvas.addEventListener('pointerleave', function () { hoverKey = null; clearTimeout(hoverTimer); canvas.style.cursor = ''; });
  canvas.addEventListener('click', function (e) { pick(partAt(e.clientX, e.clientY)); });

  window.mgJacket = {
    select: function (key) {
      if (!HIGHLIGHT[key]) return;
      if (key === 'zippers' && active !== 'zippers') zipClock = 2.6 + 4.6; // start by unzipping
      active = key;
      if (stage) stage.setAttribute('data-part', key);
      if (callout && !reduce) {
        callout.classList.remove('is-in'); void callout.offsetWidth; lineT = 0;
        requestAnimationFrame(function () { callout.classList.add('is-in'); });
      }
      if (reduce) { zipT = 1; frame(performance.now()); }
    }
  };
})();
