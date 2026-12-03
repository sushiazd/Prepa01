/* =====================================================================
   SiteAnim (suite) : animations de logique pour l'électronique numérique (Séquence A).
   À charger APRÈS anim.js. Chaque animation s'écrit <div data-anim="nom" data-o='{…}'></div>
   dans une leçon, une fiche de cours ou une correction (SiteAnim.mount les monte).
     gate    : une porte (NON, ET, OU, NON-ET, NON-OU, XOR, XNOR), entrées cliquables, table de vérité
     chrono  : chronogrammes d'une porte, entrées modifiables, mode « devine la sortie »
     univ    : NON, ET, OU fabriqués avec seulement des NAND ou seulement des NOR
     morgan  : De Morgan en circuit (NON-ET = OU à entrées inversées, NON-OU = ET à entrées inversées)
     mux     : MUX 2/4/8 vers 1, DEMUX, et synthèse d'une fonction avec E_i ∈ {0, 1, z, z̄}
     adder   : demi-additionneur, additionneur complet, additionneur 4 bits pas à pas
     kmap    : tableau de Karnaugh cliquable avec les regroupements minimaux dessinés
     bases   : 8 bits cliquables, poids, paquets de 3 (octal) et de 4 (hexa)
     addcol  : addition posée en base 2, 8 ou 16, rang par rang avec les retenues
   Convention : un fil à 1 est vert et épais, un fil à 0 est gris et fin.
   Exporte aussi window.SiteLogic (minimisation de Karnaugh, chronogrammes statiques) pour les exercices.
   ===================================================================== */
(function () {
  'use strict';
  const HI = '#16a34a', LO = 'var(--muted)', ORA = '#d97706', BAD = '#dc2626';
  const PAL = ['#2563eb', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#16a34a', '#65a30d', '#dc2626'];
  const GRAY = [0, 1, 3, 2];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // texte SVG ; un nom qui commence par « / » est surligné (barre de négation)
  const lab = t => String(t).split(' ').map(w => w.startsWith('/') ? `<tspan style="text-decoration:overline">${esc(w.slice(1))}</tspan>` : esc(w)).join(' ');
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}"${o.a ? ` text-anchor="${o.a}"` : ''} pointer-events="none" style="fill:${o.c || 'var(--ink-2)'};font-weight:${o.b ? 600 : 400};font-size:${o.s || 14}px;font-family:${o.m ? 'var(--mono,monospace)' : 'var(--sans)'}">${lab(t)}</text>`;
  const tex = s => (window.katex ? katex.renderToString(s, { throwOnError: false }) : esc(s));
  // KaTeX est chargé en defer : si une animation se dessine avant lui, on la redessine au chargement de la page
  const pend = new Set(); window.addEventListener('load', () => { pend.forEach(f => f()); pend.clear(); });
  const run = f => { f(); if (!window.katex) pend.add(f); };
  const pc = m => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  function base(el, html) { el.classList.add('anim', 'an-logic'); el.innerHTML = html; return s => el.querySelector(s); }
  const btns = (k, list, cur) => `<div class="an-row">${list.map(([v, t]) => `<button type="button" class="btn${String(v) === String(cur) ? ' btn-primary' : ''}" data-${k}="${v}">${t}</button>`).join('')}</div>`;
  function onBtns(el, k, fn) {
    el.addEventListener('click', e => {
      const b = e.target.closest(`[data-${k}]`); if (!b || !el.contains(b) || b.tagName !== 'BUTTON') return;
      el.querySelectorAll(`button[data-${k}]`).forEach(x => x.classList.toggle('btn-primary', x === b)); fn(b.dataset[k]);
    });
  }

  /* ---------- briques de dessin ---------- */
  const W = (pts, v) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" style="fill:none;stroke:${v ? HI : LO};stroke-width:${v ? 3.5 : 2};stroke-linejoin:round;stroke-linecap:round"/>`;
  const dot = (x, y, v) => `<circle cx="${x}" cy="${y}" r="4" style="fill:${v ? HI : LO}"/>`;
  // interrupteur d'entrée : x = bord droit, nom à gauche (ou au-dessus avec o.top)
  function sw(x, y, name, v, key, o = {}) {
    const g = `<g${o.fixed ? '' : ` data-sw="${key}"`} style="cursor:${o.fixed ? 'default' : 'pointer'}"><rect x="${x - 32}" y="${y - 14}" width="32" height="28" rx="7" style="fill:${v ? HI : 'var(--sheet)'};stroke:${v ? HI : 'var(--rule-strong)'};stroke-width:2${o.fixed ? ';stroke-dasharray:4 3' : ''}"/>${T(x - 16, y + 5, v ? '1' : '0', { a: 'middle', b: 1, c: v ? '#fff' : 'var(--ink)', s: 16, m: 1 })}</g>`;
    if (!name) return g;
    return g + (o.top ? T(x - 16, y - 21, name, { a: 'middle', b: 1, s: 14 }) : o.bot ? T(x - 16, y + 32, name, { a: 'middle', b: 1, s: 14 }) : T(x - 40, y + 5, name, { a: 'end', b: 1, s: 15 }));
  }
  const led = (x, y, name, v, o = {}) => `<circle cx="${x + 13}" cy="${y}" r="13" style="fill:${v === '?' ? 'var(--sheet)' : v ? HI : 'var(--sheet)'};stroke:${v && v !== '?' ? HI : 'var(--rule-strong)'};stroke-width:2"/>${T(x + 13, y + 5, v === '?' ? '?' : v ? '1' : '0', { a: 'middle', b: 1, c: v && v !== '?' ? '#fff' : 'var(--ink)', s: 15, m: 1 })}${name ? (o.below ? T(x + 13, y + 33, name, { a: 'middle', b: 1, s: 14 }) : T(x + 32, y + 5, name, { b: 1, s: 15 })) : ''}`;

  const GT = { AND: ['and', 0], NAND: ['and', 1], OR: ['or', 0], NOR: ['or', 1], XOR: ['xor', 0], XNOR: ['xor', 1], NOT: ['buf', 1], BUF: ['buf', 0] };
  const NAMES = { NOT: 'NON', AND: 'ET', OR: 'OU', NAND: 'NON-ET', NOR: 'NON-OU', XOR: 'OU exclusif', XNOR: 'Coïncidence' };
  function gev(t, v) {
    const [k, n] = GT[t];
    const r = k === 'and' ? v.every(x => x) : k === 'or' ? v.some(x => x) : k === 'xor' ? v.filter(x => x).length % 2 === 1 : !!v[0];
    return (n ? !r : r) ? 1 : 0;
  }
  // porte : bord gauche x, centre vertical cy, n entrées, hauteur h ; symbole américain ou européen (rectangle)
  function gate(t, x, cy, n, h, euro) {
    const [k, neg] = GT[t], w = k === 'buf' ? h * 0.95 : h * 1.15, y0 = cy - h / 2, y1 = cy + h / 2;
    const st = 'style="fill:var(--sheet);stroke:var(--ink);stroke-width:2.2;stroke-linejoin:round"';
    let s, ox = x + w, inX = x;
    if (euro) {
      s = `<rect x="${x}" y="${y0}" width="${w}" height="${h}" rx="3" ${st}/>` + T(x + w / 2, cy + h * 0.1, k === 'and' ? '&' : k === 'or' ? '≥1' : k === 'xor' ? '=1' : '1', { a: 'middle', b: 1, s: Math.max(12, Math.round(h * 0.3)), c: 'var(--ink)' });
    } else if (k === 'and') {
      s = `<path d="M${x} ${y0} H${x + w * 0.45} A${w * 0.55} ${h / 2} 0 0 1 ${x + w * 0.45} ${y1} H${x} Z" ${st}/>`;
    } else if (k === 'or' || k === 'xor') {
      const bx = k === 'xor' ? x + 8 : x;
      s = `<path d="M${bx} ${y0} Q${bx + w * 0.28} ${cy} ${bx} ${y1} Q${bx + w * 0.62} ${y1} ${x + w} ${cy} Q${bx + w * 0.62} ${y0} ${bx} ${y0} Z" ${st}/>`;
      if (k === 'xor') s += `<path d="M${x - 1} ${y0} Q${x - 1 + w * 0.28} ${cy} ${x - 1} ${y1}" style="fill:none;stroke:var(--ink);stroke-width:2.2"/>`;
      inX = x + w * 0.1;
    } else {
      s = `<path d="M${x} ${y0 + h * 0.08} L${x + w * 0.85} ${cy} L${x} ${y1 - h * 0.08} Z" ${st}/>`; ox = x + w * 0.85;
    }
    if (neg) { s += `<circle cx="${ox + 5}" cy="${cy}" r="5" style="fill:var(--sheet);stroke:var(--ink);stroke-width:2"/>`; ox += 10; }
    const ys = n === 1 ? [cy] : n === 2 ? [cy - h * 0.25, cy + h * 0.25] : [cy - h * 0.32, cy, cy + h * 0.32];
    return { svg: s, ins: ys.map(y => [inX, y]), out: [ox, cy] };
  }
  /* Circuit décrit par une liste : entrées (interrupteurs), portes dans l'ordre de calcul, sorties (voyants).
     spec = { ins: { a: [xDroit, y, 'nom', fixe?] }, gates: [{ id, t, x, y, h, src: [...], mid: [...], lab, lp }], outs: [{ src, x, name }] } */
  function circuit(spec, inV, euro) {
    const val = Object.assign({}, inV), pos = {}, gs = {};
    for (const k in spec.ins) { pos[k] = [spec.ins[k][0], spec.ins[k][1]]; if (spec.ins[k][3] != null) val[k] = spec.ins[k][3]; }
    for (const G of spec.gates) { const g = gate(G.t, G.x, G.y, G.src.length, G.h || 56, euro); gs[G.id] = g; val[G.id] = gev(G.t, G.src.map(s => val[s])); pos[G.id] = g.out; }
    let wires = '', dots = '', fan = {};
    spec.gates.forEach(G => G.src.forEach(s => { fan[s] = (fan[s] || 0) + 1; }));
    (spec.outs || []).forEach(O => { fan[O.src] = (fan[O.src] || 0) + 1; });
    for (const G of spec.gates) G.src.forEach((s, i) => {
      const [sx, sy] = pos[s], [tx, ty] = gs[G.id].ins[i], mx = G.mid && G.mid[i] != null ? G.mid[i] : Math.round((sx + tx) / 2);
      wires += W(Math.abs(sy - ty) < 0.5 ? [[sx, sy], [tx, ty]] : [[sx, sy], [mx, sy], [mx, ty], [tx, ty]], val[s]);
      if (fan[s] > 1 && Math.abs(sy - ty) >= 0.5) dots += dot(mx, sy, val[s]);
    });
    for (const O of spec.outs || []) { const [sx, sy] = pos[O.src]; wires += W([[sx, sy], [O.x, sy]], val[O.src]); }
    let s = wires + dots;
    for (const G of spec.gates) {
      s += gs[G.id].svg;
      if (G.lab) { const [ox, oy] = gs[G.id].out; s += T(ox + (G.lp ? G.lp[0] : 6), oy + (G.lp ? G.lp[1] : -9), G.lab, { s: 13, c: val[G.id] ? HI : 'var(--muted)', b: 1 }); }
    }
    for (const k in spec.ins) { const [x, y, nm, fx] = spec.ins[k]; s += sw(x, y, nm, val[k], k, { fixed: fx != null }); }
    for (const O of spec.outs || []) s += led(O.x, pos[O.src][1], O.name, val[O.src]);
    return { svg: s, val };
  }
  const table = (heads, rows, curIdx, o = {}) => `<table class="an-table"><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr data-row="${i}" class="${i === curIdx ? 'cur' : ''}"${o.style ? ` style="${o.style(i)}"` : ''}>${r.map((c, j) => `<td class="${(o.cls && o.cls(i, j, c)) || ''}">${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const bitsOf = (r, m) => Array.from({ length: m }, (_, i) => (r >> (m - 1 - i)) & 1);
  const rowOf = bits => bits.reduce((a, b) => a * 2 + b, 0);

  /* ---------- chronogrammes (aussi pour les énoncés d'exercices) ---------- */
  function waves(rows, N, o = {}) {
    const L = 70, R = 548, dx = (R - L) / N, RH = 48, top = 30, H = top + rows.length * RH + 4;
    const X = i => L + i * dx;
    let s = '';
    if (o.hi != null && o.hi >= 0) s += `<rect x="${X(o.hi)}" y="${top - 6}" width="${dx}" height="${rows.length * RH}" style="fill:var(--pen-soft)"/>`;
    for (let i = 0; i <= N; i++) {
      s += `<line x1="${X(i)}" y1="${top - 6}" x2="${X(i)}" y2="${top + rows.length * RH - 6}" style="stroke:var(--rule);stroke-width:1;stroke-dasharray:2 4"/>`;
      if (N <= 8 || i % 2 === 0) s += T(X(i), top - 12, 't' + i, { a: 'middle', s: 11, c: 'var(--muted)' });
    }
    rows.forEach((r, k) => {
      const y1 = top + k * RH + 4, y0 = y1 + 28;
      s += T(L - 14, y0 - 8, r.name, { a: 'end', b: 1, s: 15, c: r.lc || 'var(--ink)' });
      (r.bad || []).forEach(i => { s += `<rect x="${X(i)}" y="${y1 - 4}" width="${dx}" height="36" style="fill:${BAD};fill-opacity:.15"/>`; });
      const line = (bits, c, w, dash) => { const pts = []; bits.forEach((b, i) => { const y = b ? y1 : y0; pts.push([X(i), y], [X(i + 1), y]); }); return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linejoin:round${dash ? ';stroke-dasharray:6 4' : ''}"/>`; };
      if (!r.bits && !r.bits2) s += `<line x1="${L}" y1="${(y0 + y1) / 2}" x2="${R}" y2="${(y0 + y1) / 2}" style="stroke:var(--rule-strong);stroke-width:1.2;stroke-dasharray:3 5"/>` + T(R - 4, (y0 + y1) / 2 - 6, 'à tracer', { a: 'end', s: 11, c: 'var(--muted)' });
      if (r.bits2) s += line(r.bits2, r.c2 || HI, 6, false).replace('stroke-width:6', 'stroke-width:7;stroke-opacity:.35');
      if (r.bits) s += line(r.bits, r.c || 'var(--ink)', r.w || 2.5, r.dash);
      if (r.edit != null) for (let i = 0; i < N; i++) s += `<rect data-cell="${r.edit}:${i}" x="${X(i)}" y="${y1 - 4}" width="${dx}" height="36" style="fill:transparent;cursor:pointer"/>`;
    });
    return { svg: s, H };
  }
  const waveSVG = (rows, N, o) => { const w = waves(rows, N, o); return `<svg class="fig" style="max-width:640px" viewBox="0 0 560 ${w.H}" role="img" aria-label="Chronogrammes">${w.svg}</svg>`; };

  /* ---------- Karnaugh : implicants premiers et couverture minimale ---------- */
  function minimize(n, ones, xs = []) {
    const N = 1 << n, st = i => (ones.includes(i) ? 1 : xs.includes(i) ? 2 : 0);
    if (!ones.length) return { cubes: [], primes: [] };
    const valid = new Map(), all = [];
    for (let mask = 0; mask < N; mask++) for (let bits = 0; bits < N; bits++) {
      if (bits & ~mask) continue;
      const cov = []; for (let i = 0; i < N; i++) if ((i & mask) === bits) cov.push(i);
      if (cov.every(st)) { const c = { mask, bits, cov, lits: pc(mask) }; valid.set(mask + ':' + bits, c); all.push(c); }
    }
    const primes = all.filter(c => {
      for (let b = 0; b < n; b++) { const m = 1 << b; if ((c.mask & m) && valid.has((c.mask & ~m) + ':' + (c.bits & ~m))) return false; }
      return c.cov.some(i => st(i) === 1);
    });
    let best = null;
    for (let k = 1; k <= primes.length && !best; k++) {
      (function rec(start, ch) {
        if (ch.length === k) {
          const cov = new Set(); ch.forEach(c => c.cov.forEach(i => cov.add(i)));
          if (ones.every(i => cov.has(i))) { const L = ch.reduce((s, c) => s + c.lits, 0); if (!best || L < best.L) best = { L, cubes: ch.slice() }; }
          return;
        }
        for (let j = start; j <= primes.length - (k - ch.length); j++) { ch.push(primes[j]); rec(j + 1, ch); ch.pop(); }
      })(0, []);
    }
    const cubes = best.cubes.slice().sort((a, b) => a.lits - b.lits || a.cov[0] - b.cov[0]);
    return { cubes, primes };
  }
  const VARS = ['a', 'b', 'c', 'd'];
  function termTex(c, n, names = VARS) {
    let s = '';
    for (let v = 0; v < n; v++) { const m = 1 << (n - 1 - v); if (c.mask & m) s += (c.bits & m) ? names[v] : `\\bar{${names[v]}}`; }
    return s || '1';
  }
  const exprTex = (cubes, n, names) => (cubes.length ? cubes.map(c => termTex(c, n, names)).join(' + ') : '0');
  const covers = (cubes, i) => cubes.some(c => (i & c.mask) === c.bits);

  /* =====================================================================
     1. gate : une porte, ses entrées, sa table de vérité
     ===================================================================== */
  SiteAnim.REG.gate = (el, o) => {
    const types = o.types || ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
    let t = o.g || 'AND', n = o.n || 2, euro = !!o.euro; const v = [0, 0, 0];
    const q = base(el, `${types.length > 1 ? btns('g', types.map(x => [x, NAMES[x]]), t) : ''}
      <div class="an-row"><button type="button" class="btn" data-x="euro">Symbole européen</button><button type="button" class="btn" data-x="n3">3 entrées</button><span class="fine">Clique sur les entrées (ou sur une ligne de la table).</span></div>
      <svg viewBox="0 0 470 200" role="img" aria-label="Porte logique interactive"></svg><div class="an-flex"><div class="an-tt"></div><p class="an-out"></p></div>`);
    onBtns(el, 'g', x => { t = x; draw(); });
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]'); if (s) { v[+s.dataset.sw] ^= 1; draw(); return; }
      const r = e.target.closest('[data-row]'); if (r) { const m = t === 'NOT' ? 1 : n; bitsOf(+r.dataset.row, m).forEach((b, i) => { v[i] = b; }); draw(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'euro') euro = !euro; else n = n === 3 ? 2 : 3;
      draw();
    });
    function draw() {
      const m = t === 'NOT' ? 1 : n, names = ['A', 'B', 'C'].slice(0, m), cy = 100, h = m === 3 ? 100 : 84;
      q('[data-x="euro"]').classList.toggle('btn-primary', euro);
      const b3 = q('[data-x="n3"]'); b3.classList.toggle('btn-primary', n === 3); b3.disabled = t === 'NOT';
      const g = gate(t, 210, cy, m, h, euro), S = gev(t, v.slice(0, m));
      const sy = m === 1 ? [cy] : m === 2 ? [cy - 48, cy + 48] : [cy - 66, cy, cy + 66];
      let s = '';
      names.forEach((nm, i) => { s += W([[96, sy[i]], [150 + i * 8, sy[i]], [150 + i * 8, g.ins[i][1]], [g.ins[i][0], g.ins[i][1]]], v[i]); });
      s += W([g.out, [380, cy]], S) + g.svg + led(380, cy, 'S', S);
      names.forEach((nm, i) => { s += sw(96, sy[i], nm, v[i], i); });
      s += T((210 + g.out[0]) / 2, cy + h / 2 + 22, NAMES[t] + (euro ? '  (symbole européen)' : ''), { a: 'middle', s: 13, c: 'var(--muted)' });
      q('svg').innerHTML = s;
      const rows = []; for (let r = 0; r < 1 << m; r++) { const bb = bitsOf(r, m); rows.push(bb.concat(gev(t, bb))); }
      q('.an-tt').innerHTML = table(names.concat('S'), rows, rowOf(v.slice(0, m)), { cls: (i, j, c) => (j === m && c ? 'one' : '') });
      const op = { and: '\\cdot ', or: ' + ', xor: ' \\oplus ' }[GT[t][0]], core = names.join(op || '');
      const f = t === 'NOT' ? '\\bar{A}' : GT[t][1] ? `\\overline{${core}}` : core;
      const say = {
        NOT: 'La sortie est l\'inverse de l\'entrée.',
        AND: 'S = 1 seulement si <b>toutes</b> les entrées valent 1.',
        OR: 'S = 1 dès qu\'<b>au moins une</b> entrée vaut 1. S = 0 seulement si tout vaut 0.',
        NAND: 'Le contraire du ET : S = 0 seulement si <b>toutes</b> les entrées valent 1. La bulle en sortie veut dire « inversé ».',
        NOR: 'Le contraire du OU : S = 1 seulement si <b>toutes</b> les entrées valent 0.',
        XOR: 'S = 1 quand il y a un nombre <b>impair</b> de 1. À deux entrées : quand A et B sont différents.',
        XNOR: 'S = 1 quand il y a un nombre <b>pair</b> de 1. À deux entrées : quand A = B (d\'où le nom « coïncidence »).'
      }[t];
      q('.an-out').innerHTML = `${tex('S = ' + f)}<br>${say}<br>Ici : ${names.map((nm, i) => `${nm} = ${v[i]}`).join(', ')}, donc <b style="color:${S ? HI : 'var(--ink)'}">S = ${S}</b>.`;
    }
    run(draw);
  };

  /* =====================================================================
     2. chrono : chronogrammes d'une porte (TD A2 Ex 1 à 6)
     ===================================================================== */
  SiteAnim.REG.chrono = (el, o) => {
    const types = o.types || ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
    const N = o.N || 12, P = s => s.split('').map(Number).concat(Array(N).fill(0)).slice(0, N);
    let t = o.g || 'AND', n = o.n || 2, guess = !!o.guess, cur = -1, timer = null, checked = false, reveal = false;
    const sig = [P(o.a || '001101100110'), P(o.b || '010011001110'), P(o.c || '000111100011')];
    let user = Array(N).fill(0);
    const q = base(el, `${btns('g', types.map(x => [x, NAMES[x]]), t)}
      <div class="an-row">${btns('mode', [['voir', 'Regarder'], ['devine', 'Deviner la sortie']], guess ? 'devine' : 'voir').replace(/^<div class="an-row">|<\/div>$/g, '')}<button type="button" class="btn" data-x="n3">3 entrées</button><button type="button" class="btn" data-x="play">Lecture pas à pas</button></div>
      <div class="an-row an-guess"><button type="button" class="btn btn-primary" data-x="check">Vérifier ma sortie</button><button type="button" class="btn" data-x="show">Voir la réponse</button><button type="button" class="btn btn-ghost" data-x="clear">Effacer</button></div>
      <svg viewBox="0 0 560 200" role="img" aria-label="Chronogrammes d'une porte logique"></svg><p class="an-out"></p>`);
    onBtns(el, 'g', x => { t = x; checked = reveal = false; draw(); });
    onBtns(el, 'mode', x => { guess = x === 'devine'; checked = reveal = false; draw(); });
    const stop = () => { if (timer) clearInterval(timer); timer = null; cur = -1; };
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-cell]');
      if (c) { const [r, i] = c.dataset.cell.split(':').map(Number); if (r < 3) { sig[r][i] ^= 1; } else { user[i] ^= 1; } checked = false; draw(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return;
      const a = x.dataset.x;
      if (a === 'n3') { n = n === 3 ? 2 : 3; checked = reveal = false; }
      else if (a === 'play') {
        if (timer) stop();
        else { cur = 0; timer = setInterval(() => { if (!el.isConnected) return stop(); cur++; if (cur >= N) stop(); draw(); }, 900); }
      } else if (a === 'check') checked = true;
      else if (a === 'show') { reveal = true; checked = true; }
      else if (a === 'clear') { user = Array(N).fill(0); checked = reveal = false; }
      draw();
    });
    function draw() {
      const m = t === 'NOT' ? 1 : n, names = ['A', 'B', 'C'].slice(0, m), ins = sig.slice(0, m);
      const out = Array.from({ length: N }, (_, i) => gev(t, ins.map(x => x[i])));
      const b3 = q('[data-x="n3"]'); b3.classList.toggle('btn-primary', n === 3); b3.disabled = t === 'NOT';
      q('[data-x="play"]').textContent = timer ? 'Arrêter' : 'Lecture pas à pas';
      q('.an-guess').style.display = guess ? '' : 'none';
      const rows = ins.map((b, k) => ({ name: names[k], bits: b, edit: k }));
      const bad = checked ? out.map((b, i) => (b !== user[i] ? i : -1)).filter(i => i >= 0) : [];
      if (guess) rows.push({ name: 'S', lc: ORA, bits: user, c: ORA, w: 3, edit: 3, bits2: reveal ? out : null, bad });
      else rows.push({ name: 'S', lc: HI, bits: out, c: HI, w: 3.5 });
      const w = waves(rows, N, { hi: cur });
      const svg = q('svg'); svg.setAttribute('viewBox', `0 0 560 ${w.H}`); svg.innerHTML = w.svg;
      let msg = `<b>${NAMES[t]}</b> : ${{ NOT: 'S est l\'inverse de A.', AND: 'S est en haut seulement quand toutes les entrées sont en haut.', OR: 'S est en haut dès qu\'une entrée est en haut.', NAND: 'S est en bas seulement quand toutes les entrées sont en haut.', NOR: 'S est en haut seulement quand toutes les entrées sont en bas.', XOR: 'S est en haut quand un nombre impair d\'entrées est en haut.', XNOR: 'S est en haut quand un nombre pair d\'entrées est en haut.' }[t]} Méthode du TD : on découpe le temps à chaque front d'une entrée, et on lit la table de vérité intervalle par intervalle.`;
      if (cur >= 0) msg = `Intervalle t${cur} → t${cur + 1} : ${names.map((nm, k) => `${nm} = ${ins[k][cur]}`).join(', ')}, donc <b style="color:${out[cur] ? HI : 'var(--ink)'}">S = ${out[cur]}</b>.<br>` + msg;
      if (guess) msg = (checked ? (bad.length ? `<b class="an-bad">${bad.length} intervalle${bad.length > 1 ? 's' : ''} faux</b> (en rouge).${reveal ? ' La bonne sortie est en vert clair.' : ' Corrige en cliquant, ou regarde la réponse.'}` : '<b class="an-ok">Chronogramme juste.</b> Change la porte ou les entrées pour t\'entraîner encore.') : 'Clique sur les intervalles de la ligne S pour dessiner la sortie (orange), puis vérifie.') + '<br>' + msg;
      else msg = 'Clique sur un intervalle de A ou B pour changer son niveau : S se redessine.<br>' + msg;
      q('.an-out').innerHTML = msg;
    }
    run(draw);
  };

  /* =====================================================================
     3. univ : tout NAND / tout NOR (TD A2 Ex 7 et 8)
     ===================================================================== */
  function univSpec(fam, f) {
    const G = (id, x, y, src, o = {}) => Object.assign({ id, t: fam, x, y, src, h: 54 }, o);
    const outs = id => [{ src: id, x: 430, name: 'S' }];
    if (f === 'NOT') return { ins: { a: [80, 110, 'a'] }, gates: [G('g1', 200, 110, ['a', 'a'], { mid: [150, 150] })], outs: outs('g1') };
    if (f === 'NOT2') return { ins: { a: [80, 96, 'a'], k: [80, 150, fam === 'NAND' ? '1' : '0', fam === 'NAND' ? 1 : 0] }, gates: [G('g1', 200, 110, ['a', 'k'], { mid: [150, 150] })], outs: outs('g1') };
    const direct = (fam === 'NAND' && f === 'AND') || (fam === 'NOR' && f === 'OR');
    if (direct) return { ins: { a: [80, 80, 'a'], b: [80, 140, 'b'] }, gates: [G('g1', 170, 110, ['a', 'b'], { mid: [130, 130], lab: fam === 'NAND' ? '/ab' : '/(a+b)' }), G('g2', 310, 110, ['g1', 'g1'], { mid: [270, 270] })], outs: outs('g2') };
    return { ins: { a: [80, 60, 'a'], b: [80, 165, 'b'] }, gates: [G('g1', 170, 60, ['a', 'a'], { mid: [130, 130], lab: '/a' }), G('g2', 170, 165, ['b', 'b'], { mid: [130, 130], lab: '/b' }), G('g3', 310, 112, ['g1', 'g2'], { mid: [270, 280] })], outs: outs('g3') };
  }
  SiteAnim.REG.univ = (el, o) => {
    let fam = o.fam || 'NAND', f = o.f || 'AND'; const v = { a: 0, b: 0 };
    const q = base(el, `${btns('fam', [['NAND', 'Que des NAND'], ['NOR', 'Que des NOR']], fam)}${btns('f', [['NOT', 'Faire un NON'], ['NOT2', 'NON, 2e façon'], ['AND', 'Faire un ET'], ['OR', 'Faire un OU']], f)}
      <svg viewBox="0 0 480 220" role="img" aria-label="Fonction réalisée avec une seule sorte de porte"></svg><div class="an-flex"><div class="an-tt"></div><p class="an-out"></p></div>`);
    onBtns(el, 'fam', x => { fam = x; draw(); });
    onBtns(el, 'f', x => { f = x; draw(); });
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]'); if (s) { v[s.dataset.sw] ^= 1; draw(); return; }
      const r = e.target.closest('[data-row]'); if (r) { const m = f.startsWith('NOT') ? 1 : 2; const bb = bitsOf(+r.dataset.row, m); v.a = bb[0]; if (m === 2) v.b = bb[1]; draw(); }
    });
    function draw() {
      const spec = univSpec(fam, f), C = circuit(spec, v), outId = spec.outs[0].src;
      q('svg').innerHTML = C.svg;
      const m = f.startsWith('NOT') ? 1 : 2, want = (a, b) => (f.startsWith('NOT') ? 1 - a : f === 'AND' ? a & b : a | b);
      const rows = []; for (let r = 0; r < 1 << m; r++) { const bb = bitsOf(r, m), vv = { a: bb[0], b: m === 2 ? bb[1] : 0 }; const got = circuit(spec, vv).val[outId]; rows.push(bb.concat(got, want(vv.a, vv.b))); }
      const real = f.startsWith('NOT') ? 'vrai NON' : f === 'AND' ? 'vrai ET' : 'vrai OU';
      q('.an-tt').innerHTML = table((m === 1 ? ['a'] : ['a', 'b']).concat('circuit', real), rows, m === 1 ? v.a : v.a * 2 + v.b, { cls: (i, j, c) => (j >= m && c ? 'one' : '') });
      const k = fam === 'NAND';
      const F = {
        NOT: [k ? '\\overline{a\\cdot a} = \\bar{a}' : '\\overline{a + a} = \\bar{a}', `On relie les deux entrées ensemble : ${k ? 'a · a = a' : 'a + a = a'}, et la bulle inverse. <b>1 porte</b>.`],
        NOT2: [k ? '\\overline{a\\cdot 1} = \\bar{a}' : '\\overline{a + 0} = \\bar{a}', `On force l'autre entrée à ${k ? '1 (élément neutre du ET)' : '0 (élément neutre du OU)'}. C'est la 2e façon demandée au TD. <b>1 porte</b>.`],
        AND: k ? ['\\overline{\\overline{a\\cdot b}} = a\\cdot b', 'Un NAND donne le contraire du ET ; un 2e NAND monté en inverseur le remet à l\'endroit. <b>2 portes</b>.']
          : ['\\overline{\\bar{a} + \\bar{b}} = \\bar{\\bar{a}}\\cdot\\bar{\\bar{b}} = a\\cdot b', 'On inverse a et b (deux NOR en inverseurs), puis un NOR : De Morgan transforme le OU en ET. <b>3 portes</b>.'],
        OR: k ? ['\\overline{\\bar{a}\\cdot\\bar{b}} = \\bar{\\bar{a}} + \\bar{\\bar{b}} = a + b', 'On inverse a et b (deux NAND en inverseurs), puis un NAND : De Morgan transforme le ET en OU. <b>3 portes</b>.']
          : ['\\overline{\\overline{a + b}} = a + b', 'Un NOR donne le contraire du OU ; un 2e NOR monté en inverseur le remet à l\'endroit. <b>2 portes</b>.']
      }[f];
      q('.an-out').innerHTML = `${tex('S = ' + F[0])}<br>${F[1]}<br>La colonne « circuit » est identique à celle du ${real} : c'est pour ça qu'on dit que le ${fam} est une porte <b>universelle</b>.`;
    }
    run(draw);
  };

  /* =====================================================================
     4. morgan : De Morgan en circuit (TD A2 Ex 4.4 et 5.4)
     ===================================================================== */
  SiteAnim.REG.morgan = (el, o) => {
    let mode = o.mode || 'nand'; const v = { a: 0, b: 0 };
    const q = base(el, `${btns('mode', [['nand', 'NON-ET = OU négatif'], ['nor', 'NON-OU = ET négatif']], mode)}
      <svg viewBox="0 0 480 250" role="img" aria-label="Deux circuits équivalents par De Morgan"></svg><div class="an-flex"><div class="an-tt"></div><p class="an-out"></p></div>`);
    onBtns(el, 'mode', x => { mode = x; draw(); });
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]'); if (s) { v[s.dataset.sw[0]] ^= 1; draw(); return; }
      const r = e.target.closest('[data-row]'); if (r) { const bb = bitsOf(+r.dataset.row, 2); v.a = bb[0]; v.b = bb[1]; draw(); }
    });
    function draw() {
      const k = mode === 'nand';
      // deux copies des interrupteurs a et b (liées) : un circuit en haut, son équivalent en bas
      const spec = {
        ins: { a: [90, 30, 'a'], b: [90, 84, 'b'], a2: [90, 150, 'a'], b2: [90, 214, 'b'] },
        gates: [
          { id: 'g1', t: k ? 'NAND' : 'NOR', x: 250, y: 57, h: 52, src: ['a', 'b'], mid: [200, 200] },
          { id: 'na', t: 'NOT', x: 150, y: 150, h: 30, src: ['a2'], lab: '/a', lp: [4, -8] },
          { id: 'nb', t: 'NOT', x: 150, y: 214, h: 30, src: ['b2'], lab: '/b', lp: [4, 22] },
          { id: 'g2', t: k ? 'OR' : 'AND', x: 270, y: 182, h: 52, src: ['na', 'nb'], mid: [230, 230] }
        ],
        outs: [{ src: 'g1', x: 410, name: 'S₁' }, { src: 'g2', x: 410, name: 'S₂' }]
      };
      const C = circuit(spec, { a: v.a, b: v.b, a2: v.a, b2: v.b }); let s = C.svg;
      s += `<line x1="20" y1="117" x2="460" y2="117" style="stroke:var(--rule);stroke-dasharray:4 5"/>` + T(450, 108, k ? 'NON-ET' : 'NON-OU', { a: 'end', s: 12, c: 'var(--muted)' }) + T(450, 136, k ? 'OU à entrées inversées' : 'ET à entrées inversées', { a: 'end', s: 12, c: 'var(--muted)' });
      q('svg').innerHTML = s;
      const rows = []; for (let r = 0; r < 4; r++) { const [a, b] = bitsOf(r, 2), C2 = circuit(spec, { a, b, a2: a, b2: b }).val; rows.push([a, b, C2.g1, C2.g2]); }
      q('.an-tt').innerHTML = table(['a', 'b', 'S₁', 'S₂'], rows, v.a * 2 + v.b, { cls: (i, j, c) => (j >= 2 && c ? 'one' : '') });
      q('.an-out').innerHTML = (k ? `${tex('\\overline{a\\cdot b} = \\bar{a} + \\bar{b}')}<br>Un NON-ET, c'est un OU dont on a inversé les entrées : on « casse la barre » et le · devient +. Les deux sorties sont toujours égales.`
        : `${tex('\\overline{a + b} = \\bar{a}\\cdot\\bar{b}')}<br>Un NON-OU, c'est un ET dont on a inversé les entrées : on casse la barre et le + devient ·. Les deux sorties sont toujours égales.`) + ' En TD (Ex 4.4 et 5.4), on dessine ce 2e symbole avec des bulles sur les entrées.';
    }
    run(draw);
  };

  /* =====================================================================
     5. mux : MUX 2/4/8 vers 1, DEMUX 1 vers 4/8, synthèse avec E_i ∈ {0, 1, z, z̄}
     ===================================================================== */
  SiteAnim.REG.mux = (el, o) => {
    let mode = o.mode || 'mux', n = o.n || 4;
    const d = Array(8).fill(0); [1, 0, 1, 1, 0, 0, 1, 0].forEach((b, i) => { d[i] = b; });
    const ad = [0, 0, 0]; let E = 1;
    const cyc = ['0', '1', 'z', '/z'], ef = (o.ef || ['0', '0', '0', '0']).slice(); const xyz = { x: 0, y: 0, z: 0 };
    const target = o.target || [1, 2, 6, 7];
    const q = base(el, `${btns('mode', [['mux', 'Multiplexeur'], ['demux', 'Démultiplexeur'], ['fct', 'Réaliser une fonction']], mode)}<div class="an-row an-n">${btns('n', [[2, '2 entrées'], [4, '4 entrées'], [8, '8 entrées']], n).replace(/^<div class="an-row">|<\/div>$/g, '')}</div>
      <svg viewBox="0 0 470 300" role="img" aria-label="Multiplexeur interactif"></svg><div class="an-flex"><div class="an-tt"></div><div class="an-out"></div></div>`);
    onBtns(el, 'mode', x => { mode = x; draw(); });
    onBtns(el, 'n', x => { n = +x; draw(); });
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]');
      if (s) { const k = s.dataset.sw; if (k[0] === 'e') d[+k.slice(1)] ^= 1; else if (k[0] === 'a') ad[+k.slice(1)] ^= 1; else if (k === 'E') E ^= 1; else xyz[k] ^= 1; draw(); return; }
      const c = e.target.closest('[data-cyc]'); if (c) { const i = +c.dataset.cyc; ef[i] = cyc[(cyc.indexOf(ef[i]) + 1) % 4]; draw(); return; }
      const r = e.target.closest('[data-row]'); if (r && mode === 'fct') { const [x, y, z] = bitsOf(+r.dataset.row, 3); Object.assign(xyz, { x, y, z }); draw(); }
    });
    const ANAMES = { 1: ['A'], 2: ['B', 'A'], 3: ['C', 'B', 'A'] };
    function draw() {
      q('.an-n').style.display = mode === 'fct' ? 'none' : '';
      const N = mode === 'fct' ? 4 : mode === 'demux' && n === 2 ? 2 : n, k = Math.log2(N), names = ANAMES[k];
      const adr = mode === 'fct' ? [xyz.x, xyz.y] : ad.slice(0, k), sel = rowOf(adr);
      const sp = N === 8 ? 31 : 44, yA = 24, yB = yA + 26 + (N - 1) * sp + 26, mid = (yA + yB) / 2, ys = Array.from({ length: N }, (_, i) => yA + 26 + i * sp);
      const X0 = 220, X1 = 300, dm = mode === 'demux';
      let s = '';
      const edgeY = x => (dm ? yB - 20 * (X1 - x) / (X1 - X0) : yB - 20 * (x - X0) / (X1 - X0));
      // fils d'adresse (en bas)
      const abY = yB + 44, abX = names.map((_, j) => 276 + (j - (names.length - 1) / 2) * 80);
      names.forEach((nm, j) => { const xa = X0 + (X1 - X0) * (j + 1) / (names.length + 1); s += W([[abX[j] - 16, abY - 14], [abX[j] - 16, yB + 12 + 6 * j], [xa, yB + 12 + 6 * j], [xa, edgeY(xa)]], adr[j]); });
      // valeurs des entrées de données
      let dv;
      if (mode === 'fct') dv = ef.map(e => (e === '0' ? 0 : e === '1' ? 1 : e === 'z' ? xyz.z : 1 - xyz.z));
      else dv = d.slice(0, N);
      const outV = dm ? null : dv[sel];
      // corps
      s += dm ? `<polygon points="${X0},${yA + 20} ${X1},${yA} ${X1},${yB} ${X0},${yB - 20}" style="fill:var(--sheet);stroke:var(--ink);stroke-width:2.2"/>`
        : `<polygon points="${X0},${yA} ${X1},${yA + 20} ${X1},${yB - 20} ${X0},${yB}" style="fill:var(--sheet);stroke:var(--ink);stroke-width:2.2"/>`;
      // aiguillage interne
      ys.forEach((y, i) => {
        const on = i === sel, a = dm ? [X0 + 4, mid] : [X0 + 4, y], b = dm ? [X1 - 4, y] : [X1 - 4, mid];
        const v = dm ? (on ? E : 0) : dv[i];
        s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:${on ? (v ? HI : 'var(--ink-2)') : 'var(--rule)'};stroke-width:${on ? 3.5 : 1.2}${on ? '' : ';stroke-dasharray:3 4'}"/>`;
        s += T(dm ? X1 - 8 : X0 + 8, y + 4, (dm ? 'S' : 'E') + i, { a: dm ? 'end' : 'start', s: 11, c: on ? 'var(--ink)' : 'var(--muted)', b: on });
      });
      s += T((X0 + X1) / 2, yA - 6, dm ? `DEMUX 1→${N}` : `MUX ${N}→1`, { a: 'middle', b: 1, s: 13 });
      if (dm) {
        s += W([[150, mid], [X0, mid]], E) + sw(150, mid, 'E', E, 'E');
        ys.forEach((y, i) => { const v = i === sel ? E : 0; s += W([[X1, y], [350, y]], v) + led(350, y, 'S' + i, v); });
      } else {
        ys.forEach((y, i) => {
          s += W([[150, y], [X0, y]], dv[i]);
          if (mode === 'fct') { const e = ef[i]; s += `<g data-cyc="${i}" style="cursor:pointer"><rect x="104" y="${y - 15}" width="46" height="30" rx="8" style="fill:${dv[i] ? HI : 'var(--sheet)'};stroke:${ORA};stroke-width:2.2"/>${T(127, y + 5, e, { a: 'middle', b: 1, s: 16, c: dv[i] ? '#fff' : 'var(--ink)' })}</g>` + T(96, y + 5, 'E' + i + ' =', { a: 'end', b: 1, s: 14 }); }
          else s += sw(150, y, 'E' + i, dv[i], 'e' + i);
        });
        s += W([[X1, mid], [380, mid]], outV) + led(380, mid, mode === 'fct' ? 'F' : 'S', outV);
      }
      names.forEach((nm, j) => { s += sw(abX[j], abY, mode === 'fct' ? ['x', 'y'][j] + ' → ' + nm : nm, adr[j], mode === 'fct' ? ['x', 'y'][j] : 'a' + j, { bot: 1 }); });
      if (mode === 'fct') s += sw(436, abY, 'z', xyz.z, 'z', { bot: 1 });
      const svg = q('svg'); svg.setAttribute('viewBox', `0 0 470 ${abY + 44}`); svg.innerHTML = s;
      // texte et table
      const lit = (j, b) => (b ? names[j] : `\\bar{${names[j]}}`);
      const terms = Array.from({ length: N }, (_, i) => { const bb = bitsOf(i, k); const m = bb.map((b, j) => lit(j, b)).join(''); return dm ? m + 'E' : m + `E_${i}`; });
      const hl = (s_, on) => (on ? `\\textcolor{${HI}}{${s_}}` : s_);
      if (mode === 'fct') {
        const F = i => { const [x, y, z] = bitsOf(i, 3), e = ef[x * 2 + y]; return e === '0' ? 0 : e === '1' ? 1 : e === 'z' ? z : 1 - z; };
        const rows = []; let bad = 0;
        for (let i = 0; i < 8; i++) { const bb = bitsOf(i, 3), w = target.includes(i) ? 1 : 0; if (F(i) !== w) bad++; rows.push([i].concat(bb, F(i), w)); }
        const cur = rowOf([xyz.x, xyz.y, xyz.z]);
        q('.an-tt').innerHTML = table(['n°', 'x', 'y', 'z', 'F (MUX)', 'objectif'], rows, cur, { cls: (i, j, c) => (j === 4 ? (rows[i][4] !== rows[i][5] ? 'bad' : c ? 'one' : '') : j === 5 && c ? 'one' : ''), style: i => `border-left:4px solid ${PAL[i >> 1]}` });
        q('.an-out').innerHTML = `<p><b>Objectif</b> : F = 1 pour (${target.join(', ')}). x et y vont sur les adresses B et A, il reste z. Clique sur les cases orange pour choisir chaque ${tex('E_i')} parmi 0, 1, z, ${tex('\\bar{z}')}.</p>
          <p>Les lignes vont par deux (même x, même y, z = 0 puis z = 1), une couleur par entrée ${tex('E_0')} à ${tex('E_3')}. Si F vaut 0 puis 0 : ${tex('E_i = 0')} ; 1 puis 1 : ${tex('E_i = 1')} ; 0 puis 1 : ${tex('E_i = z')} ; 1 puis 0 : ${tex('E_i = \\bar{z}')}.</p>
          <p>${bad ? `<b class="an-bad">${bad} ligne${bad > 1 ? 's' : ''} ne correspond${bad > 1 ? 'ent' : ''} pas encore</b> (en rouge).` : '<b class="an-ok">Le MUX réalise exactement F.</b>'}</p>`;
      } else {
        const eq = dm ? terms.map((t_, i) => hl(`S_${i} = ${t_}`, i === sel)).join(',\\;') : 'S = ' + terms.map((t_, i) => hl(t_, i === sel)).join(' + ');
        q('.an-tt').innerHTML = '';
        q('.an-out').innerHTML = `<div class="an-eq">${tex(eq)}</div><p>Adresse ${names.join('')} = ${adr.join('')}<sub>2</sub> = ${sel} : ${dm ? `la donnée E = ${E} part vers <b>S${sel}</b>, les autres sorties restent à 0.` : `la sortie recopie <b>E${sel} = ${outV}</b>. Seul le terme en vert vaut 1 dans l'équation.`} ${N === 4 ? 'Pour ' + N + ' entrées il faut 2 bits d\'adresse' : N === 8 ? 'Pour 8 entrées il faut 3 bits d\'adresse (8 = 2³)' : 'Pour 2 entrées, 1 bit d\'adresse suffit'}. Change l'adresse en bas : l'aiguillage bouge.</p>`;
      }
    }
    run(draw);
  };

  /* =====================================================================
     6. adder : demi-additionneur, additionneur complet, additionneur 4 bits
     ===================================================================== */
  SiteAnim.REG.adder = (el, o) => {
    let mode = o.mode || 'complet', step = 3; const v = { A: 1, B: 1, R: 0 }, A4 = [1, 0, 1, 1], B4 = [0, 1, 1, 1];
    const q = base(el, `${btns('mode', [['demi', 'Demi-additionneur'], ['complet', 'Additionneur complet'], ['n4', 'Additionneur 4 bits']], mode)}
      <div class="an-row an-n4"><button type="button" class="btn btn-primary" data-x="next">Rang suivant</button><button type="button" class="btn" data-x="all">Tout calculer</button></div>
      <svg viewBox="0 0 600 250" role="img" aria-label="Additionneur interactif"></svg><div class="an-flex"><div class="an-tt"></div><p class="an-out"></p></div>`);
    onBtns(el, 'mode', x => { mode = x; step = mode === 'n4' ? -1 : 3; draw(); });
    el.addEventListener('click', e => {
      const s = e.target.closest('[data-sw]');
      if (s) { const k = s.dataset.sw; if (k[0] === 'x') A4[+k.slice(1)] ^= 1; else if (k[0] === 'y') B4[+k.slice(1)] ^= 1; else v[k] ^= 1; if (mode === 'n4') step = -1; draw(); return; }
      const r = e.target.closest('[data-row]'); if (r && mode !== 'n4') { const m = mode === 'demi' ? 2 : 3, bb = bitsOf(+r.dataset.row, m); v.A = bb[0]; v.B = bb[1]; if (m === 3) v.R = bb[2]; draw(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return;
      step = x.dataset.x === 'all' ? 3 : step >= 3 ? -1 : step + 1; draw();
    });
    function draw() {
      q('.an-n4').style.display = mode === 'n4' ? '' : 'none';
      const svg = q('svg'); let s = '';
      if (mode === 'demi') {
        const spec = { ins: { A: [90, 70, 'A'], B: [90, 165, 'B'] }, gates: [
          { id: 's', t: 'XOR', x: 230, y: 75, h: 54, src: ['A', 'B'], mid: [170, 150] },
          { id: 'r', t: 'AND', x: 230, y: 175, h: 54, src: ['A', 'B'], mid: [130, 110] }],
          outs: [{ src: 's', x: 420, name: 'S' }, { src: 'r', x: 420, name: 'R' }] };
        const C = circuit(spec, v); svg.setAttribute('viewBox', '0 0 520 230'); svg.innerHTML = C.svg;
        const rows = []; for (let i = 0; i < 4; i++) { const [a, b] = bitsOf(i, 2); rows.push([a, b, a ^ b, a & b]); }
        q('.an-tt').innerHTML = table(['A', 'B', 'S', 'R'], rows, v.A * 2 + v.B, { cls: (i, j, c) => (j >= 2 && c ? 'one' : '') });
        q('.an-out').innerHTML = `${tex('S = A\\oplus B,\\quad R = A\\cdot B')}<br>Additionner deux bits : ${v.A} + ${v.B} = ${v.A + v.B} = ${(v.A + v.B).toString(2).padStart(2, '0')}<sub>2</sub>. Le bit de droite est la somme <b>S = ${(v.A + v.B) & 1}</b>, celui de gauche la retenue <b>R = ${(v.A + v.B) >> 1}</b>. S vaut 1 quand A et B sont différents (OU exclusif), R seulement quand les deux valent 1 (ET).`;
        return;
      }
      if (mode === 'complet') {
        const spec = { ins: { A: [72, 40, 'A'], B: [72, 110, 'B'], R: [72, 215, 'Re'] }, gates: [
          { id: 'p', t: 'XOR', x: 170, y: 60, h: 50, src: ['A', 'B'], mid: [140, 150], lab: 'A⊕B', lp: [4, -8] },
          { id: 'g', t: 'AND', x: 170, y: 135, h: 50, src: ['A', 'B'], mid: [120, 130], lab: 'AB', lp: [4, -8] },
          { id: 's', t: 'XOR', x: 330, y: 80, h: 50, src: ['p', 'R'], mid: [280, 300] },
          { id: 't', t: 'AND', x: 330, y: 172, h: 50, src: ['p', 'R'], mid: [265, 310], lab: 'Re(A⊕B)', lp: [4, 26] },
          { id: 'rs', t: 'OR', x: 460, y: 156, h: 50, src: ['g', 't'], mid: [430, 440] }],
          outs: [{ src: 's', x: 540, name: 'S' }, { src: 'rs', x: 540, name: 'Rs' }] };
        const C = circuit(spec, v);
        s = `<rect x="158" y="22" width="86" height="150" rx="8" style="fill:none;stroke:var(--rule-strong);stroke-dasharray:5 4"/>${T(201, 186, 'demi-add. 1', { a: 'middle', s: 12, c: 'var(--muted)' })}<rect x="318" y="44" width="86" height="160" rx="8" style="fill:none;stroke:var(--rule-strong);stroke-dasharray:5 4"/>${T(361, 218, 'demi-add. 2', { a: 'middle', s: 12, c: 'var(--muted)' })}` + C.svg;
        svg.setAttribute('viewBox', '0 0 600 240'); svg.innerHTML = s;
        const rows = []; for (let i = 0; i < 8; i++) { const [a, b, r] = bitsOf(i, 3), t_ = a + b + r; rows.push([a, b, r, t_ & 1, t_ >> 1]); }
        q('.an-tt').innerHTML = table(['A', 'B', 'Re', 'S', 'Rs'], rows, v.A * 4 + v.B * 2 + v.R, { cls: (i, j, c) => (j >= 3 && c ? 'one' : '') });
        const t_ = v.A + v.B + v.R;
        q('.an-out').innerHTML = `${tex('S = A\\oplus B\\oplus R_e,\\quad R_s = AB + R_e(A\\oplus B)')}<br>${v.A} + ${v.B} + ${v.R} = ${t_} = ${t_.toString(2).padStart(2, '0')}<sub>2</sub> : <b>S = ${t_ & 1}</b>, <b>Rs = ${t_ >> 1}</b>. C'est deux demi-additionneurs (pointillés) et un OU pour réunir les deux retenues possibles. Le OU suffit : les deux retenues ne valent jamais 1 en même temps.`;
        return;
      }
      // 4 bits : 4 additionneurs complets en cascade, la retenue se propage de droite à gauche
      const xs = [450, 330, 210, 90], r = [0], S = [];
      for (let i = 0; i < 4; i++) { const t_ = A4[i] + B4[i] + r[i]; S.push(t_ & 1); r.push(t_ >> 1); }
      const known = i => i <= step;
      xs.forEach((x, i) => {
        const on = i === step;
        s += `<rect x="${x}" y="100" width="80" height="62" rx="8" style="fill:${on ? 'var(--pen-soft)' : 'var(--sheet)'};stroke:${on ? 'var(--pen)' : 'var(--ink)'};stroke-width:2.2"/>` + T(x + 40, 136, 'AC ' + i, { a: 'middle', b: 1, s: 14 });
        s += W([[x + 20, 54], [x + 20, 100]], A4[i]) + W([[x + 60, 54], [x + 60, 100]], B4[i]);
        s += sw(x + 36, 40, 'A' + i, A4[i], 'x' + i, { top: 1 }) + sw(x + 76, 40, 'B' + i, B4[i], 'y' + i, { top: 1 });
        s += W([[x + 40, 162], [x + 40, 196]], known(i) ? S[i] : 0) + led(x + 27, 210, 'S' + i, known(i) ? S[i] : '?', { below: 1 });
        // retenue entrante (à droite) et sortante (à gauche)
        if (i === 0) s += W([[x + 80, 131], [x + 110, 131]], 0) + T(x + 116, 136, '0', { s: 14, b: 1 });
        const rv = known(i) ? r[i + 1] : 0;
        s += W([[x, 131], [x - 40, 131]], rv) + T(x - 20, 124, known(i) ? 'r' + (i + 1) + '=' + r[i + 1] : 'r' + (i + 1), { a: 'middle', s: 12, c: rv ? HI : 'var(--muted)', b: 1 });
      });
      s += led(18, 131, '', step >= 3 ? r[4] : '?') + T(31, 168, 'Rs', { a: 'middle', b: 1, s: 14 });
      svg.setAttribute('viewBox', '0 0 600 250'); svg.innerHTML = s;
      const a = rowOf(A4.slice().reverse()), b = rowOf(B4.slice().reverse()), sum = a + b;
      q('.an-tt').innerHTML = '';
      let msg;
      if (step < 0) msg = 'Clique sur « Rang suivant » : on additionne de droite à gauche, comme à la main, et chaque additionneur complet (AC) envoie sa retenue au suivant.';
      else { const i = step; msg = `Rang ${i} : A${i} + B${i} + retenue ${r[i]} = ${A4[i] + B4[i] + r[i]} → S${i} = ${S[i]}, retenue r${i + 1} = ${r[i + 1]} vers ${i < 3 ? 'l\'AC ' + (i + 1) : 'la sortie Rs'}.`; }
      if (step >= 3) msg += `<br>Résultat : ${A4.slice().reverse().join('')} + ${B4.slice().reverse().join('')} = <b>${r[4]}${S.slice().reverse().join('')}</b><sub>2</sub>, soit ${a} + ${b} = ${sum} en décimal. C'est le circuit 7483 : 4 additionneurs complets en cascade.`;
      q('.an-out').innerHTML = msg;
    }
    run(draw);
  };

  /* =====================================================================
     7. kmap : Karnaugh cliquable avec regroupements minimaux
     ===================================================================== */
  SiteAnim.REG.kmap = (el, o) => {
    let n = o.n || 4, ones = (o.ones || [0, 2, 5, 7, 8, 10, 13, 15]).slice(), xs = (o.x || []).slice(), show = o.solve !== 0 && o.solve !== false;
    const lock = !!o.lock;
    const q = base(el, `${lock ? '' : `${btns('n', [[3, '3 variables'], [4, '4 variables']], n)}<div class="an-row"><button type="button" class="btn btn-primary" data-x="show">Cacher les regroupements</button><button type="button" class="btn" data-x="rand">Nouvel exemple</button><button type="button" class="btn btn-ghost" data-x="clear">Vider</button><span class="fine">Clique une case : 0 → 1 → X → 0.</span></div>`}
      <svg viewBox="0 0 380 300" role="img" aria-label="Tableau de Karnaugh interactif"></svg><div class="an-out"></div>`);
    onBtns(el, 'n', x => { n = +x; ones = []; xs = []; draw(); });
    el.addEventListener('click', e => {
      const c = e.target.closest('[data-k]');
      if (c && !lock) { const i = +c.dataset.k; if (ones.includes(i)) { ones = ones.filter(x => x !== i); xs.push(i); } else if (xs.includes(i)) xs = xs.filter(x => x !== i); else ones.push(i); draw(); return; }
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'show') show = !show;
      else if (x.dataset.x === 'clear') { ones = []; xs = []; }
      else { const N = 1 << n; ones = []; xs = []; for (let i = 0; i < N; i++) { const r = Math.random(); if (r < 0.42) ones.push(i); else if (n === 4 && r < 0.5) xs.push(i); } }
      draw();
    });
    function draw() {
      const R = n === 4 ? 4 : 2, Cn = 4, cs = 58, x0 = 96, y0 = 64, N = 1 << n;
      const idx = (r, c) => (n === 4 ? GRAY[r] * 4 + GRAY[c] : r * 4 + GRAY[c]);
      const rh = n === 4 ? ['00', '01', '11', '10'] : ['0', '1'], ch = ['00', '01', '11', '10'];
      const sb = q('[data-x="show"]'); if (sb) { sb.textContent = show ? 'Cacher les regroupements' : 'Montrer les regroupements'; sb.classList.toggle('btn-primary', !show); }
      let s = T(x0 - 10, y0 - 30, n === 4 ? 'ab \\ cd' : 'a \\ bc', { a: 'end', s: 13, c: 'var(--muted)', b: 1 });
      ch.forEach((h, c) => { s += T(x0 + c * cs + cs / 2, y0 - 10, h, { a: 'middle', b: 1, m: 1, s: 14 }); });
      rh.forEach((h, r) => { s += T(x0 - 12, y0 + r * cs + cs / 2 + 5, h, { a: 'end', b: 1, m: 1, s: 14 }); });
      for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) {
        const i = idx(r, c), v = ones.includes(i) ? '1' : xs.includes(i) ? 'X' : '0';
        s += `<rect data-k="${i}" x="${x0 + c * cs}" y="${y0 + r * cs}" width="${cs}" height="${cs}" style="fill:${v === '1' ? 'var(--ok-soft)' : 'var(--sheet)'};stroke:var(--rule-strong);stroke-width:1.2;cursor:${lock ? 'default' : 'pointer'}"/>`;
        s += T(x0 + c * cs + 5, y0 + r * cs + 13, String(i), { s: 10, c: 'var(--muted)' }) + T(x0 + c * cs + cs / 2, y0 + r * cs + cs / 2 + 7, v, { a: 'middle', b: v === '1', s: 20, m: 1, c: v === '0' ? 'var(--muted)' : v === 'X' ? ORA : 'var(--ink)' });
      }
      const sol = minimize(n, ones, xs);
      const runs = arr => { const out = []; arr.sort((a, b) => a - b).forEach(p => { const l = out[out.length - 1]; if (l && p === l[1] + 1) l[1] = p; else out.push([p, p]); }); return out; };
      if (show) sol.cubes.forEach((cb, gi) => {
        const rows = new Set(), cols = new Set();
        for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) if ((idx(r, c) & cb.mask) === cb.bits) { rows.add(r); cols.add(c); }
        const pad = 5 + (gi % 4) * 3, col = PAL[gi % PAL.length];
        runs([...rows]).forEach(([r0, r1]) => runs([...cols]).forEach(([c0, c1]) => {
          s += `<rect x="${x0 + c0 * cs + pad}" y="${y0 + r0 * cs + pad}" width="${(c1 - c0 + 1) * cs - 2 * pad}" height="${(r1 - r0 + 1) * cs - 2 * pad}" rx="14" pointer-events="none" style="fill:${col};fill-opacity:.12;stroke:${col};stroke-width:3"/>`;
        }));
      });
      const svg = q('svg'); svg.setAttribute('viewBox', `0 0 380 ${y0 + R * cs + 12}`); svg.innerHTML = s;
      const names = VARS;
      if (!ones.length) { q('.an-out').innerHTML = `Aucun 1 : ${tex('F = 0')}.`; return; }
      if (!show) { q('.an-out').innerHTML = 'Cherche toi-même les paquets (1, 2, 4 ou 8 cases, en pensant aux bords et aux coins), puis affiche les regroupements pour vérifier.'; return; }
      const expr = sol.cubes.map((cb, gi) => `\\textcolor{${PAL[gi % PAL.length]}}{${termTex(cb, n, names)}}`).join(' + ');
      const det = sol.cubes.map((cb, gi) => {
        const size = cb.cov.length, free = []; for (let v = 0; v < n; v++) if (!(cb.mask & (1 << (n - 1 - v)))) free.push(names[v]);
        const nm = { 1: 'case seule', 2: 'doublet (2 cases)', 4: 'quartet (4 cases)', 8: 'octet (8 cases)', 16: 'tout le tableau' }[size];
        return `<li><b style="color:${PAL[gi % PAL.length]}">${nm}</b> : ${free.length ? free.join(' et ') + (free.length > 1 ? ' changent' : ' change') + ', on ' + (free.length > 1 ? 'les' : 'la') + ' retire' : 'rien ne change'} → ${tex(termTex(cb, n, names))}</li>`;
      }).join('');
      const usedX = xs.filter(i => covers(sol.cubes, i));
      q('.an-out').innerHTML = `<div class="an-eq">${tex('F = ' + expr)}</div><ul>${det}</ul>${xs.length ? `<p class="fine">${usedX.length ? `X pris à 1 : ${usedX.join(', ')} (ils agrandissent un paquet).` : 'Aucun X n\'agrandit un paquet : tous restent à 0.'}</p>` : ''}`;
    }
    run(draw);
  };

  /* =====================================================================
     8. bases : 8 bits, poids, paquets de 3 et de 4
     ===================================================================== */
  SiteAnim.REG.bases = (el, o) => {
    let val = o.v != null ? o.v : 164, grp = o.grp || 4;
    const q = base(el, `${btns('grp', [[3, 'Paquets de 3 (octal)'], [4, 'Paquets de 4 (hexa)']], grp)}<div class="an-ctl"><label class="an-sl"><span>Valeur</span><input type="range" min="0" max="255" step="1" value="${val}"><b data-v="v"></b></label></div>
      <svg viewBox="0 0 560 196" role="img" aria-label="Un octet, ses poids et ses paquets"></svg><p class="an-out"></p>`);
    onBtns(el, 'grp', x => { grp = +x; draw(); });
    const inp = q('input'); inp.addEventListener('input', () => { val = +inp.value; draw(); });
    el.addEventListener('click', e => { const s = e.target.closest('[data-sw]'); if (s) { val ^= 1 << +s.dataset.sw; inp.value = val; draw(); } });
    function draw() {
      q('[data-v="v"]').textContent = val;
      const X = j => 76 + j * 56;   // j = 0 : bit de poids fort (rang 7)
      let s = '';
      if (grp === 3) s += `<rect x="${X(-1) + 4}" y="30" width="44" height="44" rx="8" style="fill:none;stroke:var(--rule-strong);stroke-dasharray:4 3"/>` + T(X(-1) + 26, 58, '0', { a: 'middle', s: 18, m: 1, c: 'var(--muted)' });
      for (let j = 0; j < 8; j++) {
        const r = 7 - j, b = (val >> r) & 1;
        s += `<g data-sw="${r}" style="cursor:pointer"><rect x="${X(j) + 4}" y="30" width="44" height="44" rx="8" style="fill:${b ? HI : 'var(--sheet)'};stroke:${b ? HI : 'var(--rule-strong)'};stroke-width:2"/>${T(X(j) + 26, 59, String(b), { a: 'middle', b: 1, s: 20, m: 1, c: b ? '#fff' : 'var(--ink)' })}</g>`;
        s += T(X(j) + 26, 92, String(1 << r), { a: 'middle', s: 13, c: b ? HI : 'var(--muted)', b: b });
        s += T(X(j) + 26, 20, 'rang ' + r, { a: 'middle', s: 10, c: 'var(--muted)' });
      }
      const groups = grp === 4 ? [[0, 3], [4, 7]] : [[-1, 1], [2, 4], [5, 7]];
      const dig = [];
      groups.forEach(([a, b], gi) => {
        const col = PAL[gi], x1 = X(a) + 6, x2 = X(b) + 46;
        let v = 0; for (let j = Math.max(a, 0); j <= b; j++) v = v * 2 + ((val >> (7 - j)) & 1);
        const d = v.toString(16).toUpperCase(); dig.push([d, col]);
        s += `<path d="M${x1} 104 V112 H${x2} V104" style="fill:none;stroke:${col};stroke-width:2.5"/>` + T((x1 + x2) / 2, 146, d, { a: 'middle', b: 1, s: 26, m: 1, c: col });
        s += T((x1 + x2) / 2, 170, grp === 4 ? (v > 9 ? `${v} = ${d}` : '') : '', { a: 'middle', s: 12, c: 'var(--muted)' });
      });
      q('svg').innerHTML = s;
      const parts = []; for (let r = 7; r >= 0; r--) if ((val >> r) & 1) parts.push(1 << r);
      q('.an-out').innerHTML = `En décimal : ${parts.length ? parts.join(' + ') : '0'} = <b>${val}</b>. ${grp === 4 ? `En hexa : <b>${dig.map(([d, c]) => `<span style="color:${c}">${d}</span>`).join('')}</b><sub>16</sub> (16 = 2⁴ : chaque paquet de 4 bits donne un chiffre de 0 à F).` : `En octal : <b>${dig.map(([d, c]) => `<span style="color:${c}">${d}</span>`).join('')}</b><sub>8</sub> (8 = 2³ : chaque paquet de 3 bits donne un chiffre de 0 à 7 ; on complète à gauche par un 0).`} On découpe toujours <b>en partant de la droite</b> (ou de la virgule).`;
    }
    run(draw);
  };

  /* =====================================================================
     9. addcol : addition posée en base 2, 8 ou 16, rang par rang
     ===================================================================== */
  SiteAnim.REG.addcol = (el, o) => {
    let B = o.B || 8, x = 0, y = 0, k = -1;
    const pick = () => { const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)); do { if (B === 2) { x = R(40, 200); y = R(20, 120); } else if (B === 8) { x = R(0o300, 0o677); y = R(0o140, 0o577); } else { x = R(0x2A0, 0xCFF); y = R(0x3C, 0x5FF); } } while ((x % B) + (y % B) < B); k = -1; };
    if (o.x != null) { x = o.x; y = o.y; } else pick();
    const q = base(el, `${btns('B', [[2, 'Binaire'], [8, 'Octal'], [16, 'Hexadécimal']], B)}<div class="an-row"><button type="button" class="btn btn-primary" data-x="next">Rang suivant</button><button type="button" class="btn" data-x="all">Tout poser</button><button type="button" class="btn btn-ghost" data-x="new">Nouveaux nombres</button></div>
      <svg viewBox="0 0 560 200" role="img" aria-label="Addition posée"></svg><p class="an-out"></p>`);
    onBtns(el, 'B', v => { B = +v; pick(); draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; const a = b.dataset.x; if (a === 'new') pick(); else if (a === 'all') k = 99; else k++; draw(); });
    function draw() {
      const dg = v => v.toString(B).toUpperCase(), X = dg(x), Y = dg(y), Z = dg(x + y), L = Math.max(X.length, Y.length);
      const xs = X.padStart(L, '0'), ys = Y.padStart(L, '0');
      const col = [], car = [0]; for (let i = 0; i < L; i++) { const a = parseInt(xs[L - 1 - i], B), b = parseInt(ys[L - 1 - i], B), t = a + b + car[i]; col.push({ a, b, r: car[i], t, w: t % B }); car.push(t >= B ? 1 : 0); }
      const last = car[L] ? L : L - 1, kk = Math.min(k, last), cw = B === 2 ? 32 : 40, R = 470, cx = i => R - i * cw;
      let s = '';
      if (kk >= 0 && kk < L) s += `<rect x="${cx(kk) - cw / 2}" y="10" width="${cw}" height="170" rx="6" style="fill:var(--pen-soft)"/>`;
      for (let i = 0; i <= L; i++) {
        if (i < L) { s += T(cx(i), 78, xs[L - 1 - i], { a: 'middle', s: 24, m: 1, c: 'var(--ink)' }) + T(cx(i), 116, ys[L - 1 - i], { a: 'middle', s: 24, m: 1, c: 'var(--ink)' }); }
        if (i >= 1 && i <= kk + 1 && car[i] && i <= L) s += T(cx(i), 36, '1', { a: 'middle', s: 16, b: 1, m: 1, c: ORA });
        if (i <= kk && i < L) s += T(cx(i), 166, dg(col[i].w), { a: 'middle', s: 24, b: 1, m: 1, c: HI });
        if (i === L && kk >= L) s += T(cx(i), 166, '1', { a: 'middle', s: 24, b: 1, m: 1, c: HI });
      }
      s += T(cx(L) - cw, 116, '+', { a: 'middle', s: 24, m: 1 }) + `<line x1="${cx(L) - cw - 12}" y1="132" x2="${R + cw / 2}" y2="132" style="stroke:var(--ink);stroke-width:2"/>` + T(R + cw / 2 + 12, 78, `(${B})`, { s: 13, c: 'var(--muted)' }) + T(16, 36, 'retenues', { s: 12, c: ORA });
      q('svg').innerHTML = s;
      const h = v => (B === 16 && v > 9 ? `${v.toString(16).toUpperCase()} (${v})` : String(v));
      let msg;
      if (kk < 0) msg = `On additionne de droite à gauche. Règle : si une colonne fait <b>${B} ou plus</b>, on écrit la somme moins ${B} et on retient 1.${B === 16 ? ' A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.' : ''}`;
      else if (kk < L) { const c = col[kk]; msg = `Rang ${kk} : ${c.r ? '1 (retenue) + ' : ''}${h(c.a)} + ${h(c.b)} = ${c.t}` + (c.t >= B ? ` ≥ ${B} : on écrit ${c.t} − ${B} = <b>${dg(c.w)}</b> et on retient <b style="color:${ORA}">1</b>.` : ` < ${B} : on écrit <b>${dg(c.w)}</b>, pas de retenue.`); }
      else msg = 'La dernière retenue fait apparaître un chiffre de plus : on écrit 1.';
      if (kk >= last) msg += `<br>Résultat : ${X} + ${Y} = <b>${Z}</b><sub>${B}</sub>. Vérification en décimal : ${x} + ${y} = ${x + y}.`;
      q('.an-out').innerHTML = msg;
    }
    run(draw);
  };

  // style propre aux animations de logique
  const css = document.createElement('style');
  css.textContent = `.an-logic .an-flex{display:flex;flex-wrap:wrap;gap:6px 18px;align-items:flex-start}
.an-logic .an-flex .an-out{flex:1 1 260px}
.an-logic .an-table{border-collapse:collapse;margin:8px 0 0;font:14px var(--mono,monospace)}
.an-logic .an-table th,.an-logic .an-table td{border:1px solid var(--rule);padding:3px 10px;text-align:center}
.an-logic .an-table th{background:var(--sheet);font-family:var(--sans);font-weight:600}
.an-logic .an-table tr[data-row]{cursor:pointer}
.an-logic .an-table tr.cur td{background:var(--pen-soft);font-weight:700}
.an-logic .an-table td.one{color:${HI};font-weight:700}
.an-logic .an-table td.bad{color:var(--bad);font-weight:700;background:var(--bad-soft)}
.an-logic .an-eq{overflow-x:auto;padding:2px 0 4px}
.an-logic .btn:disabled{opacity:.45}`;
  document.head.appendChild(css);

  window.SiteLogic = { minimize, termTex, exprTex, covers, waveSVG, gev, NAMES, gate };
})();
