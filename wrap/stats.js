/* =====================================================================
   Wrap 2026 : calcul des statistiques de l'année, à partir de ce que le site garde déjà (rien n'est envoyé).
   - site.time.v1        temps actif mesuré par account.js (total par appareil, en secondes)
   - <page>.log.v1       journal d'activité (core.js, depuis le 24/11) : exercices, leçons, indices, IA, origine des erreurs
   - <page>.hist.v1      copies des sujets blancs ; <page>.path.v1 parcours ; <page>.learn.v1 leçons « Comprendre »
   - QCM maths           épreuves de la table attempts (compte connecté), sinon qcmhub.attempts.v1 de l'appareil
   API : WrapStats.collect() → Promise<S> (voir la fin de compute pour la forme de S)
   ===================================================================== */
(function () {
  'use strict';
  const ls = k => { try { const v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; } };
  const arr = v => Array.isArray(v) ? v : [];
  const Y0 = Date.parse('2026-01-01T00:00:00+01:00'), Y1 = Date.parse('2027-01-01T00:00:00+01:00');
  const inY = t => typeof t === 'number' && t >= Y0 && t < Y1;
  const H = 3600e3, MIN = 60e3, DAY = 864e5;

  // matière affichée : les pages d'une même matière (CC1 / CC2) sont regroupées
  const GROUP = {
    elec: 'Électronique analogique', el2: 'Électronique analogique', eln: 'Électronique numérique', ato: 'Atomistique',
    algo: 'Algorithmique', phys: 'Mécanique du point', meca: 'Ingénierie mécanique', ms1: 'Maths', ma2: 'Maths', maths: 'QCM de maths',
    m3: 'Maths S3', mec3: 'Méca S3', el3: 'Électronique S3', thc: 'Thermochimie', thp: 'Thermophysique', eln3: 'Traitement d\'images', alg3: 'Algorithmique S3'
  };
  const groupOf = id => GROUP[id] || ((window.SiteSubjects && SiteSubjects.get(id)) || {}).name || id;
  const PAGES = () => (window.SiteSubjects ? SiteSubjects.list : []).filter(s => s.page && !s.qcm).map(s => s.id);

  const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNum = k => { const [y, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY); };

  // Dates de tous les CC d'une page (passés compris), d'après subjects.js
  function ccDates(id) {
    const out = [];
    if (!window.SiteSubjects) return out;
    for (let n = 1; n <= 4; n++) { let x = null; try { x = SiteSubjects.slot(id, n); } catch (e) { /* ignore */ } if (!x) break; if (x.ts) out.push(x.ts); }
    return out;
  }

  // Épreuves du QCM de maths : celles du compte (table attempts) si connecté, sinon celles de l'appareil
  async function qcmAttempts() {
    const A = window.SiteAccount;
    if (A && A.user && A.client) {
      try {
        const q = A.client.from('attempts').select('id,created_at,kind,title,n,note,used_s,results').eq('user_id', A.user.id);
        const r = await Promise.race([q, new Promise((_, ko) => setTimeout(() => ko(new Error('délai')), 9000))]);
        if (!r.error && Array.isArray(r.data)) return r.data.map(x => ({ id: x.id, at: Date.parse(x.created_at), kind: x.kind, title: x.title, N: x.n, note: +x.note, used: x.used_s || 0, results: x.results || [] })).filter(a => inY(a.at));
      } catch (e) { /* hors ligne : on prend l'appareil */ }
      const own = ls('qcmhub.owner.v1');
      if (own && own !== A.user.id) return [];
    }
    return arr(ls('qcmhub.attempts.v1')).filter(a => a && inY(a.at));
  }

  // Nom d'une compétence, lu dans la page de la matière ({ id: 'k', …, name: '…' })
  async function skillName(id, k) {
    const s = window.SiteSubjects && SiteSubjects.get(id);
    if (!s || !s.page) return null;
    try {
      const html = await Promise.race([fetch('../' + s.page).then(r => r.ok ? r.text() : ''), new Promise(ok => setTimeout(() => ok(''), 6000))]);
      const m = html.match(new RegExp(`id:\\s*'${k.replace(/[^\w-]/g, '')}'[^\\n]*?name:\\s*'((?:[^'\\\\]|\\\\.)*)'`));
      return m ? m[1].replace(/\\'/g, '\'') : null;
    } catch (e) { return null; }
  }

  // Temps passé d'après le journal : écart entre deux événements, plafonné (on ne compte pas une page oubliée ouverte)
  function segments(id, log) {
    const L = log.slice().sort((a, b) => a.t - b.t), seg = [];
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1];
      if (a.e === 'hide') continue;
      const cap = a.e === 'blanc' ? 3 * H : a.e === 'go' ? 20 * MIN : 8 * MIN;
      const ms = Math.min(b.t - a.t, cap);
      if (ms > 0) seg.push({ t: a.t, id, ms });
    }
    return seg;
  }

  function compute(qcm) {
    const ids = PAGES();
    const pages = ids.map(id => ({
      id,
      log: arr(ls(id + '.log.v1')).filter(e => e && inY(e.t)),
      hist: arr(ls(id + '.hist.v1')).filter(r => r && (!window.SiteSubjects || SiteSubjects.realCopy(r))).map(r => Object.assign({}, r, { ts: r.ts || r.at || r.t || 0 })).filter(r => inY(r.ts)),
      path: ls(id + '.path.v1'),
      learn: ls(id + '.learn.v1')
    }));

    /* ---------- Morceaux de temps : { t, id, ms } ---------- */
    const SEG = [];
    pages.forEach(p => {
      SEG.push(...segments(p.id, p.log));
      // copies d'avant le journal : leur durée
      const first = p.log.length ? Math.min(...p.log.map(e => e.t)) : Infinity;
      p.hist.filter(r => r.ts < first && r.dur > 0).forEach(r => SEG.push({ t: r.ts - r.dur * 1000, id: p.id, ms: Math.min(r.dur, 4 * 3600) * 1000 }));
    });
    qcm.forEach(a => { const ms = Math.min(+a.used || 0, 4 * 3600) * 1000; if (ms > 0) SEG.push({ t: a.at - ms, id: 'maths', ms }); });
    const est = SEG.reduce((s, x) => s + x.ms, 0);
    const meas = Object.values((ls('site.time.v1') || {}).dv || {}).reduce((s, x) => s + (+x || 0), 0) * 1000;
    const total = Math.max(meas, est);

    /* ---------- Événements (heures, jours) ---------- */
    const EV = [];
    pages.forEach(p => p.log.forEach(e => { if (e.e !== 'hide' && e.e !== 'show') EV.push({ t: e.t, id: p.id, e: e.e }); }));
    pages.forEach(p => { const first = p.log.length ? Math.min(...p.log.map(e => e.t)) : Infinity; p.hist.filter(r => r.ts < first).forEach(r => EV.push({ t: r.ts, id: p.id, e: 'copie' })); });
    qcm.forEach(a => EV.push({ t: a.at, id: 'maths', e: 'qcm' }));
    EV.sort((a, b) => a.t - b.t);

    /* ---------- Matières ---------- */
    const byG = new Map();
    const addG = (id, k, v) => { const g = groupOf(id); const o = byG.get(g) || { name: g, ms: 0, n: 0 }; o[k] += v; byG.set(g, o); };
    SEG.forEach(x => addG(x.id, 'ms', x.ms));
    pages.forEach(p => {
      const nEx = p.log.filter(e => e.e === 'ex').length, pn = (p.path && +p.path.n) || 0;
      if (nEx || pn) addG(p.id, 'n', Math.max(nEx, pn));
      if (p.hist.length) addG(p.id, 'n', p.hist.length * 5);
    });
    qcm.forEach(a => addG('maths', 'n', arr(a.results).filter(r => !r.skip).length));
    const useMs = est > 0;
    // une matière juste ouverte pour voir ne compte pas : 10 min de révision au moins (ou 3 exercices sans journal)
    const groups = [...byG.values()].filter(g => useMs ? g.ms >= 10 * MIN : g.n >= 3);
    const gTot = groups.reduce((s, g) => s + (useMs ? g.ms : g.n), 0);
    groups.forEach(g => { g.share = gTot ? (useMs ? g.ms : g.n) / gTot : 0; });
    groups.sort((a, b) => b.share - a.share);

    /* ---------- Volume ---------- */
    const exLog = pages.flatMap(p => p.log.filter(e => e.e === 'ex').map(e => Object.assign({ pid: p.id }, e)));
    const pathN = pages.reduce((s, p) => s + ((p.path && +p.path.n) || 0), 0);
    const ex = Math.max(exLog.length, pathN + exLog.filter(e => e.m === 'free').length);
    const qcmQ = qcm.reduce((s, a) => s + arr(a.results).filter(r => !r.skip).length, 0);
    const lessons = pages.reduce((s, p) => {
      const done = new Set(Object.keys((p.learn && typeof p.learn === 'object') ? p.learn : {}).filter(k => p.learn[k] && p.learn[k].done));
      p.log.forEach(e => { if (e.e === 'les' && e.a === 'done') done.add(e.k); });
      return s + done.size;
    }, 0);
    const copies = pages.reduce((s, p) => s + p.hist.length, 0);
    const skills = pages.reduce((s, p) => s + Object.values((p.path && p.path.sk) || {}).filter(x => x && (x.ever || x.m >= 75)).length, 0);
    const firstTry = exLog.length ? exLog.filter(e => e.r === 1).length / exLog.length : 0;

    /* ---------- Erreur signature ---------- */
    const why = { calc: 0, meth: 0, mix: 0, idee: 0 };
    pages.forEach(p => {
      const last = new Map();
      p.log.forEach(e => { if (e.e === 'why') last.set(e.k + '|' + e.s, e.v); });
      last.forEach(v => { if (why[v] != null) why[v]++; });
    });
    const annotated = new Set(pages.flatMap(p => p.log.filter(e => e.e === 'why' && e.v).map(e => p.id + '|' + e.k + '|' + e.s)));
    const data = { presque: 0, sure: 0, peek: 0 };
    exLog.forEach(e => {
      if (e.r >= 1 || annotated.has(e.pid + '|' + e.k + '|' + e.s)) return;
      if (e.pk) data.peek++;
      else if (e.r >= .5) data.presque++;
    });
    let qWrong = 0;
    qcm.forEach(a => arr(a.results).forEach(r => {
      if (r.skip || r.status === 'juste') return;
      qWrong++;
      if (r.slip) why.calc++;
      else if (r.why && why[r.why] != null) why[r.why]++;
      else if (r.conf === 's') data.sure++;
      else if (r.status === 'partiel') data.presque++;
    }));
    const annTot = why.calc + why.meth + why.mix + why.idee;
    const errTot = exLog.filter(e => e.r < 1).length + qWrong;
    let error = null;
    if (annTot >= 3) {
      const k = Object.keys(why).sort((a, b) => why[b] - why[a])[0];
      error = { k, n: why[k], pool: annTot, annotated: true, why };
    } else {
      const k = Object.keys(data).sort((a, b) => data[b] - data[a])[0];
      if (data[k] >= 3) error = { k, n: data[k], pool: Math.max(errTot, data[k]), annotated: false };
    }
    if (!error && ex + qcmQ >= 15 && errTot <= 2) error = { k: 'none', n: errTot, pool: ex + qcmQ };

    /* ---------- Boss final ---------- */
    let boss = null;
    pages.forEach(p => Object.entries((p.path && p.path.sk) || {}).forEach(([k, s]) => {
      if (!s) return;
      const fails = Math.max(0, (+s.n || 0) - (+s.ok || 0));
      if (fails >= 2 && (!boss || fails > boss.fails)) boss = { id: p.id, k, fails, n: +s.n || 0, ok: !!(s.ever || s.m >= 75), group: groupOf(p.id) };
    }));
    if (!boss) {
      const th = new Map();
      qcm.forEach(a => arr(a.results).forEach(r => { if (!r.skip && r.status !== 'juste' && r.theme) th.set(r.theme, (th.get(r.theme) || 0) + 1); }));
      const best = [...th.entries()].sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] >= 3) boss = { qcm: true, name: best[0], fails: best[1], group: 'QCM de maths' };
    }

    /* ---------- Heures et jours ---------- */
    const hours = Array(24).fill(0), wd = Array(7).fill(0);
    SEG.forEach(x => { const d = new Date(x.t); hours[d.getHours()] += x.ms; wd[d.getDay()] += x.ms; });
    if (!est) EV.forEach(e => { const d = new Date(e.t); hours[d.getHours()]++; wd[d.getDay()]++; });
    const hTot = hours.reduce((s, x) => s + x, 0);
    const peak = hTot ? hours.indexOf(Math.max(...hours)) : null;
    const night = hTot ? [22, 23, 0, 1, 2, 3, 4].reduce((s, h) => s + hours[h], 0) / hTot : 0;
    const favDay = hTot ? wd.indexOf(Math.max(...wd)) : null;
    // séance la plus tardive (après 22 h, jusqu'à 5 h du matin), sinon la plus matinale (avant 8 h)
    const late = t => { const d = new Date(t), h = d.getHours(); return (h < 5 ? h + 24 : h) * 60 + d.getMinutes(); };
    const work = EV.filter(e => e.e !== 'open');
    let latest = null, earliest = null;
    work.forEach(e => {
      const v = late(e.t);
      if (v >= 22 * 60 && (!latest || v > late(latest.t))) latest = e;
      if (v >= 5 * 60 && v < 8 * 60 && (!earliest || v < late(earliest.t))) earliest = e;
    });

    /* ---------- Jours actifs, série, plus grosse journée ---------- */
    const dayMs = new Map(), dayEx = new Map();
    SEG.forEach(x => { const k = dayKey(x.t); dayMs.set(k, (dayMs.get(k) || 0) + x.ms); });
    EV.forEach(e => { const k = dayKey(e.t); if (!dayMs.has(k)) dayMs.set(k, 0); });
    exLog.forEach(e => { const k = dayKey(e.t); dayEx.set(k, (dayEx.get(k) || 0) + 1); });
    qcm.forEach(a => { const k = dayKey(a.at); dayEx.set(k, (dayEx.get(k) || 0) + arr(a.results).filter(r => !r.skip).length); });
    const days = [...dayMs.keys()].sort();
    let streak = 0, sFrom = null, sTo = null, run = 0, runFrom = null, prev = null;
    days.forEach(k => {
      const n = dayNum(k);
      if (prev != null && n === prev + 1) run++; else { run = 1; runFrom = k; }
      if (run > streak) { streak = run; sFrom = runFrom; sTo = k; }
      prev = n;
    });
    let bigDay = null;
    days.forEach(k => { const ms = dayMs.get(k) || 0, n = dayEx.get(k) || 0; if (!bigDay || ms > bigDay.ms || (ms === bigDay.ms && n > bigDay.n)) bigDay = { k, ms, n }; });

    /* ---------- Veille de CC : travail fait dans les 48 h avant un CC de la même matière ---------- */
    const CCS = {};
    [...ids, 'maths'].forEach(id => { CCS[id] = ccDates(id); });
    let lmMs = 0, ccMs = 0;
    const eve = new Map();   // « id|ts du CC » → temps passé dans les 24 h avant
    SEG.forEach(x => {
      const cc = CCS[x.id] || []; if (!cc.length) return;
      ccMs += x.ms;
      const t = x.t + x.ms / 2;
      if (cc.some(c => c > t && c - t <= 48 * H)) lmMs += x.ms;
      cc.forEach(c => { if (c > t && c - t <= 24 * H) { const k = groupOf(x.id) + '|' + c; eve.set(k, (eve.get(k) || 0) + x.ms); } });
    });
    const eveBest = [...eve.entries()].sort((a, b) => b[1] - a[1])[0];
    const lm = ccMs >= 30 * MIN ? { share: lmMs / ccMs, eve: eveBest ? { group: eveBest[0].split('|')[0], ts: +eveBest[0].split('|')[1], ms: eveBest[1] } : null } : null;

    /* ---------- Copies ---------- */
    const allCopies = pages.flatMap(p => p.hist.filter(r => typeof r.note === 'number' || !isNaN(+r.note)).map(r => ({ id: p.id, group: groupOf(p.id), note: +r.note, ts: r.ts })));
    const best = allCopies.slice().sort((a, b) => b.note - a.note || a.ts - b.ts)[0] || null;
    let climb = null;
    pages.forEach(p => {
      const H2 = p.hist.slice().sort((a, b) => a.ts - b.ts);
      if (H2.length < 2) return;
      const d = +H2[H2.length - 1].note - +H2[0].note;
      if (d >= 1 && (!climb || d > climb.d)) climb = { d, from: +H2[0].note, to: +H2[H2.length - 1].note, group: groupOf(p.id) };
    });
    const qBest = qcm.filter(a => (a.N || arr(a.results).length) >= 10).sort((a, b) => b.note - a.note)[0];

    /* ---------- Indices et IA ---------- */
    const hints = pages.reduce((s, p) => s + p.log.filter(e => e.e === 'hint').length, 0);
    const ai = pages.reduce((s, p) => s + p.log.filter(e => e.e === 'ai').length, 0);

    const firstT = EV.length ? EV[0].t : null;
    const any = total > 0 || ex > 0 || qcmQ > 0 || copies > 0 || lessons > 0;
    return {
      any, total, meas, est,
      groups, top: groups[0] || null,
      ex, qcmQ, qcmN: qcm.length, lessons, copies, skills, firstTry, exLog: exLog.length,
      error, boss,
      hours, peak, night, favDay, latest, earliest,
      days: days.length, streak, sFrom, sTo, bigDay, dayMs, firstT,
      lm,
      best, climb, qBest: qBest ? { note: +qBest.note, N: qBest.N || arr(qBest.results).length, ts: qBest.at } : null,
      hints, ai
    };
  }

  async function collect() {
    const qcm = await qcmAttempts();
    const S = compute(qcm);
    if (S.boss && !S.boss.qcm) S.boss.name = await skillName(S.boss.id, S.boss.k);
    return S;
  }

  window.WrapStats = { collect, groupOf };
})();
