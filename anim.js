/* =====================================================================
   SiteAnim : petites animations interactives dans les leçons « Comprendre » (et partout où on veut).
   Dans le HTML d'une leçon : <div data-anim="plan"></div> (options : data-o='{"mu":0.2}').
   SiteLessons (core.js) appelle SiteAnim.mount(hôte) après chaque affichage. Chaque animation dessine en SVG,
   se règle avec des curseurs, et s'arrête toute seule quand elle quitte la page.
   Couleurs fixes d'une leçon à l'autre : poids en rouge, réaction en bleu, frottement en vert, tension en violet,
   composantes en gris pointillé.
   ===================================================================== */
(function () {
  'use strict';
  const RED = '#dc2626', BLUE = '#2563eb', GREEN = '#16a34a', VIO = '#7c3aed', ORA = '#d97706', GRAY = 'var(--muted)';
  const INK = 'fill:var(--ink-2);font:14px var(--sans)';
  const D2R = Math.PI / 180;
  const fr = (x, n = 2) => (Math.abs(x) < 5e-10 ? 0 : x).toFixed(n).replace('.', ',').replace(/,0+$/, '').replace(/(,\d*?)0+$/, '$1');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const REG = {};

  // flèche de (x1, y1) à (x2, y2), pointe dessinée à la main (pas de <marker> : couleurs libres, rendu identique partout)
  function arrow(x1, y1, x2, y2, c, o = {}) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return '';
    const a = Math.atan2(y2 - y1, x2 - x1), h = o.h || 10, w = o.w || 3;
    const bx = x2 - h * 0.8 * Math.cos(a), by = y2 - h * 0.8 * Math.sin(a);
    return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" style="stroke:${c};stroke-width:${o.dash ? 2 : w};stroke-linecap:round${o.dash ? ';stroke-dasharray:6 5' : ''}"/>` +
      `<path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.42)} ${y2 - h * Math.sin(a - 0.42)} L${x2 - h * Math.cos(a + 0.42)} ${y2 - h * Math.sin(a + 0.42)}Z" style="fill:${c}"/>`;
  }
  const text = (x, y, t, c, o = {}) => `<text x="${x}" y="${y}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''} style="${INK};fill:${c || 'var(--ink-2)'};font-weight:${o.b ? 600 : 400}${o.size ? ';font-size:' + o.size + 'px' : ''}">${esc(t)}</text>`;
  const slider = (k, lab, min, max, step, val, unit = '') => `<label class="an-sl"><span>${lab}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"><b data-v="${k}"></b>${unit ? `<i>${unit}</i>` : ''}</label>`;
  // boucle d'animation qui s'arrête quand l'élément n'est plus dans la page
  function loop(el, fn) {
    let last = performance.now(), on = true;
    const f = t => { if (!on || !el.isConnected) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (fn(dt) === false) { on = false; return; } requestAnimationFrame(f); };
    requestAnimationFrame(f);
    return () => { on = false; };
  }
  function base(el, html) {
    el.classList.add('anim'); el.innerHTML = html;
    const q = s => el.querySelector(s), val = k => +q(`input[data-k="${k}"]`).value;
    return { q, val, show: (k, t) => { const b = q(`[data-v="${k}"]`); if (b) b.textContent = t; } };
  }

  /* ---------- 1. Projeter une flèche sur deux axes (chapitre 0) ---------- */
  REG.vec = (el, o) => {
    let mode = o.mode === 'pente' ? 'pente' : 'plat';
    const U = base(el, `<div class="an-row"><button type="button" class="btn${mode === 'plat' ? ' btn-primary' : ''}" data-m="plat">Axes horizontal et vertical</button><button type="button" class="btn${mode === 'pente' ? ' btn-primary' : ''}" data-m="pente">Axes le long d'une pente</button></div>
      <div class="an-ctl">${slider('a', 'Angle', 0, 80, 1, o.a || 30, '°')}</div>
      <svg viewBox="0 0 440 270" role="img" aria-label="Une flèche et ses deux projections sur les axes"></svg><p class="an-out"></p>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('btn-primary', x === b)); draw(); }));
    U.q('input').addEventListener('input', draw);
    function draw() {
      const a = U.val('a'), r = a * D2R, F = 150; U.show('a', a);
      let h = '';
      if (mode === 'plat') {
        const ox = 80, oy = 220, fx = F * Math.cos(r), fy = F * Math.sin(r);
        h += arrow(ox, oy, 420, oy, 'var(--rule-strong)', { w: 1.5, h: 8 }) + text(410, oy + 20, 'x') + arrow(ox, oy, ox, 20, 'var(--rule-strong)', { w: 1.5, h: 8 }) + text(ox - 18, 30, 'y');
        h += `<line x1="${ox + fx}" y1="${oy - fy}" x2="${ox + fx}" y2="${oy}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 5"/><line x1="${ox + fx}" y1="${oy - fy}" x2="${ox}" y2="${oy - fy}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 5"/>`;
        h += arrow(ox, oy, ox + fx, oy, GREEN, { w: 5 }) + arrow(ox, oy, ox, oy - fy, ORA, { w: 5 });
        if (a > 4) h += `<path d="M${ox + 44} ${oy} A44 44 0 0 0 ${ox + 44 * Math.cos(r)} ${oy - 44 * Math.sin(r)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.2"/>` + text(ox + 50 * Math.cos(r / 2) + 4, oy - 50 * Math.sin(r / 2) + 5, 'θ');
        h += arrow(ox, oy, ox + fx, oy - fy, BLUE, { w: 3.5 }) + text(ox + fx + 8, oy - fy - 6, 'F = 10 N', BLUE, { b: 1 });
        h += text(ox + fx / 2, oy + 22, 'F cos θ', GREEN, { anchor: 'middle', b: 1 }) + text(ox - 10, oy - fy / 2 + 5, 'F sin θ', ORA, { anchor: 'end', b: 1 });
        out.innerHTML = `Horizontal : <b style="color:${GREEN}">F cos θ = 10 × ${fr(Math.cos(r))} = ${fr(10 * Math.cos(r), 1)} N</b> · vertical : <b style="color:${ORA}">F sin θ = 10 × ${fr(Math.sin(r))} = ${fr(10 * Math.sin(r), 1)} N</b>.<br>Le côté <b>collé à l'angle</b> prend le cos, le côté <b>en face</b> prend le sin. À 0°, tout est horizontal ; à 90°, tout est vertical.`;
      } else {
        // pente d'angle a : le poids (vertical) se projette sur x (le long de la pente, vers le bas) et y (vers le support)
        // le point reste fixe au milieu du dessin et la pente pivote autour de lui : tout tient dans le cadre à tous les angles
        const cx = 230, cy = 108, P = 115, ux = Math.cos(r), uy = -Math.sin(r), GY = 262;   // GY : sol, sous le cadre si la pente est douce
        const t0 = (GY - cy) / Math.max(Math.sin(r), 1e-3), Ax = cx - t0 * ux;   // pied de la pente sur le sol (souvent hors du cadre)
        h += `<polygon points="${Ax},${GY} 600,${GY} 600,${cy + (600 - cx) * uy / ux}" style="fill:var(--sheet);stroke:var(--rule-strong);stroke-width:1.5"/>`;
        const sx = P * Math.sin(r), sy = P * Math.cos(r);   // composante le long de la pente (vers le bas : -u) et vers le support (-n)
        const dx = -ux * sx, dy = -uy * sx, nx = Math.sin(r) * sy, ny = Math.cos(r) * sy;   // -n = (sin a, cos a) en coordonnées écran
        if (a > 2) h += `<line x1="${cx + dx}" y1="${cy + dy}" x2="${cx}" y2="${cy + P}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 5"/><line x1="${cx + nx}" y1="${cy + ny}" x2="${cx}" y2="${cy + P}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 5"/>`;
        h += arrow(cx, cy, cx + dx, cy + dy, GREEN, { w: 5 }) + arrow(cx, cy, cx + nx, cy + ny, ORA, { w: 5 });
        h += arrow(cx, cy, cx, cy + P, RED, { w: 3.5 });
        h += `<circle cx="${cx}" cy="${cy}" r="5" style="fill:var(--ink)"/>`;
        if (a > 6) h += `<path d="M${cx} ${cy + 40} A40 40 0 0 0 ${cx + 40 * Math.sin(r)} ${cy + 40 * Math.cos(r)}" style="fill:none;stroke:var(--ink-2);stroke-width:1.2"/>` + text(cx + 30 * Math.sin(r / 2) - 4, cy + 30 * Math.cos(r / 2) + 4, 'α', 'var(--ink-2)', { size: 13 });
        // étiquettes : poids à gauche de sa pointe, mg cos α à droite de la sienne, mg sin α à gauche de la sienne
        h += a > 55 ? text(cx + 8, cy + P + 2, 'P = mg', RED, { b: 1 }) : text(cx - 8, cy + P + 2, 'P = mg', RED, { anchor: 'end', b: 1 });   // à droite quand mg sin α descend presque à la verticale
        if (a > 2) h += text(cx + nx + 10, cy + ny + (a < 25 ? -6 : 5), 'mg cos α', ORA, { b: 1 });
        if (a > 2) h += text(cx + dx - 10, cy + dy + (a > 55 ? -14 : 4), 'mg sin α', GREEN, { anchor: 'end', b: 1 });
        h += text(20, 24, `pente de ${a}°`, 'var(--muted)', { size: 13 });
        out.innerHTML = `Le long de la pente : <b style="color:${GREEN}">mg sin α = ${fr(Math.sin(r))} mg</b> · vers le support : <b style="color:${ORA}">mg cos α = ${fr(Math.cos(r))} mg</b>.<br>L'angle entre le poids et la perpendiculaire à la pente est <b>le même α</b> que la pente. Pente nulle : tout le poids appuie (cos 0 = 1). Pente raide : presque tout tire vers le bas.`;
      }
      svg.innerHTML = h;
    }
    draw();
  };

  /* ---------- 2. Placer les forces (chapitre 0) : on coche, les flèches apparaissent, on vérifie ---------- */
  const FORCES = { P: ['Poids', RED], N: ['Réaction du support', BLUE], T: ['Tension du fil', VIO], f: ['Frottement', GREEN], m: ['« Force du mouvement »', 'var(--muted)'] };
  const SCENES = [
    { t: 'Un livre posé sur une table', ok: ['P', 'N'],
      why: { P: 'La Terre attire tout objet : le poids est toujours là.', N: 'La table touche le livre et l\'empêche de traverser : elle pousse vers le haut.', T: 'Aucun fil ne touche le livre.', f: 'Rien n\'essaie de le faire glisser : pas de frottement.', m: 'Le livre ne bouge pas, et de toute façon le mouvement n\'est pas une force.' } },
    { t: 'Une lampe suspendue à un fil', ok: ['P', 'T'],
      why: { P: 'Toujours là.', N: 'Aucun support ne la touche par en dessous.', T: 'Le fil la retient : il tire vers le point d\'attache.', f: 'Rien ne glisse.', m: 'Elle est immobile.' } },
    { t: 'Une balle en l\'air, juste après le lancer (air négligé)', ok: ['P'],
      why: { P: 'C\'est la seule force : la balle monte encore, mais rien ne la pousse.', N: 'Plus rien ne la touche.', T: 'Pas de fil.', f: 'L\'air est négligé.', m: 'Le piège classique : la main a lâché la balle, il n\'y a plus de « force du lancer ». La balle monte parce qu\'elle a déjà une vitesse, et le poids la ralentit.' } },
    { t: 'Une caisse tirée par une corde sur un sol rugueux, à vitesse constante', ok: ['P', 'N', 'T', 'f'],
      why: { P: 'Toujours là.', N: 'Le sol la porte.', T: 'La corde tire.', f: 'Le sol est rugueux et la caisse glisse : le frottement s\'oppose au glissement.', m: 'Vitesse constante : la tension et le frottement se compensent exactement. Aucune force en plus.' } },
    { t: 'Un bloc qui descend une pente rugueuse', ok: ['P', 'N', 'f'],
      why: { P: 'Toujours là, vertical.', N: 'La pente le porte : perpendiculaire à la pente, pas verticale.', T: 'Pas de fil.', f: 'Il glisse sur une surface rugueuse : le frottement remonte la pente.', m: 'C\'est le poids qui le fait descendre, pas une force en plus.' } }
  ];
  REG.forces = (el, o) => {
    let si = o.scene || 0, on = {}, checked = false;
    const U = base(el, `<p class="an-title"></p><div class="an-row an-tog">${Object.entries(FORCES).map(([k, [n, c]]) => `<button type="button" class="btn" data-f="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div>
      <svg viewBox="0 0 440 250" role="img" aria-label="Schéma de la situation avec les forces choisies"></svg>
      <div class="an-row"><button type="button" class="btn btn-primary" data-a="check">Vérifier mon bilan</button><button type="button" class="btn btn-ghost" data-a="next">Situation suivante →</button><span class="fine an-n"></span></div><div class="an-out"></div>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    el.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { on[b.dataset.f] = !on[b.dataset.f]; checked = false; out.innerHTML = ''; draw(); }));
    U.q('[data-a="check"]').addEventListener('click', () => { checked = true; draw(); });
    U.q('[data-a="next"]').addEventListener('click', () => { si = (si + 1) % SCENES.length; on = {}; checked = false; out.innerHTML = ''; draw(); });
    function scene(S) {
      // renvoie le décor et, pour chaque force, la flèche à dessiner [x1, y1, x2, y2]
      const k = SCENES.indexOf(S);
      if (k === 0) return { bg: `<rect x="90" y="150" width="260" height="14" rx="3" style="fill:var(--rule-strong)"/><rect x="120" y="164" width="12" height="70" style="fill:var(--rule-strong)"/><rect x="308" y="164" width="12" height="70" style="fill:var(--rule-strong)"/><rect x="185" y="122" width="70" height="28" rx="3" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/>`,
        a: { P: [220, 136, 220, 220], N: [220, 136, 220, 52], T: [220, 136, 220, 40], f: [220, 136, 150, 136], m: [220, 136, 300, 136] } };
      if (k === 1) return { bg: `<rect x="120" y="14" width="200" height="8" style="fill:var(--rule-strong)"/><line x1="220" y1="22" x2="220" y2="110" style="stroke:var(--ink-2);stroke-width:2"/><path d="M190 140 L250 140 L236 110 L204 110Z" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/>`,
        a: { P: [220, 126, 220, 220], N: [220, 126, 220, 60], T: [220, 126, 220, 40], f: [220, 126, 150, 126], m: [220, 126, 300, 126] } };
      if (k === 2) return { bg: `<rect x="20" y="230" width="400" height="6" style="fill:var(--rule-strong)"/><path d="M60 230 Q 220 -60 380 230" style="fill:none;stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 6"/><circle cx="150" cy="96" r="13" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/>${text(165, 66, 'elle monte encore', 'var(--muted)', { size: 13 })}`,
        a: { P: [150, 96, 150, 180], N: [150, 96, 150, 30], T: [150, 96, 150, 20], f: [150, 96, 100, 130], m: [150, 96, 205, 40] } };
      if (k === 3) return { bg: `<rect x="20" y="180" width="400" height="10" style="fill:var(--rule-strong)"/><rect x="160" y="130" width="80" height="50" rx="3" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/><line x1="240" y1="155" x2="400" y2="155" style="stroke:var(--ink-2);stroke-width:2"/>${text(252, 142, 'vitesse constante →', 'var(--muted)', { size: 13 })}`,
        a: { P: [200, 155, 200, 240], N: [200, 155, 200, 70], T: [200, 155, 290, 155], f: [200, 155, 110, 155], m: [200, 155, 280, 110] } };
      const A = 30 * D2R, x0 = 40, y0 = 225, Lp = 380, ux = Math.cos(A), uy = -Math.sin(A), cx = x0 + 0.5 * Lp * ux + 24 * Math.sin(A) * 0, cy = y0 + 0.5 * Lp * uy;
      const gx = cx - 18 * Math.sin(A), gy = cy - 18 * Math.cos(A);
      return { bg: `<polygon points="${x0},${y0} ${x0 + Lp * ux},${y0} ${x0 + Lp * ux},${y0 + Lp * uy}" style="fill:var(--sheet);stroke:var(--rule-strong);stroke-width:1.5"/><g transform="rotate(-30 ${gx} ${gy})"><rect x="${gx - 30}" y="${gy - 18}" width="60" height="36" rx="3" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/></g>${text(70, 245, '← il descend', 'var(--muted)', { size: 13 })}`,
        a: { P: [gx, gy, gx, gy + 85], N: [gx, gy, gx - 75 * Math.sin(A), gy - 75 * Math.cos(A)], T: [gx, gy, gx + 70 * ux, gy + 70 * uy - 40], f: [gx, gy, gx + 65 * ux, gy + 65 * uy], m: [gx, gy, gx - 70 * ux, gy - 70 * uy] } };
    }
    function draw() {
      const S = SCENES[si], sc = scene(S);
      U.q('.an-title').innerHTML = `<b>${esc(S.t)}</b> : quelles forces s'exercent sur l'objet ? Clique pour les ajouter.`;
      U.q('.an-n').textContent = `situation ${si + 1}/${SCENES.length}`;
      el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', !!on[b.dataset.f]));
      let h = sc.bg;
      Object.keys(FORCES).forEach(k => { if (on[k]) { const [x1, y1, x2, y2] = sc.a[k]; const bad = checked && !S.ok.includes(k); h += arrow(x1, y1, x2, y2, bad ? 'var(--muted)' : FORCES[k][1], { w: 3.5, dash: bad }); } });
      if (checked) S.ok.forEach(k => { if (!on[k]) { const [x1, y1, x2, y2] = sc.a[k]; h += arrow(x1, y1, x2, y2, FORCES[k][1], { w: 2, dash: true }); } });
      svg.innerHTML = h;
      if (!checked) return;
      const good = Object.keys(FORCES).every(k => !!on[k] === S.ok.includes(k));
      const miss = S.ok.filter(k => !on[k]).length, extra = Object.keys(FORCES).filter(k => on[k] && !S.ok.includes(k)).length;
      const why = [miss ? `${miss} force${miss > 1 ? 's' : ''} oubliée${miss > 1 ? 's' : ''} (en pointillé de couleur)` : '', extra ? `${extra} en trop (en gris)` : ''].filter(Boolean).join(', ');
      out.innerHTML = `<p class="${good ? 'an-ok' : 'an-bad'}">${good ? 'Bilan juste.' : 'Pas tout à fait : ' + why + '.'}</p><ul>${Object.keys(FORCES).filter(k => on[k] || S.ok.includes(k)).map(k => `<li><b style="color:${FORCES[k][1]}">${FORCES[k][0]}</b> ${S.ok.includes(k) ? (on[k] ? '✓' : '(oubliée)') : '(en trop)'} : ${esc(S.why[k])}</li>`).join('')}</ul>`;
    }
    draw();
  };

  /* ---------- 3. Le PFD sur un chariot (chapitre 0) : force de traction et frottement ---------- */
  REG.pfd = (el, o) => {
    const m = 2;
    const U = base(el, `<div class="an-ctl">${slider('F', 'Traction F', 0, 20, 1, o.F != null ? o.F : 10, 'N')}${slider('f', 'Frottement f', 0, 10, 1, o.f != null ? o.f : 4, 'N')}</div>
      <div class="an-row"><button type="button" class="btn btn-primary" data-a="go">Lancer le chariot (1 m/s au départ)</button></div>
      <svg viewBox="0 0 440 170" role="img" aria-label="Chariot tiré par une force, avec le frottement et la force totale"></svg><p class="an-out"></p>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    let x = 0, v = 0, run = false, stop = null;
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { if (stop) stop(); run = false; x = 0; v = 0; draw(); }));
    U.q('[data-a="go"]').addEventListener('click', () => { if (stop) stop(); x = 0; v = 1; run = true; stop = loop(el, dt => { step(dt); draw(); return run; }); });
    function forces() {
      const F = U.val('F'), f = U.val('f');
      // à l'arrêt, le frottement compense juste ce qu'il faut (dans la limite de f) ; en mouvement, il vaut f et s'oppose au mouvement
      const fr_ = v > 1e-6 ? f : Math.min(F, f);
      return { F, f, fr: fr_, S: F - fr_ };
    }
    function step(dt) {
      const k = forces(); v += k.S / m * dt; if (v < 0) v = 0; x += v * dt;
      if (x > 5.1 || 130 + x * 40 + k.F * 5 > 410) run = false;   // le chariot s'arrête avant le bord, flèche F et son nom compris
      if (v === 0 && k.F <= k.f) run = false;
    }
    function draw() {
      const k = forces(); U.show('F', k.F); U.show('f', k.f);
      const px = 95 + x * 40, y = 110, sc = 5;
      let h = `<rect x="10" y="${y + 22}" width="420" height="6" style="fill:var(--rule-strong)"/>`;
      for (let i = 0; i < 9; i++) h += `<line x1="${20 + i * 50}" y1="${y + 30}" x2="${10 + i * 50}" y2="${y + 40}" style="stroke:var(--rule-strong);stroke-width:1.5"/>`;
      h += `<rect x="${px}" y="${y - 18}" width="70" height="34" rx="4" style="fill:var(--sheet);stroke:var(--ink-2);stroke-width:1.5"/><circle cx="${px + 16}" cy="${y + 18}" r="5" style="fill:var(--ink-2)"/><circle cx="${px + 54}" cy="${y + 18}" r="5" style="fill:var(--ink-2)"/>`;
      const cx = px + 35, cy = y - 1;
      h += arrow(cx, cy, cx + k.F * sc, cy, VIO, { w: 3.5 }) + (k.F ? text(cx + k.F * sc + 6, cy + 5, 'F', VIO, { b: 1 }) : '');
      h += arrow(cx, cy + 6, cx - k.fr * sc, cy + 6, GREEN, { w: 3.5 }) + (k.fr ? text(cx - k.fr * sc - 16, cy + 12, 'f', GREEN, { b: 1 }) : '');
      h += arrow(cx, y - 44, cx + k.S * sc, y - 44, 'var(--ink)', { w: 4 }) + text(cx, y - 56, Math.abs(k.S) < 1e-9 ? 'somme des forces : 0' : 'somme des forces', 'var(--ink)', { anchor: 'middle', b: 1, size: 13 });
      svg.innerHTML = h;
      const a = k.S / m;
      const still = v === 0 && k.f > k.F ? ` À l'arrêt, le frottement ne vaut que ce qu'il faut pour empêcher de glisser : ici ${fr(k.fr)} N, pas ${fr(k.f)} N.` : '';
      const msg = Math.abs(k.S) < 1e-9
        ? (v > 0 ? '<b>Les forces se compensent : le chariot garde sa vitesse.</b> Il n\'a pas besoin d\'une force pour avancer, seulement pour changer de vitesse.' : 'Les forces se compensent : le chariot reste immobile.' + still)
        : k.S > 0 ? '<b>La somme pousse vers l\'avant : le chariot accélère.</b>' : '<b>La somme pointe vers l\'arrière : le chariot ralentit</b>, puis s\'arrête.';
      out.innerHTML = `Somme des forces : ${fr(k.F)} − ${fr(k.fr)} = <b>${fr(k.S)} N</b> → a = somme / m = ${fr(k.S)} / ${m} = <b>${fr(a)} m/s²</b> · vitesse : ${fr(v, 2)} m/s<br>${msg}`;
    }
    draw();
  };

  /* ---------- 4. Barres d'énergie : un bloc glisse sur une rampe puis sur le plat ---------- */
  REG.energy = (el, o) => {
    const g = 10, m = 1, B = 30 * D2R;
    const U = base(el, `<div class="an-ctl">${slider('h', 'Hauteur de départ', 1, 5, 0.5, o.h || 4, 'm')}${slider('mu', 'Frottement μ', 0, 0.5, 0.05, o.mu != null ? o.mu : 0, '')}</div>
      <div class="an-row"><button type="button" class="btn btn-primary" data-a="go">Lâcher le bloc</button><span class="fine">masse 1 kg, g = 10 m/s², pente de 30°</span></div>
      <svg viewBox="0 0 440 250" role="img" aria-label="Bloc qui glisse et barres d'énergie cinétique, potentielle et perdue en chaleur"></svg><p class="an-out"></p>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    let s = 0, v = 0, run = false, stop = null, state = 'start';
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { if (stop) stop(); run = false; s = 0; v = 0; state = 'start'; draw(); }));
    U.q('[data-a="go"]').addEventListener('click', () => {
      if (stop) stop(); s = 0; v = 0; state = 'run'; run = true;
      stop = loop(el, dt => { for (let i = 0; i < 8; i++) step(dt / 8); draw(); return run; });
    });
    const P = () => { const h = U.val('h'), mu = U.val('mu'), Lr = h / Math.sin(B); return { h, mu, Lr }; };
    function geo(s, k) {   // position (en m) le long du trajet : rampe puis plat
      if (s <= k.Lr) return { x: s * Math.cos(B), z: k.h - s * Math.sin(B), ramp: true };
      return { x: k.Lr * Math.cos(B) + (s - k.Lr), z: 0, ramp: false };
    }
    function heat(s, k) { return s <= k.Lr ? k.mu * m * g * Math.cos(B) * s : k.mu * m * g * Math.cos(B) * k.Lr + k.mu * m * g * (s - k.Lr); }
    function step(dt) {
      const k = P(), G_ = geo(s, k);
      const a = G_.ramp ? g * (Math.sin(B) - k.mu * Math.cos(B)) : -k.mu * g;
      if (G_.ramp && v === 0 && a <= 0) { run = false; state = 'stuck'; return; }
      v += a * dt; if (v <= 0) { v = 0; if (a < 0) { run = false; state = 'stop'; } return; }
      s += v * dt;
      const xmax = (276 - 30) / sc(k) - 0.4;
      if (geo(s, k).x > xmax) { run = false; state = 'out'; }
    }
    const sc = k => Math.min(46, 255 / (k.h / Math.tan(B) + 2.2));
    function draw() {
      const k = P(); U.show('h', fr(k.h, 1)); U.show('mu', fr(k.mu, 2));
      const S = sc(k), x0 = 30, y0 = 200, G_ = geo(s, k);
      const Ep = m * g * G_.z, Q = heat(s, k), Ec = Math.max(0, m * g * k.h - Ep - Q), Et = m * g * k.h;
      let h = `<polygon points="${x0},${y0} ${x0 + k.h / Math.tan(B) * S},${y0} ${x0},${y0 - k.h * S}" style="fill:var(--sheet);stroke:var(--rule-strong);stroke-width:1.5"/><line x1="${x0}" y1="${y0}" x2="284" y2="${y0}" style="stroke:var(--rule-strong);stroke-width:3"/>`;
      if (k.mu > 0) h += text(x0, y0 + 20, 'sol rugueux partout', 'var(--muted)', { size: 12 });
      const bx = x0 + G_.x * S, bz = y0 - G_.z * S, rot = G_.ramp ? 30 : 0;
      h += `<g transform="translate(${bx} ${bz}) rotate(${rot})"><rect x="-13" y="-22" width="26" height="22" rx="3" style="fill:${ORA};opacity:.9"/></g>`;
      // barres : Ep, Ec, chaleur, sur la même échelle que l'énergie totale du départ
      // les valeurs sont écrites sous les noms (jamais sur une barre ni sur le pointillé) ; la légende du pointillé est en haut
      const bx0 = 296, bw = 30, gap = 16, H = 150, base_ = 196, sc2 = H / (m * g * 5);
      [['Ep', Ep, BLUE], ['Ec', Ec, RED], ['chaleur', Q, GREEN]].forEach(([n, e, c], i) => {
        const X = bx0 + i * (bw + gap), hh = Math.max(0, e) * sc2;
        h += `<rect x="${X}" y="${base_ - H}" width="${bw}" height="${H}" rx="3" style="fill:var(--sheet);stroke:var(--rule-strong);stroke-width:1"/><rect x="${X}" y="${base_ - hh}" width="${bw}" height="${hh}" rx="2" style="fill:${c}"/>` +
          text(X + bw / 2, base_ + 18, n, c, { anchor: 'middle', b: 1, size: 12.5 }) + text(X + bw / 2, base_ + 37, fr(e, 0) + ' J', 'var(--ink)', { anchor: 'middle', size: 12.5 });
      });
      h += `<line x1="${bx0 - 5}" y1="${base_ - Et * sc2}" x2="${bx0 + 3 * bw + 2 * gap + 5}" y2="${base_ - Et * sc2}" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:5 4"/>` +
        `<line x1="${bx0 - 5}" y1="22" x2="${bx0 + 15}" y2="22" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:5 4"/>` + text(bx0 + 20, 26, `départ : ${fr(Et, 0)} J`, 'var(--ink)', { size: 12.5 });
      svg.innerHTML = h;
      const vv = Math.sqrt(2 * Ec / m);
      let msg = k.mu === 0 ? 'Sans frottement, ce que perd l\'énergie potentielle passe <b>en entier</b> en énergie cinétique : la somme Ep + Ec ne bouge pas.' : 'Avec frottement, une partie de l\'énergie part en <b>chaleur</b> : c\'est le travail du frottement, négatif. Ep + Ec diminue, mais Ep + Ec + chaleur reste égale à l\'énergie du départ.';
      if (state === 'stuck') msg = `Le bloc ne démarre pas : le frottement retient plus que la pente ne tire (μ ≥ tan 30°).`;
      if (state === 'stop' && k.mu > 0) msg = '<b>Le bloc s\'arrête : toute l\'énergie du départ est devenue chaleur.</b> ' + msg;
      out.innerHTML = `Ep = mgz = ${fr(Ep, 1)} J · Ec = ½mv² = ${fr(Ec, 1)} J · chaleur = ${fr(Q, 1)} J · v = ${fr(vv, 2)} m/s` + (state === 'start' ? ` · en bas de la rampe sans frottement : v = √(2gh) = ${fr(Math.sqrt(2 * g * k.h), 2)} m/s` : '') + `<br>${msg}`;
    }
    draw();
  };

  /* ---------- 5. Plan incliné : décomposer le poids, voir si ça glisse, lâcher ---------- */
  REG.plan = (el, o) => {
    let dec = !!o.dec;
    const U = base(el, `<div class="an-ctl">${slider('a', 'Angle α', 5, 60, 1, o.a || 25, '°')}${slider('mu', 'Frottement μ', 0, 1, 0.05, o.mu != null ? o.mu : 0.6, '')}</div>
      <div class="an-row"><button type="button" class="btn" data-a="dec">${dec ? 'Masquer la décomposition' : 'Décomposer le poids'}</button><button type="button" class="btn btn-primary" data-a="go">Lâcher le bloc</button></div>
      <svg viewBox="0 0 440 250" role="img" aria-label="Bloc sur un plan incliné avec le poids, la réaction et le frottement"></svg>
      <div class="an-cards"><div><span>pousse vers le bas</span><b data-c="1"></b></div><div><span>réaction N</span><b data-c="2"></b></div><div><span>frottement max μN</span><b data-c="3"></b></div></div><p class="an-out"></p>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    // le bloc reste au milieu du dessin ; quand il glisse, c'est la pente qui défile (les repères gravés remontent) et un
    // compteur donne la vitesse : ainsi les flèches et leurs noms ne sortent jamais du cadre
    let run = false, stop = null, scroll = 0, v = 0, tt = 0;
    const reset = () => { if (stop) stop(); run = false; scroll = 0; v = 0; tt = 0; };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', () => { reset(); draw(); }));
    U.q('[data-a="dec"]').addEventListener('click', e => { dec = !dec; e.target.textContent = dec ? 'Masquer la décomposition' : 'Décomposer le poids'; draw(); });
    U.q('[data-a="go"]').addEventListener('click', () => {
      reset(); run = true;
      stop = loop(el, dt => { const a = U.val('a') * D2R, mu = U.val('mu'); const acc = 9.81 * (Math.sin(a) - mu * Math.cos(a)); if (acc <= 1e-9) { run = false; draw(); return false; } v += acc * dt; tt += dt; scroll += v * dt * 40; if (tt >= 2.5) run = false; draw(); return run; });
    });
    function draw() {
      const deg = U.val('a'), mu = U.val('mu'), a = deg * D2R, c = Math.cos(a), sn = Math.sin(a); U.show('a', deg); U.show('mu', fr(mu));
      const ux = c, uy = -sn, nx = -sn, ny = -c;   // u : le long de la pente vers le haut ; n : normale sortante (écran)
      const K = { x: 228, y: 146 }, bw = 52, bh = 34, GY = 238;   // K : point de contact, fixe ; GY : sol
      const C = { x: K.x + nx * bh / 2, y: K.y + ny * bh / 2 };
      const P = 82, slide = Math.tan(a) > mu + 1e-9, T = slide ? mu * P * c : P * sn;
      const t0 = (GY - K.y) / sn, Ax = K.x - t0 * ux;   // pied de la pente (hors du cadre si la pente est douce)
      let h = `<polygon points="${Ax},${GY} 600,${GY} 600,${K.y + (600 - K.x) * uy / ux}" style="fill:var(--sheet);stroke:var(--rule-strong);stroke-width:1.5"/>`;
      // repères gravés dans la pente, qui défilent pendant la glissade
      for (let i = -12; i <= 12; i++) { const d = i * 36 + (scroll % 36), x = K.x + d * ux, y = K.y + d * uy; if (y > GY - 4) continue; h += `<line x1="${x}" y1="${y}" x2="${x + 9 * sn}" y2="${y + 9 * c}" style="stroke:var(--rule-strong);stroke-width:1.5"/>`; }
      if (Ax > 12) h += `<path d="M${Ax + 42} ${GY} A42 42 0 0 0 ${Ax + 42 * c} ${GY - 42 * sn}" style="fill:none;stroke:var(--ink-2);stroke-width:1.2"/>` + text(Ax + 28 * Math.cos(a / 2) - 4, GY - 28 * Math.sin(a / 2) + 5, 'α', 'var(--ink-2)', { size: 13 });
      h += text(16, 22, `pente de ${deg}°`, 'var(--muted)', { size: 13 }) + (run || v > 0 ? text(16, 40, `vitesse : ${fr(v, 1)} m/s`, 'var(--ink)', { size: 13, b: 1 }) : '');
      h += `<g transform="rotate(${-deg} ${C.x} ${C.y})"><rect x="${C.x - bw / 2}" y="${C.y - bh / 2}" width="${bw}" height="${bh}" rx="3" style="fill:var(--sheet-2);stroke:var(--ink);stroke-width:1.5"/></g>`;
      if (dec) {
        h += arrow(C.x, C.y, C.x - P * sn * ux, C.y - P * sn * uy, GRAY, { dash: 1 }) + arrow(C.x, C.y, C.x - P * c * nx, C.y - P * c * ny, GRAY, { dash: 1 });
        if (deg > 3) h += deg < 30 ? text(C.x - 34, C.y - 26, 'mg sin α', 'var(--muted)', { anchor: 'end', b: 1 }) : text(C.x - P * sn * ux - 8, C.y - P * sn * uy + (deg > 45 ? -10 : 16), 'mg sin α', 'var(--muted)', { anchor: 'end', b: 1 });
        h += text(C.x - P * c * nx + 10, C.y - P * c * ny + (deg < 25 ? -8 : 4), 'mg cos α', 'var(--muted)', { b: 1 });
      }
      h += arrow(C.x, C.y, C.x, C.y + P, RED) + (deg >= 35 ? text(C.x + 8, C.y + P + 2, 'P', RED, { b: 1 }) : text(C.x - 8, C.y + P + 2, 'P', RED, { anchor: 'end', b: 1 }));   // loin du α du pied de la pente
      h += arrow(C.x, C.y, C.x + P * c * nx, C.y + P * c * ny, BLUE) + text(C.x + P * c * nx - 8, C.y + P * c * ny - 6, 'N', BLUE, { anchor: 'end', b: 1 });
      // le frottement s'exerce au contact : flèche partant du dessous du bloc, nom écrit dans la pente (jamais sur le bloc)
      if (T > 1) { const sx = K.x + (bw / 2 - 4) * ux, sy = K.y + (bw / 2 - 4) * uy; h += arrow(sx, sy, sx + T * ux, sy + T * uy, GREEN) + text(sx + (T - 6) * ux + 14 * sn, sy + (T - 6) * uy + 14 * c + 5, 'T', GREEN, { b: 1 }); }
      svg.innerHTML = h;
      U.q('[data-c="1"]').textContent = fr(sn) + ' mg'; U.q('[data-c="2"]').textContent = fr(c) + ' mg'; U.q('[data-c="3"]').textContent = fr(mu * c) + ' mg';
      out.innerHTML = slide
        ? `<b class="an-bad">Ça glisse</b> : mg sin α (${fr(sn)} mg) dépasse le frottement maximal μN (${fr(mu * c)} mg), c'est-à-dire tan α = ${fr(Math.tan(a))} > μ. Le frottement vaut alors μN, vers le haut de la pente, et a = g(sin α − μ cos α) = <b>${fr(9.81 * (sn - mu * c))} m/s²</b>. La masse ne compte pas.`
        : `<b class="an-ok">Ça tient</b> : le frottement fait juste ce qu'il faut, T = mg sin α = ${fr(sn)} mg, sans dépasser μN = ${fr(mu * c)} mg. Condition : tan α = ${fr(Math.tan(a))} ≤ μ. Augmente l'angle pour trouver où ça décroche.`;
    }
    draw();
  };

  /* ---------- 6. Looping : rampe puis cercle de rayon r ; la réaction s'annule-t-elle avant le haut ? ---------- */
  REG.loop = (el, o) => {
    const g = 9.81, r = 1, B = 50 * D2R, XR = -1.3;   // XR : bas de la rampe, puis un bout de plat jusqu'au cercle
    const U = base(el, `<div class="an-ctl">${slider('H', 'Hauteur de départ H', 1, 3.5, 0.1, o.H || 2, '× r')}</div>
      <div class="an-row"><button type="button" class="btn btn-primary" data-a="go">Lâcher le wagon</button><span class="fine">sans frottement · la ligne pointillée est la hauteur 5r/2</span></div>
      <svg viewBox="50 18 390 254" role="img" aria-label="Wagon qui descend une rampe puis entre dans un looping, avec le poids et la réaction de la piste"></svg>
      <div class="an-cards"><div><span>réaction en haut prévue</span><b data-c="1"></b></div><div><span>réaction maintenant</span><b data-c="2"></b></div><div><span>vitesse</span><b data-c="3"></b></div></div><p class="an-out"></p>`);
    const svg = U.q('svg'), out = U.q('.an-out');
    const S = 52, Ox = 300, Oy = 228 - S * r;   // échelle (px par m), centre du cercle ; sol à y = 228
    let st, stop = null, trail = [];
    const reset = () => { st = { ph: 'ramp', s: 0, v: 0, phi: 0, x: 0, y: 0, vx: 0, vy: 0, msg: '' }; trail = []; };
    reset();
    el.querySelector('input').addEventListener('input', () => { if (stop) stop(); reset(); draw(); });
    U.q('[data-a="go"]').addEventListener('click', () => { if (stop) stop(); reset(); stop = loop(el, dt => { for (let i = 0; i < 20; i++) step(dt * 0.75 / 20); draw(); return st.ph !== 'end'; }); });
    const H = () => U.val('H') * r;
    const Rn = (phi, v) => v * v / (g * r) + Math.cos(phi);   // R / mg sur le cercle (phi = 0 en bas)
    function step(dt) {
      const h = H(), Lr = h / Math.sin(B);
      if (st.ph === 'ramp') { st.v += g * Math.sin(B) * dt; st.s += st.v * dt; if (st.s >= Lr) { st.ph = 'flat'; st.x = XR; } return; }
      if (st.ph === 'flat') { st.x += st.v * dt; if (st.x >= 0) { st.ph = 'circle'; st.phi = 0; } return; }
      if (st.ph === 'circle') {
        const v2 = 2 * g * (h - r * (1 - Math.cos(st.phi)));
        if (v2 <= 1e-6 || st.back) {   // plus de vitesse avant le quart de tour : il redescend
          st.back = true; st.phi -= Math.sqrt(Math.max(v2, 0.0004)) / r * dt;
          if (st.phi <= 0) { st.ph = 'end'; st.msg = 'back'; }
          return;
        }
        const R = Rn(st.phi, Math.sqrt(v2));
        if (R < 0 && st.phi > Math.PI / 2) {   // décroche : chute libre à partir de là, vitesse tangente
          const v = Math.sqrt(v2), p = st.phi;
          st.ph = 'fly'; st.x = r * Math.sin(p); st.y = r - r * Math.cos(p); st.vx = v * Math.cos(p); st.vy = v * Math.sin(p); st.msg = 'fly'; st.phiOff = p; return;
        }
        st.phi += Math.sqrt(v2) / r * dt;
        if (st.phi >= 2 * Math.PI) { st.ph = 'exit'; st.x = 0; st.msg = 'ok'; }
        return;
      }
      if (st.ph === 'fly') { st.vy -= g * dt; st.x += st.vx * dt; st.y += st.vy * dt; trail.push([st.x, st.y]); if (st.y <= 0 || (st.x * st.x + (st.y - r) * (st.y - r) > r * r * 1.0 && st.vy < 0 && st.y < r)) { if (st.y < 0) st.y = 0; st.ph = 'end'; } return; }
      if (st.ph === 'exit') { st.x += Math.sqrt(2 * g * h) * dt; if (st.x > 2.3) st.ph = 'end'; }
    }
    function pos() {
      const h = H(), Lr = h / Math.sin(B);
      if (st.ph === 'ramp') { const k = Math.min(st.s, Lr); return { x: XR - (Lr - k) * Math.cos(B), y: h - k * Math.sin(B), t: [Math.cos(B), -Math.sin(B)], n: [Math.sin(B), Math.cos(B)], R: Math.cos(B), v: st.v }; }
      if (st.ph === 'flat') return { x: st.x, y: 0, n: [0, 1], R: 1, v: st.v };
      if (st.ph === 'circle' || (st.ph === 'end' && st.msg === 'back')) { const p = st.phi; const v2 = Math.max(0, 2 * g * (h - r * (1 - Math.cos(p)))); return { x: r * Math.sin(p), y: r - r * Math.cos(p), n: [-Math.sin(p), Math.cos(p)], R: Math.max(0, Rn(p, Math.sqrt(v2))), v: Math.sqrt(v2), circ: true }; }
      if (st.ph === 'exit' || (st.ph === 'end' && st.msg === 'ok')) return { x: st.x, y: 0, n: [0, 1], R: 1, v: Math.sqrt(2 * g * h) };
      return { x: st.x, y: st.y, R: 0, v: Math.hypot(st.vx, st.vy), free: true };
    }
    const X = x => Ox + x * S, Y = y => Oy + S * r - y * S;
    function draw() {
      const h = H(); U.show('H', fr(h / r, 1));
      const Lr = h / Math.sin(B), ax = XR - Lr * Math.cos(B);
      let s_ = `<line x1="10" y1="${Y(0)}" x2="430" y2="${Y(0)}" style="stroke:var(--rule-strong);stroke-width:3"/>`;
      s_ += `<line x1="${X(ax)}" y1="${Y(h)}" x2="${X(XR)}" y2="${Y(0)}" style="stroke:var(--ink-2);stroke-width:3"/><circle cx="${Ox}" cy="${Oy}" r="${S * r}" style="fill:none;stroke:var(--ink-2);stroke-width:3"/><circle cx="${Ox}" cy="${Oy}" r="2.5" style="fill:var(--muted)"/>`;
      s_ += `<line x1="20" y1="${Y(2.5 * r)}" x2="${Ox + S * r + 20}" y2="${Y(2.5 * r)}" style="stroke:var(--muted);stroke-width:1.2;stroke-dasharray:5 5"/>${text(Ox + S * r + 24, Y(2.5 * r) + 4, '5r/2', 'var(--muted)', { size: 12 })}`;
      s_ += `<circle cx="${X(ax)}" cy="${Y(h)}" r="3" style="fill:var(--ink)"/>`;
      if (trail.length > 1) s_ += `<polyline points="${trail.map(([x, y]) => X(x) + ',' + Y(y)).join(' ')}" style="fill:none;stroke:${ORA};stroke-width:1.5;stroke-dasharray:3 4"/>`;
      const p = pos(), px = X(p.x), py = Y(p.y);
      // wagon dessiné du côté intérieur de la piste (le long de la normale vers le centre)
      const cx = p.n ? px + p.n[0] * 9 : px, cy = p.n ? py - p.n[1] * 9 : py;
      s_ += `<circle cx="${cx}" cy="${cy}" r="9" style="fill:${ORA}"/>`;
      s_ += arrow(cx, cy, cx, cy + 38, RED, { w: 3 });   // poids : 38 px pour mg
      if (p.n && p.R > 0.02) { const L = Math.min(44, 38 * p.R); /* même échelle que le poids, plafonnée avant le centre ; valeur exacte dans la case */ s_ += arrow(cx, cy, cx + p.n[0] * L, cy - p.n[1] * L, BLUE, { w: 3 }); }
      svg.innerHTML = s_;
      const top = 2 * h / r - 5;
      U.q('[data-c="1"]').textContent = 'R = mg(2H/r − 5) = ' + fr(top, 1) + ' mg';
      U.q('[data-c="2"]').textContent = p.free ? '0 (décollé)' : fr(p.R, 2) + ' mg';
      U.q('[data-c="3"]').textContent = fr(p.v, 2) + ' m/s';
      let msg = `En haut, le poids et la réaction pointent tous les deux vers le centre : <b>R + mg = mv²/r</b>. Le TEC donne v² = 2g(H − 2r), d'où R = mg(2H/r − 5). Il faut R ≥ 0, donc <b>H ≥ 5r/2</b>.`;
      if (st.msg === 'fly') msg = `<b class="an-bad">Le wagon décolle</b> : la réaction est tombée à 0 avant le haut (H = ${fr(h / r, 1)} r < 2,5 r). La piste ne peut que pousser, jamais tirer : il tombe en chute libre (pointillés). ` + msg;
      else if (st.msg === 'back') msg = `<b class="an-bad">Pas assez d'élan</b> : la vitesse s'annule avant le quart de tour (H ≤ r), le wagon redescend sans décoller. ` + msg;
      else if (st.msg === 'ok') msg = `<b class="an-ok">Le tour passe</b> : H = ${fr(h / r, 1)} r ≥ 2,5 r, la réaction reste positive partout. Regarde la flèche bleue : énorme en bas (R = mg + mv²/r), minimale en haut. ` + msg;
      out.innerHTML = msg;
    }
    draw();
  };

  window.SiteAnim = {
    REG,
    mount(root) {
      (root || document).querySelectorAll('[data-anim]:not([data-anim-on])').forEach(el => {
        const f = REG[el.dataset.anim]; if (!f) return;
        el.setAttribute('data-anim-on', '1');
        let o = {}; try { o = JSON.parse(el.dataset.o || '{}'); } catch (e) { /* options illisibles : valeurs par défaut */ }
        try { f(el, o); } catch (e) { el.innerHTML = ''; console.error('SiteAnim', el.dataset.anim, e); }
      });
    }
  };

  // style commun (une seule fois)
  const css = document.createElement('style');
  css.textContent = `.anim{container-type:inline-size;margin:14px 0;padding:12px 14px 10px;border:1px solid var(--rule);border-radius:12px;background:var(--sheet-2);font:15px/1.5 var(--sans)}
.anim svg{display:block;width:100%;max-width:560px;margin:6px auto 0;touch-action:pan-y}
.anim .an-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}
.anim .an-ctl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 16px}
.anim .an-sl{display:flex;align-items:center;gap:10px;font-size:14px;color:var(--ink-2)}
.anim .an-sl input{flex:1;min-width:90px;accent-color:var(--pen);height:28px}
.anim .an-sl b{min-width:34px;text-align:right;color:var(--ink)}
.anim .an-sl i{font-style:normal;color:var(--muted);font-size:13px;margin-left:-6px}
.anim .an-out{margin:8px 0 2px;font-size:14.5px;color:var(--ink-2)}
.anim .an-title{margin:0 0 6px;font-size:15px}
.anim .an-tog .btn i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;vertical-align:0}
.anim .an-tog .btn.on{border-color:var(--pen);background:var(--pen-soft)}
.anim .an-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px}
.anim .an-cards div{background:var(--sheet);border:1px solid var(--rule);border-radius:10px;padding:6px 10px}
.anim .an-cards span{display:block;font-size:12.5px;color:var(--muted)}
.anim .an-cards b{font-size:16px}
.anim .an-ok{color:var(--ok)}.anim .an-bad{color:var(--bad)}
.anim ul{margin:6px 0 0;padding-left:20px;font-size:14.5px;color:var(--ink-2)}.anim li+li{margin-top:3px}
@container (max-width:480px){.anim svg text{font-size:15px!important}}`;   // téléphone : le dessin rétrécit, on grossit les noms pour qu'ils restent lisibles
  document.head.appendChild(css);
})();
