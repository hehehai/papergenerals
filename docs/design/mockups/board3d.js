/* Perspective notebook-paper xiangqi board, drawn into an <svg>. Needs doodles.js */
(function () {
  const { el, blob, line, curve, plain, E, piece, rc, O } = DX;

  function makeBoard(svg, cfg) {
    const th = (cfg.tilt ?? 55) * Math.PI / 180, Dd = cfg.dist ?? 16, F = cfg.focal ?? 1120, cx = cfg.cx ?? 720, cy = cfg.cy ?? 440;
    const P = (u, v) => { const X = u - 4, Z = v - 4.5; const d = Dd + Z * Math.cos(th); return [cx + F * X / d, cy - F * Z * Math.sin(th) / d, d]; };
    const d0 = Dd - 4.5 * Math.cos(th);
    const S = (d) => (cfg.pieceScale ?? 1) * d0 / d;
    const ink = cfg.ink || '#3b3550';
    const layer = (n) => el('g', { class: n }, svg);
    const gPaper = layer('paper'), gGrid = layer('grid'), gMarks = layer('marks'), gPieces = layer('pieces'), gTop = layer('top');
    const quad = (u0, v0, u1, v1) => { const a = P(u0, v0), b = P(u1, v0), c = P(u1, v1), d = P(u0, v1); return `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]} Z`; };

    // ---- paper sheet
    const m = cfg.margin ?? [0.95, 0.9];
    const sheet = quad(-m[0], -m[1], 8 + m[0], 9 + m[1]);
    el('path', { d: sheet, fill: 'rgba(80,60,30,.16)', transform: 'translate(7,10)' }, gPaper);
    el('path', { d: sheet, fill: cfg.paper || '#fbf8ef', stroke: 'rgba(120,100,70,.35)', 'stroke-width': 1 }, gPaper);
    // ruled lines on the sheet (perspective)
    for (let v = -m[1] + 0.25; v < 9 + m[1]; v += 0.42) { const a = P(-m[0], v), b = P(8 + m[0], v); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(110,140,200,.22)', 'stroke-width': 1 }, gPaper); }
    { const a = P(-m[0] + 0.45, -m[1]), b = P(-m[0] + 0.45, 9 + m[1]); el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: 'rgba(230,110,110,.4)', 'stroke-width': 1.4 }, gPaper); }
    // spiral holes along the far edge
    for (let u = -0.5; u <= 8.6; u += 0.55) { const p = P(u, 9 + m[1] - 0.22), s = S(p[2]); el('ellipse', { cx: p[0], cy: p[1], rx: 5 * s, ry: 3.6 * s, fill: '#e6dfcf', stroke: 'rgba(120,100,70,.4)' }, gPaper); }

    // ---- river shading
    const riv = quad(0, 4, 8, 5);
    el('path', { d: riv, fill: 'rgba(150,190,235,.18)' }, gPaper);
    gPaper.appendChild(rc.path(riv, O({ stroke: 'none', fill: 'rgba(110,160,220,.45)', fillStyle: 'hachure', hachureGap: 7, fillWeight: 1.1, hachureAngle: -20, roughness: 1.4 })));
    // palace tint
    for (const [v0, v1, c] of [[0, 2, 'rgba(240,140,90,.10)'], [7, 9, 'rgba(90,110,210,.09)']]) el('path', { d: quad(3, v0, 5, v1), fill: c }, gPaper);

    // ---- grid
    const L = (a, b, o = {}) => { const p = P(...a), q = P(...b); line(gGrid, [[p[0], p[1]], [q[0], q[1]]], Object.assign({ stroke: ink, sw: 1.7, rough: 0.7, bow: 0.6 }, o)); };
    for (let v = 0; v <= 9; v++) L([0, v], [8, v]);
    for (let u = 0; u <= 8; u++) { if (u === 0 || u === 8) L([u, 0], [u, 9]); else { L([u, 0], [u, 4]); L([u, 5], [u, 9]); } }
    L([3, 0], [5, 2]); L([5, 0], [3, 2]); L([3, 7], [5, 9]); L([5, 7], [3, 9]);
    { const a = 0.22; const pth = quad(-a, -a, 8 + a, 9 + a); gGrid.appendChild(rc.path(pth, O({ stroke: ink, strokeWidth: 2.6, roughness: 0.8 }))); }
    // position marks (炮/兵 crosses)
    const marks = [[1, 2], [7, 2], [1, 7], [7, 7], [0, 3], [2, 3], [4, 3], [6, 3], [8, 3], [0, 6], [2, 6], [4, 6], [6, 6], [8, 6]];
    for (const [u, v] of marks) for (const [du, dv] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      if ((u === 0 && du < 0) || (u === 8 && du > 0)) continue;
      const g = 0.07, l = 0.2;
      const a = P(u + du * (g + l), v + dv * g), b = P(u + du * g, v + dv * g), c = P(u + du * g, v + dv * (g + l));
      plain(gGrid, `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`, { stroke: ink, 'stroke-width': 1.3, opacity: 0.8 });
    }
    // river text
    for (const [txt, u] of [['楚 河', (cfg.riverU || [2, 6])[0]], ['汉 界', (cfg.riverU || [2, 6])[1]]]) {
      const p = P(u, 4.5), s = S(p[2]);
      el('text', { x: 0, y: 0, 'font-family': 'MSZ', 'font-size': 44, 'text-anchor': 'middle', fill: 'rgba(60,70,110,.72)', transform: `translate(${p[0]},${p[1] + 14 * s}) scale(${s},${s * Math.sin(th) * 0.95})` }, gGrid).textContent = txt;
    }
    // coordinates
    const red = ['九', '八', '七', '六', '五', '四', '三', '二', '一'];
    for (let u = 0; u <= 8; u++) {
      const p = P(u, -0.55), s = S(p[2]);
      el('text', { x: p[0], y: p[1] + 8 * s, 'font-family': 'LC', 'font-size': 24 * s, 'text-anchor': 'middle', fill: '#c8462a' }, gGrid).textContent = red[u];
      const q = P(u, 9.5), t = S(q[2]);
      el('text', { x: q[0], y: q[1] + 8 * t, 'font-family': 'LC', 'font-size': 24 * t, 'text-anchor': 'middle', fill: '#3a4aa8' }, gGrid).textContent = u + 1;
    }

    // ---- api
    const api = { P, S, th, gPaper, gGrid, gMarks, gPieces, gTop, quad };
    api.ring = (u, v, o = {}) => { // pencil circle on the paper plane
      const pts = []; const r = o.r ?? 0.36; const n = 26;
      for (let i = 0; i <= n + 2; i++) { const a = i / n * Math.PI * 2 + (o.start || 0); const p = P(u + Math.cos(a) * r, v + Math.sin(a) * r); pts.push([p[0], p[1]]); }
      const g = o.layer || gMarks;
      const n1 = rc.curve(pts, O({ stroke: o.stroke || '#e0572e', strokeWidth: o.sw ?? 2.2, roughness: o.rough ?? 1.2 }));
      if (o.dash) n1.querySelectorAll('path').forEach((x) => x.setAttribute('stroke-dasharray', o.dash));
      g.appendChild(n1);
      if (o.fill) { const d = 'M' + pts.map((p) => p.join(',')).join(' L') + 'Z'; el('path', { d, fill: o.fill }, g).parentNode.insertBefore(g.lastChild, n1); }
      return n1;
    };
    api.pieces = (list) => {
      const sorted = list.slice().sort((a, b) => b[2] - a[2]);
      for (const it of sorted) {
        const [type, side, u, v, o = {}] = it;
        const p = P(u, v), s = S(p[2]) * (o.scale || 1);
        const g = el('g', { transform: `translate(${p[0]},${p[1] - (o.lift || 0)}) scale(${s})` }, gPieces);
        if (o.lift) el('ellipse', { cx: 0, cy: (o.lift / s) + 4, rx: 36, ry: 13, fill: 'rgba(70,55,40,.2)' }, g);
        if (o.ghost) g.setAttribute('opacity', o.ghost);
        piece(g, type, side, Object.assign({ shadow: !o.lift }, o));
        if (o.after) o.after(g, s);
      }
    };
    api.trail = (a, b, o = {}) => { // dotted ink trail, arcing for a jump
      const pa = P(...a), pb = P(...b); const n = o.n || 13; const h = o.hop ?? 40;
      for (let i = 1; i < n; i++) {
        const t = i / n; const x = pa[0] + (pb[0] - pa[0]) * t, y = pa[1] + (pb[1] - pa[1]) * t - Math.sin(t * Math.PI) * h;
        el('circle', { cx: x + (Math.sin(i * 7.3) * 1.2), cy: y, r: (o.r || 3.4) * (0.55 + 0.45 * t), fill: o.color || '#2a3488', opacity: 0.35 + 0.6 * t }, o.layer || gTop);
      }
    };
    return api;
  }
  window.makeBoard = makeBoard;
})();
