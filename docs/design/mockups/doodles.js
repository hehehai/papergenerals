/* 纸上象棋 · Doodle Xiangqi — shared doodle library (needs global `rough`) */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const rc = rough.svg(document.createElementNS(NS, 'svg'));
  let seedC = 7;

  const PAL = {
    red:  { main: '#e8643a', light: '#fbc9a6', dark: '#b8401f', line: '#8f3a20', char: '#c0391b', ring: '#e8643a' },
    blue: { main: '#4d62c4', light: '#d3d9f6', dark: '#2a3488', line: '#232b6e', char: '#2a3488', ring: '#4357b8' },
  };
  const YEL = { fill: '#e9a92c', light: '#fde38e' };
  const CREAM = { fill: '#e3b98a', light: '#fdf0da' };
  const INK = '#2b2430';
  const LABEL = {
    red:  { k: '帅', a: '仕', e: '相', h: '马', r: '车', c: '炮', p: '兵' },
    blue: { k: '将', a: '士', e: '象', h: '马', r: '车', c: '炮', p: '卒' },
  };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function O(o) {
    return Object.assign({ roughness: 1, bowing: 0.8, strokeWidth: 1.5, hachureGap: 3, fillWeight: 1, hachureAngle: -41, seed: seedC++ }, o);
  }
  function E(cx, cy, rx, ry) {
    return `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy} Z`;
  }
  // underlay solid + rough hachure + rough outline
  let OUTLINE = false;
  function blob(g, d, o = {}) {
    if (OUTLINE) {
      if (!o.stroke) return null;
      const n = rc.path(d, O({ stroke: '#aaa4b0', strokeWidth: 1.6, roughness: 0.4, disableMultiStroke: true }));
      n.querySelectorAll('path').forEach((x) => x.setAttribute('stroke-dasharray', '6 5'));
      g.appendChild(n); return n;
    }
    if (o.light) el('path', { d, fill: o.light, stroke: 'none', opacity: o.op ?? 1 }, g);
    const n = rc.path(d, O({
      fill: o.fill, fillStyle: o.fs || 'hachure', stroke: o.stroke || 'none', strokeWidth: o.sw ?? 1.5,
      hachureGap: o.gap ?? 3.5, roughness: o.rough ?? 1, fillWeight: o.fw ?? 0.9, hachureAngle: o.angle ?? -41, bowing: o.bow ?? 0.8,
    }));
    g.appendChild(n);
    return n;
  }
  function line(g, pts, o = {}) {
    const n = rc.linearPath(pts, O({ stroke: o.stroke || INK, strokeWidth: o.sw ?? 1.5, roughness: o.rough ?? 0.9, bowing: o.bow ?? 1 }));
    g.appendChild(n);
    return n;
  }
  function curve(g, pts, o = {}) {
    const n = rc.curve(pts, O({ stroke: o.stroke || INK, strokeWidth: o.sw ?? 1.5, roughness: o.rough ?? 0.9, fill: o.fill, fillStyle: o.fs || 'hachure', hachureGap: o.gap ?? 3 }));
    g.appendChild(n);
    return n;
  }
  function plain(g, d, attrs) { return el('path', Object.assign({ d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, attrs), g); }

  // ---------- faces ----------
  function face(g, x, y, s = 1, mood = 'happy') {
    const eyeDx = 7 * s;
    if (mood === 'sleepy' || mood === 'joy') {
      for (const dx of [-eyeDx, eyeDx]) plain(g, mood === 'joy'
        ? `M${x + dx - 3 * s},${y + 1 * s} Q${x + dx},${y - 3.5 * s} ${x + dx + 3 * s},${y + 1 * s}`
        : `M${x + dx - 3 * s},${y} Q${x + dx},${y + 3 * s} ${x + dx + 3 * s},${y}`, { stroke: INK, 'stroke-width': 1.6 * s });
    } else {
      for (const dx of [-eyeDx, eyeDx]) {
        el('ellipse', { cx: x + dx, cy: y, rx: 2.7 * s, ry: 3.3 * s, fill: INK }, g);
        el('circle', { cx: x + dx + 0.9 * s, cy: y - 1.3 * s, r: 1 * s, fill: '#fff' }, g);
      }
      if (mood === 'smug') for (const dx of [-eyeDx, eyeDx]) plain(g, `M${x + dx - 3.5 * s},${y - 2.2 * s} L${x + dx + 3.5 * s},${y - 1.6 * s}`, { stroke: INK, 'stroke-width': 1.6 * s });
      if (mood === 'angry') { plain(g, `M${x - eyeDx - 3.5 * s},${y - 5.5 * s} L${x - eyeDx + 3 * s},${y - 3.5 * s}`, { stroke: INK, 'stroke-width': 1.4 * s }); plain(g, `M${x + eyeDx + 3.5 * s},${y - 5.5 * s} L${x + eyeDx - 3 * s},${y - 3.5 * s}`, { stroke: INK, 'stroke-width': 1.4 * s }); }
    }
    for (const dx of [-12 * s, 12 * s]) el('ellipse', { cx: x + dx, cy: y + 5 * s, rx: 3.8 * s, ry: 2.3 * s, fill: '#f08c8c', opacity: 0.55 }, g);
    if (mood === 'open' || mood === 'joy') el('path', { d: `M${x - 3 * s},${y + 4 * s} Q${x},${y + 10 * s} ${x + 3 * s},${y + 4 * s} Z`, fill: '#c2414b' }, g);
    else if (mood === 'angry' || mood === 'worried') plain(g, `M${x - 2.5 * s},${y + 6.5 * s} Q${x},${y + 4 * s} ${x + 2.5 * s},${y + 6.5 * s}`, { stroke: INK, 'stroke-width': 1.3 * s });
    else plain(g, `M${x - 3 * s},${y + 4 * s} Q${x},${y + 7.5 * s} ${x + 3 * s},${y + 4 * s}`, { stroke: INK, 'stroke-width': 1.3 * s });
  }

  // ---------- piece base (traditional disc lying on the paper) ----------
  function base(g, side, label, o = {}) {
    const p = PAL[side];
    if (o.shadow !== false) el('ellipse', { cx: 4, cy: 9, rx: 40, ry: 15, fill: 'rgba(70,55,40,.16)' }, g);
    blob(g, `M-35,0 L-35,6 A35,15 0 0 0 35,6 L35,0 Z`, { fill: '#c9b08a', light: '#eadcbf', stroke: p.line, sw: 1.2, gap: 2.4, rough: 0.6 });
    blob(g, E(0, 0, 35, 15), { light: '#fdf7e8', stroke: p.line, sw: 1.3, rough: 0.6 });
    blob(g, E(0, 0, 29.5, 12), { stroke: p.ring, sw: 1.4, rough: 0.8 });
    el('text', { x: 0, y: 0, 'font-family': 'MSZ', 'font-size': 26, 'text-anchor': 'middle', fill: p.char, transform: 'translate(0,13) scale(1.05,.6)' }, g).textContent = label;
  }

  // ---------- piece bodies (bottom at y=0, drawn upward) ----------
  const BODY = {};
  BODY.p = (g, p, o) => { // mushroom soldier
    blob(g, 'M-15,0 C-19,-20 -15,-38 0,-40 C15,-38 19,-20 15,0 Q0,4 -15,0 Z', { fill: CREAM.fill, light: CREAM.light, stroke: p.line });
    // spear
    line(g, [[22, 2], [25, -58]], { stroke: '#8a6a4a', sw: 2.2 });
    blob(g, 'M25,-58 L21,-64 L26,-74 L30,-63 Z', { fill: '#9aa0aa', light: '#dfe3ea', stroke: '#555a66', sw: 1.1 });
    blob(g, 'M14,-18 Q20,-20 22,-24', { stroke: p.line, sw: 1.4 });
    blob(g, 'M-29,-34 C-30,-60 -14,-72 0,-72 C14,-72 30,-60 29,-34 Q0,-25 -29,-34 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.6 });
    for (const [x, y, r] of [[-14, -54, 5], [5, -63, 4.2], [16, -47, 4], [-1, -45, 3], [-21, -40, 2.6]]) el('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.85, fill: '#fffaf0', opacity: 0.95 }, g);
    face(g, 0, -19, 0.95, o.mood || 'happy');
  };
  BODY.h = (g, p, o) => { // little horse
    for (const x of [-17, -8, 7, 15]) blob(g, `M${x - 3},-20 L${x - 3},-1 L${x + 3},-1 L${x + 3},-20 Z`, { fill: p.main, light: p.light, stroke: p.line, sw: 1.2, gap: 2.4 });
    for (const x of [-17, -8, 7, 15]) el('rect', { x: x - 3.5, y: -4, width: 7, height: 4, rx: 1.5, fill: p.dark }, g);
    blob(g, 'M-22,-30 C-34,-34 -36,-22 -30,-14', { stroke: p.dark, sw: 3, rough: 0.6 });
    blob(g, E(-2, -28, 23, 13), { fill: p.main, light: p.light, stroke: p.line, sw: 1.5 });
    blob(g, 'M6,-34 C4,-48 6,-60 13,-68 C19,-76 33,-76 36,-67 C38,-60 33,-56 27,-56 C23,-50 22,-42 22,-34 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.5 });
    blob(g, 'M14,-71 L17,-83 L23,-72 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.2, gap: 2.2 });
    blob(g, 'M13,-70 L5,-66 L9,-61 L2,-56 L6,-51 L1,-45 L6,-40 L10,-50 L10,-62 Z', { fill: p.dark, light: p.dark, stroke: p.line, sw: 1, gap: 2 });
    el('ellipse', { cx: 33, cy: -62, rx: 1.3, ry: 1.1, fill: INK }, g);
    face(g, 24, -66, 0.75, o.mood || 'happy');
  };
  BODY.r = (g, p, o) => { // little cart
    line(g, [[16, -46], [16, -78]], { stroke: '#7a5a3a', sw: 2 });
    blob(g, 'M16,-78 Q26,-76 33,-72 Q25,-68 16,-66 Z', { fill: YEL.fill, light: YEL.light, stroke: '#8a6a20', sw: 1.1, gap: 2.2 });
    blob(g, 'M-28,-50 L28,-50 L26,-14 Q0,-10 -26,-14 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.6 });
    blob(g, 'M-31,-54 L31,-54 L29,-47 L-29,-47 Z', { fill: p.dark, light: p.main, stroke: p.line, sw: 1.3, gap: 2.4 });
    for (const x of [-15, 15]) {
      blob(g, E(x, -12, 11, 11), { fill: '#7a5a3a', light: '#d9b48a', stroke: '#4e3620', sw: 1.4, gap: 2.6 });
      el('circle', { cx: x, cy: -12, r: 3, fill: '#4e3620' }, g);
      for (let a = 0; a < 3; a++) { const t = a * Math.PI / 3 + 0.3; plain(g, `M${x + Math.cos(t) * 9},${-12 + Math.sin(t) * 9} L${x - Math.cos(t) * 9},${-12 - Math.sin(t) * 9}`, { stroke: '#4e3620', 'stroke-width': 1 }); }
    }
    face(g, 0, -34, 0.95, o.mood || 'happy');
  };
  BODY.c = (g, p, o) => { // little cannon
    for (const [x, y] of [[24, -6], [32, -6], [28, -13]]) blob(g, E(x, y, 4.4, 4.4), { fill: '#555', light: '#9a9aa2', stroke: '#333', sw: 1, gap: 2 });
    const b = el('g', { transform: 'translate(-2,-36) rotate(-24)' }, g);
    blob(b, 'M-27,-13 Q-31,0 -27,13 L22,11 L22,-11 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.6 });
    blob(b, 'M-12,-12.5 L-12,12.5 M4,-11.5 L4,11.5', { stroke: p.dark, sw: 2 });
    blob(b, E(24, 0, 5.5, 13), { fill: p.dark, light: p.dark, stroke: p.line, sw: 1.4, gap: 2 });
    el('ellipse', { cx: 25, cy: 0, rx: 2.5, ry: 8, fill: '#2a1f22' }, b);
    face(b, -10, -1, 0.85, o.mood || 'happy');
    blob(g, E(-6, -16, 15, 15), { fill: '#7a5a3a', light: '#d9b48a', stroke: '#4e3620', sw: 1.5, gap: 2.6 });
    el('circle', { cx: -6, cy: -16, r: 3.5, fill: '#4e3620' }, g);
    for (let a = 0; a < 4; a++) { const t = a * Math.PI / 4; plain(g, `M${-6 + Math.cos(t) * 12},${-16 + Math.sin(t) * 12} L${-6 - Math.cos(t) * 12},${-16 - Math.sin(t) * 12}`, { stroke: '#4e3620', 'stroke-width': 1 }); }
    // puff
    blob(g, 'M26,-62 q-2,-8 6,-8 q2,-7 9,-3 q8,-1 6,7 q4,6 -4,8 q-8,4 -11,-1 q-8,1 -6,-3 Z', { light: '#ffffff', stroke: '#9a93a0', sw: 1, rough: 0.7, op: 0.9 });
  };
  BODY.k = (g, p, o) => { // crowned owl
    blob(g, 'M-25,0 C-31,-30 -26,-64 0,-66 C26,-64 31,-30 25,0 Q0,5 -25,0 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.7 });
    blob(g, 'M-24,-58 L-27,-74 L-14,-64 Z', { fill: p.dark, light: p.main, stroke: p.line, sw: 1.2, gap: 2 });
    blob(g, 'M24,-58 L27,-74 L14,-64 Z', { fill: p.dark, light: p.main, stroke: p.line, sw: 1.2, gap: 2 });
    blob(g, E(0, -20, 15, 16), { light: '#fdf2e0', stroke: p.line, sw: 1, rough: 0.7, op: 0.95 });
    for (const [x, y] of [[-6, -26], [5, -24], [-2, -16], [8, -14], [-9, -12]]) plain(g, `M${x - 2.5},${y - 1.5} L${x},${y + 1} L${x + 2.5},${y - 1.5}`, { stroke: p.dark, 'stroke-width': 1.1 });
    blob(g, 'M-24,-36 Q-34,-20 -22,-6', { stroke: p.line, sw: 1.6 });
    blob(g, 'M24,-36 Q34,-20 22,-6', { stroke: p.line, sw: 1.6 });
    for (const x of [-10, 10]) {
      blob(g, E(x, -46, 9, 9), { light: '#fffdf7', stroke: p.line, sw: 1.3, rough: 0.6 });
      el('circle', { cx: x + 1, cy: -45, r: 4.6, fill: INK }, g);
      el('circle', { cx: x + 2.4, cy: -47, r: 1.6, fill: '#fff' }, g);
    }
    if (o.mood === 'smug') for (const x of [-10, 10]) el('path', { d: `M${x - 9.5},-47 A9.5,9.5 0 0 1 ${x + 9.5},-47 Z`, fill: p.light, stroke: p.line, 'stroke-width': 1 }, g);
    blob(g, 'M-4,-38 L4,-38 L0,-31 Z', { fill: YEL.fill, light: YEL.light, stroke: '#8a6a20', sw: 1, gap: 2 });
    for (const x of [-17, 17]) el('ellipse', { cx: x, cy: -36, rx: 3.6, ry: 2.2, fill: '#f08c8c', opacity: 0.55 }, g);
    blob(g, 'M-14,-63 L-15,-80 L-7,-72 L0,-85 L7,-72 L15,-80 L14,-63 Q0,-60 -14,-63 Z', { fill: YEL.fill, light: YEL.light, stroke: '#8a6a20', sw: 1.3, gap: 2.4 });
    el('circle', { cx: 0, cy: -69, r: 2.6, fill: '#d6343e' }, g);
  };
  let clipN = 0;
  BODY.a = (g, p, o) => { // bee guard
    for (const s of [-1, 1]) blob(g, E(s * 20, -58, 13, 9), { light: 'rgba(225,240,255,.9)', stroke: '#7d8aa8', sw: 1.1, rough: 0.7 });
    line(g, [[22, 2], [25, -70]], { stroke: '#8a6a4a', sw: 2.2 });
    blob(g, 'M25,-70 L21,-76 L26,-86 L30,-75 Z', { fill: '#9aa0aa', light: '#dfe3ea', stroke: '#555a66', sw: 1.1 });
    const id = 'beeclip' + (clipN++);
    const cp = el('clipPath', { id }, g); el('path', { d: E(0, -32, 20, 28) }, cp);
    blob(g, E(0, -32, 20, 28), { fill: YEL.fill, light: YEL.light });
    const st = el('g', { 'clip-path': `url(#${id})` }, g);
    for (const y of [-30, -16]) blob(st, `M-24,${y - 4} Q0,${y} 24,${y - 4} L24,${y + 3} Q0,${y + 7} -24,${y + 3} Z`, { fill: p.dark, light: p.main, gap: 2.2 });
    blob(g, E(0, -32, 20, 28), { stroke: p.line, sw: 1.6 });
    for (const s of [-1, 1]) {
      blob(g, `M${s * 5},-58 Q${s * 8},-70 ${s * 13},-72`, { stroke: p.line, sw: 1.3 });
      el('circle', { cx: s * 13.5, cy: -72.5, r: 2.4, fill: p.dark }, g);
    }
    blob(g, 'M18,-28 Q24,-30 23,-36', { stroke: p.line, sw: 1.4 });
    face(g, 0, -43, 0.9, o.mood || 'happy');
  };
  BODY.e = (g, p, o) => { // little elephant
    for (const x of [-12, 12]) blob(g, `M${x - 6},-10 L${x - 6},0 L${x + 6},0 L${x + 6},-10 Z`, { fill: p.main, light: p.light, stroke: p.line, sw: 1.2, gap: 2.4 });
    for (const s of [-1, 1]) blob(g, E(s * 25, -38, 12, 16), { fill: p.dark, light: p.main, stroke: p.line, sw: 1.4, gap: 2.6 });
    for (const s of [-1, 1]) el('ellipse', { cx: s * 26, cy: -38, rx: 6, ry: 9, fill: '#f6a6a6', opacity: 0.5 }, g);
    blob(g, 'M-23,-6 C-28,-30 -22,-54 0,-55 C22,-54 28,-30 23,-6 Q0,0 -23,-6 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.6 });
    blob(g, 'M-5,-36 C-8,-22 -5,-13 5,-11 C11,-10 13,-16 8,-17 C4,-18 3,-23 5,-36 Z', { fill: p.main, light: p.light, stroke: p.line, sw: 1.3, gap: 2.4 });
    for (const s of [-1, 1]) blob(g, `M${s * 8},-30 Q${s * 11},-24 ${s * 9},-20`, { stroke: '#a89a84', sw: 2.4, rough: 0.4 });
    blob(g, 'M0,-55 C-2,-62 4,-66 6,-62 C10,-66 14,-60 8,-57', { fill: '#7fae5a', light: '#c8e6a8', stroke: '#4f7a34', sw: 1, gap: 2 });
    face(g, 0, -40, 0.9, o.mood || 'happy');
  };

  const STICKER = {
    scarf(g, x, y, s = 1, c = '#4aa0d8') {
      const t = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
      blob(t, 'M-12,-4 Q0,4 14,-6 L16,2 Q0,12 -12,4 Z', { fill: c, light: '#d6ecfb', stroke: '#2a5a8a', sw: 1.2, gap: 2.2 });
      blob(t, 'M-6,4 L-10,20 L-3,19 L0,6 Z', { fill: c, light: '#d6ecfb', stroke: '#2a5a8a', sw: 1.1, gap: 2 });
      for (const k of [-9, -6, -3]) plain(t, `M${k - 1},20 l-1,4`, { stroke: '#2a5a8a', 'stroke-width': 1 });
    },
    flower(g, x, y, s = 1) {
      const t = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; blob(t, E(Math.cos(a) * 5, Math.sin(a) * 5, 4, 4), { fill: '#f07a8a', light: '#fcd0d6', stroke: '#b84a5a', sw: 0.9, gap: 1.8 }); }
      blob(t, E(0, 0, 3, 3), { fill: '#f0b020', light: '#fde68f', stroke: '#b98410', sw: 0.8, gap: 1.5 });
    },
    hat(g, x, y, s = 1) {
      const t = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
      blob(t, 'M-14,0 Q0,4 14,0 L12,-4 Q0,-1 -12,-4 Z', { fill: '#5a4a8a', light: '#cfc6ea', stroke: '#2a2050', sw: 1.1, gap: 2 });
      blob(t, 'M-8,-3 L-7,-18 Q0,-20 7,-18 L8,-3 Z', { fill: '#5a4a8a', light: '#cfc6ea', stroke: '#2a2050', sw: 1.2, gap: 2.2 });
      blob(t, 'M-7.6,-8 L7.6,-8 L7.8,-5 L-7.8,-5 Z', { fill: '#e8584a', light: '#e8584a', stroke: 'none', gap: 1.5 });
    },
    bow(g, x, y, s = 1) {
      const t = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
      blob(t, 'M0,0 L-12,-7 L-12,7 Z M0,0 L12,-7 L12,7 Z', { fill: '#e8584a', light: '#fbc0b8', stroke: '#8f2a20', sw: 1.1, gap: 2 });
      blob(t, E(0, 0, 3, 3), { fill: '#8f2a20', light: '#e8584a', stroke: '#8f2a20', sw: 1 });
    },
    glasses(g, x, y, s = 1) {
      const t = el('g', { transform: `translate(${x},${y}) scale(${s})` }, g);
      for (const dx of [-7, 7]) blob(t, E(dx, 0, 5.5, 5), { stroke: '#2b2430', sw: 1.4 });
      plain(t, 'M-1.5,0 Q0,-2 1.5,0', { stroke: '#2b2430', 'stroke-width': 1.4 });
    },
  };
  function piece(g, type, side, o = {}) {
    const p = PAL[side];
    const root = el('g', {}, g);
    if (o.outline) {
      OUTLINE = true;
      try { if (o.base !== false) base(root, side, o.label || LABEL[side][type], o); const body = el('g', { transform: 'translate(0,-6)' }, root); BODY[type](body, p, {}); }
      finally { OUTLINE = false; }
      root.querySelectorAll('ellipse,circle,rect').forEach((x) => x.remove());
      root.querySelectorAll('path:not([stroke-dasharray])').forEach((x) => x.remove());
      root.querySelectorAll('text').forEach((x) => x.setAttribute('fill', '#b8b2bc'));
      return root;
    }
    if (o.base !== false) base(root, side, o.label || LABEL[side][type], o);
    const body = el('g', { transform: `translate(0,${o.base === false ? 0 : -6})` }, root);
    BODY[type](body, p, o);
    if (o.base !== false && o.frontLabel) {
      // repeat the label over the body's feet when the body hides it
    }
    return root;
  }

  // ---------- decorative doodles (each in its own viewBox) ----------
  const DOODLE = {};
  DOODLE.sun = { vb: '-60 -60 120 120', draw(g) {
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r1 = 33, r2 = i % 2 ? 46 : 54; line(g, [[Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a) * r2, Math.sin(a) * r2]], { stroke: '#e9a020', sw: 2.4 }); }
    blob(g, E(0, 0, 27, 27), { fill: '#f0b020', light: '#fde28a', stroke: '#c98a10', sw: 1.8, gap: 3.2 });
    face(g, 0, 0, 1.2, 'joy');
  } };
  DOODLE.rainbow = { vb: '-110 -70 220 80', draw(g) {
    const cols = ['#e8584a', '#f29a3a', '#f3cd45', '#7fbf5a', '#5a9ad8', '#8a6cc8'];
    cols.forEach((c, i) => { const r = 92 - i * 9; blob(g, `M${-r},0 A${r},${r * 0.68} 0 0 1 ${r},0`, { stroke: c, sw: 5.5, rough: 0.8 }); });
    for (const x of [-92, 92]) blob(g, `M${x - 24},6 q-4,-12 8,-12 q2,-10 14,-6 q10,-6 16,4 q12,0 8,12 Z`, { light: '#ffffff', stroke: '#8fa6c8', sw: 1.5, rough: 0.8 });
  } };
  DOODLE.cloud = { vb: '-60 -34 120 60', draw(g) {
    blob(g, 'M-48,14 q-10,-20 10,-22 q2,-20 24,-16 q10,-16 30,-6 q20,-6 22,14 q16,4 6,22 Q0,22 -48,14 Z', { fill: '#a7c4ea', light: '#eaf2ff', stroke: '#6f8fc0', sw: 1.6, gap: 4 });
  } };
  DOODLE.whale = { vb: '-80 -60 160 110', draw(g) {
    for (const [a, b] of [[[-6, -26], [-12, -46]], [[0, -27], [0, -50]], [[6, -26], [12, -46]]]) line(g, [a, b], { stroke: '#5a9ad8', sw: 2 });
    blob(g, 'M-55,10 C-58,-22 -20,-30 8,-24 C34,-18 50,-4 52,14 C50,30 20,36 -10,34 C-40,32 -54,26 -55,10 Z', { fill: '#4a6fc4', light: '#bcd0f2', stroke: '#2a3f8a', sw: 1.8, gap: 3.4 });
    blob(g, 'M50,10 C60,0 70,-10 76,-4 C72,4 68,8 72,18 C64,20 58,18 50,18 Z', { fill: '#4a6fc4', light: '#bcd0f2', stroke: '#2a3f8a', sw: 1.6, gap: 3 });
    blob(g, 'M-50,16 Q-10,26 40,18 Q20,34 -10,33 Q-40,32 -50,16 Z', { light: '#eef4ff', stroke: '#2a3f8a', sw: 1, op: 0.95 });
    face(g, -28, 4, 1.1, 'happy');
    for (const x of [-60, -20, 30]) plain(g, `M${x},44 q8,-6 16,0 q8,6 16,0`, { stroke: '#8fb4e0', 'stroke-width': 1.8 });
  } };
  DOODLE.star = { vb: '-22 -22 44 44', draw(g, o) {
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7.5 : 18; pts.push(`${Math.cos(a) * r},${Math.sin(a) * r}`); }
    blob(g, 'M' + pts.join(' L') + ' Z', { fill: o.color || '#f0b020', light: o.light || '#fde68f', stroke: o.stroke || '#b98410', sw: 1.4, gap: 2.6 });
  } };
  DOODLE.garland = { vb: '0 -10 600 90', draw(g) {
    const pts = []; for (let i = 0; i <= 30; i++) { const x = i * 20; pts.push([x, 10 + Math.sin(i / 30 * Math.PI) * 38]); }
    curve(g, pts, { stroke: '#8a7a6a', sw: 1.3 });
    const cols = [['#e8643a', '#fbc9a6', '#a63a1f'], ['#f0b020', '#fde68f', '#b98410'], ['#4357b8', '#c9d0f2', '#232b6e'], ['#7fae5a', '#d6ecbf', '#4f7a34']];
    for (let i = 1; i < 10; i++) {
      const x = i * 60, y = 10 + Math.sin(x / 600 * Math.PI) * 38 + 2; const c = cols[i % 4];
      const st = el('g', { transform: `translate(${x},${y + 16}) rotate(${(i * 37) % 30 - 15}) scale(.75)` }, g);
      line(g, [[x, y - 2], [x, y + 6]], { stroke: '#8a7a6a', sw: 1 });
      DOODLE.star.draw(st, { color: c[0], light: c[1], stroke: c[2] });
    }
  } };
  DOODLE.grass = { vb: '-20 -26 40 28', draw(g) {
    for (const [a, b, c] of [[[-10, 0], [-14, -16], '#6f9e4a'], [[-3, 0], [-3, -22], '#7fae5a'], [[4, 0], [8, -18], '#5d8c3c'], [[10, 0], [16, -10], '#7fae5a']]) curve(g, [a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b], { stroke: c, sw: 1.8 });
  } };
  DOODLE.flower = { vb: '-24 -40 48 64', draw(g, o) {
    curve(g, [[0, 22], [2, 6], [0, -10]], { stroke: '#5d8c3c', sw: 1.8 });
    blob(g, 'M1,10 q10,-10 14,-2 q-6,8 -14,2 Z', { fill: '#7fae5a', light: '#cfe8b4', stroke: '#4f7a34', sw: 1, gap: 2 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; blob(g, E(Math.cos(a) * 9, -14 + Math.sin(a) * 9, 6.5, 6.5), { fill: o.color || '#f07a8a', light: o.light || '#fcd0d6', stroke: o.stroke || '#b84a5a', sw: 1, gap: 2.2 }); }
    blob(g, E(0, -14, 5.5, 5.5), { fill: '#f0b020', light: '#fde68f', stroke: '#b98410', sw: 1, gap: 2 });
  } };
  DOODLE.heart = { vb: '-20 -18 40 36', draw(g, o) {
    blob(g, 'M0,14 C-22,0 -18,-16 -6,-14 C-2,-13 0,-9 0,-7 C0,-9 2,-13 6,-14 C18,-16 22,0 0,14 Z', { fill: o.color || '#e8584a', light: o.light || '#fbc0b8', stroke: o.stroke || '#a63a2f', sw: 1.4, gap: 2.4 });
  } };
  DOODLE.plane = { vb: '-60 -30 120 60', draw(g) {
    plain(g, 'M-58,22 C-40,26 -30,6 -46,2 C-60,-2 -50,22 -20,14', { stroke: '#9a93a0', 'stroke-width': 1.4, 'stroke-dasharray': '4 5' });
    blob(g, 'M-20,10 L52,-22 L10,22 Z', { light: '#ffffff', stroke: '#4a5070', sw: 1.6 });
    blob(g, 'M-20,10 L52,-22 L2,6 L4,22 Z', { fill: '#c9d0f2', light: '#eef0fb', stroke: '#4a5070', sw: 1.3 });
  } };
  DOODLE.swirl = { vb: '-30 -30 60 60', draw(g, o) {
    const pts = []; for (let t = 0; t < 14; t += 0.35) pts.push([Math.cos(t) * t * 1.9, Math.sin(t) * t * 1.9]);
    curve(g, pts, { stroke: o.stroke || '#9a93a0', sw: 1.4 });
  } };
  DOODLE.mushroom = { vb: '-30 -40 60 50', draw(g) {
    blob(g, 'M-8,4 C-10,-8 -8,-16 0,-16 C8,-16 10,-8 8,4 Z', { fill: CREAM.fill, light: CREAM.light, stroke: '#8f3a20', sw: 1.2 });
    blob(g, 'M-20,-12 C-20,-30 -8,-36 0,-36 C8,-36 20,-30 20,-12 Q0,-6 -20,-12 Z', { fill: '#e8584a', light: '#fbc0b8', stroke: '#8f3a20', sw: 1.3 });
    for (const [x, y] of [[-8, -24], [6, -28], [12, -18]]) el('circle', { cx: x, cy: y, r: 3, fill: '#fff' }, g);
  } };
  DOODLE.pencil = { vb: '-80 -14 160 28', draw(g, o) {
    const c = o.color || '#e8643a';
    blob(g, 'M-60,-9 L40,-9 L40,9 L-60,9 Z', { fill: c, light: o.light || '#fbc9a6', stroke: '#5a4030', sw: 1.4 });
    blob(g, 'M40,-9 L64,0 L40,9 Z', { fill: '#e3b98a', light: '#fdf0da', stroke: '#5a4030', sw: 1.3, gap: 2.4 });
    blob(g, 'M57,-2.6 L64,0 L57,2.6 Z', { fill: c, light: c, stroke: '#5a4030', sw: 1, gap: 1.5 });
    blob(g, 'M-72,-9 L-60,-9 L-60,9 L-72,9 Q-76,0 -72,-9 Z', { fill: '#f08ca0', light: '#fcd0d8', stroke: '#5a4030', sw: 1.3, gap: 2.2 });
    blob(g, 'M-62,-9 L-56,-9 L-56,9 L-62,9 Z', { fill: '#a8a8b0', light: '#dcdce2', stroke: '#5a4030', sw: 1.1, gap: 1.6 });
  } };
  DOODLE.underline = { vb: '0 -10 300 26', draw(g, o) {
    const c = o.stroke || '#e0572e';
    curve(g, [[4, 6], [70, 0], [150, 4], [230, -1], [296, 3]], { stroke: c, sw: 3 });
    curve(g, [[30, 12], [120, 7], [200, 11], [270, 6]], { stroke: c, sw: 2.2 });
  } };
  DOODLE.spinner = { vb: '-40 -40 80 80', draw(g) {
    const pts = []; for (let t = 0; t < 5.2; t += 0.25) pts.push([Math.cos(t) * 26, Math.sin(t) * 26]);
    curve(g, pts, { stroke: '#5a5560', sw: 2.4 });
    for (let i = 0; i < 4; i++) { const t = 5.5 + i * 0.22; el('circle', { cx: Math.cos(t) * 26, cy: Math.sin(t) * 26, r: 1.6 + i * 0.1, fill: '#9a93a0', opacity: 0.4 + i * 0.1 }, g); }
    const pg = el('g', { transform: 'translate(14,-24) rotate(-130) scale(.42)' }, g);
    DOODLE.pencil.draw(pg, { color: '#4357b8', light: '#c9d0f2' });
  } };
  DOODLE.crown = { vb: '-30 -26 60 40', draw(g) {
    blob(g, 'M-22,10 L-24,-16 L-11,-4 L0,-22 L11,-4 L24,-16 L22,10 Q0,14 -22,10 Z', { fill: YEL.fill, light: YEL.light, stroke: '#8a6a20', sw: 1.5 });
    el('circle', { cx: 0, cy: 0, r: 3.5, fill: '#d6343e' }, g);
  } };
  DOODLE.arrow = { vb: '0 0 100 100', draw(g, o) {
    const pts = o.pts || [[5, 50], [50, 40], [95, 50]];
    curve(g, pts, { stroke: o.stroke || '#5a5560', sw: o.sw || 2.2 });
    const [a, b] = [pts[pts.length - 2], pts[pts.length - 1]];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = o.head || 14;
    line(g, [[b[0] - Math.cos(ang - 0.45) * L, b[1] - Math.sin(ang - 0.45) * L], b, [b[0] - Math.cos(ang + 0.45) * L, b[1] - Math.sin(ang + 0.45) * L]], { stroke: o.stroke || '#5a5560', sw: o.sw || 2.2 });
  } };
  DOODLE.medal = { vb: '-30 -40 60 76', draw(g, o) {
    const c = { 1: ['#f0b020', '#fde68f', '#9a6a10'], 2: ['#9aa4b4', '#e4e8ee', '#5a6070'], 3: ['#c87a3a', '#f4d0b0', '#7a4a20'] }[o.rank || 1];
    blob(g, 'M-14,-38 L-4,-8 L4,-8 L-6,-38 Z', { fill: '#e8584a', light: '#fbc0b8', stroke: '#8f3a20', sw: 1.1, gap: 2.2 });
    blob(g, 'M14,-38 L4,-8 L-4,-8 L6,-38 Z', { fill: '#4357b8', light: '#c9d0f2', stroke: '#232b6e', sw: 1.1, gap: 2.2 });
    blob(g, E(0, 10, 19, 19), { fill: c[0], light: c[1], stroke: c[2], sw: 1.6, gap: 2.8 });
    el('text', { x: 0, y: 18, 'font-family': 'KL', 'font-size': 22, 'text-anchor': 'middle', fill: c[2] }, g).textContent = o.rank || 1;
  } };
  DOODLE.emoji = { vb: '-22 -22 44 44', draw(g, o) {
    blob(g, E(0, 0, 18, 18), { fill: '#f0b020', light: '#fde68f', stroke: '#b98410', sw: 1.4, gap: 3 });
    face(g, 0, -2, 1.05, o.mood || 'joy');
  } };
  DOODLE.qr = { vb: '0 0 210 210', draw(g) {
    // pseudo-random hand-drawn QR
    let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const N = 21, c = 10;
    const finder = (x, y) => {
      blob(g, `M${x * c},${y * c} h${7 * c} v${7 * c} h${-7 * c} Z`, { stroke: INK, sw: 2.2, rough: 0.6 });
      blob(g, `M${x * c + 2 * c},${y * c + 2 * c} h${3 * c} v${3 * c} h${-3 * c} Z`, { fill: INK, light: '#3a3446', fs: 'hachure', gap: 1.8, stroke: INK, sw: 1.2, rough: 0.6 });
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (inF) continue;
      if (x > 8 && x < 12 && y > 8 && y < 12) continue;
      if (rnd() < 0.48) el('rect', { x: x * c + 1 + rnd() * 1.2, y: y * c + 1 + rnd() * 1.2, width: c - 1.5, height: c - 1.5, rx: 2, fill: INK, opacity: 0.85 + rnd() * 0.15 }, g);
    }
    finder(0, 0); finder(14, 0); finder(0, 14);
    // tiny horse in the middle
    const m = el('g', { transform: 'translate(105,116) scale(.36)' }, g);
    el('rect', { x: -40, y: -96, width: 80, height: 100, rx: 14, fill: '#fbf7ec' }, m);
    BODY.h(m, PAL.red, {});
  } };

  function renderDoodles(root = document) {
    root.querySelectorAll('svg[data-doodle]').forEach((s) => {
      if (s.dataset.done) return; s.dataset.done = 1;
      const d = DOODLE[s.dataset.doodle]; if (!d) return;
      s.setAttribute('viewBox', s.dataset.vb || d.vb); s.classList.add('dd');
      const o = Object.assign({}, s.dataset);
      if (o.pts) o.pts = JSON.parse(o.pts);
      if (o.rank) o.rank = +o.rank;
      d.draw(el('g', {}, s), o);
    });
    root.querySelectorAll('svg[data-piece]').forEach((s) => {
      if (s.dataset.done) return; s.dataset.done = 1;
      s.setAttribute('viewBox', s.dataset.vb || '-48 -96 96 116'); s.classList.add('pc');
      piece(s, s.dataset.piece, s.dataset.side || 'red', { mood: s.dataset.mood, base: s.dataset.base !== 'no', label: s.dataset.label, outline: s.dataset.outline === '1' });
    });
  }

  // ---------- rough boxes behind HTML elements ----------
  function roughify(root = document) {
    root.querySelectorAll('[data-r]').forEach((n) => {
      if (n.dataset.rdone) return; n.dataset.rdone = 1;
      n.classList.add('r');
      const w = n.offsetWidth, h = n.offsetHeight, pad = 8;
      const s = el('svg', { class: 'rr', width: w + pad * 2, height: h + pad * 2, viewBox: `${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}` });
      s.style.left = -pad + 'px'; s.style.top = -pad + 'px';
      const kind = n.dataset.r || 'rect';
      const d = n.dataset;
      let cssBg = getComputedStyle(n).backgroundColor;
      if (d.shadow && !d.bg && cssBg && cssBg !== 'rgba(0, 0, 0, 0)') { d.bg = cssBg; n.style.backgroundColor = 'transparent'; }
      const stroke = d.stroke || INK, sw = +(d.sw || 1.8), fill = d.fill, bg = d.bg, fs = d.fs || 'hachure', gap = +(d.gap || 5), rough_ = +(d.rough || 1.1);
      const rad = +(d.radius || 0);
      let path;
      if (kind === 'ellipse') path = E(w / 2, h / 2, w / 2, h / 2);
      else if (rad) path = `M${rad},0 H${w - rad} Q${w},0 ${w},${rad} V${h - rad} Q${w},${h} ${w - rad},${h} H${rad} Q0,${h} 0,${h - rad} V${rad} Q0,0 ${rad},0 Z`;
      else path = `M0,0 H${w} V${h} H0 Z`;
      if (kind === 'underline') {
        curve(s, [[0, h - 2], [w * 0.3, h + 1], [w * 0.7, h - 3], [w, h]], { stroke, sw });
      } else {
        if (d.shadow) el('path', { d: path, fill: 'rgba(80,60,30,.13)', transform: 'translate(4,5)' }, s);
        if (bg) el('path', { d: path, fill: bg, stroke: 'none' }, s);
        s.appendChild(rc.path(path, O({ stroke: d.nostroke ? 'none' : stroke, strokeWidth: sw, fill, fillStyle: fs, hachureGap: gap, roughness: rough_, fillWeight: +(d.fw || 1.2), hachureAngle: +(d.angle || -41) })));
        if (d.double) s.appendChild(rc.path(path, O({ stroke, strokeWidth: sw * 0.6, roughness: rough_ * 1.4 })));
      }
      n.insertBefore(s, n.firstChild);
    });
  }

  function ready(fn) {
    const go = () => document.fonts.ready.then(() => { fn && fn(); renderDoodles(); roughify(); document.body.dataset.ready = 1; });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  // force-load fonts used
  for (const f of ['LC', 'MSZ', 'KL']) document.fonts.load(`20px ${f}`, '纸上象棋');

  window.DX = { STICKER, PAL, LABEL, el, O, E, blob, line, curve, plain, face, base, piece, BODY, DOODLE, renderDoodles, roughify, ready, rc, INK };
})();
