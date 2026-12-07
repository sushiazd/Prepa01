/* =====================================================================
   Moteur commun des pages de révision à parcours (ato, algo, elec2, phys, meca, maths-s1, maths-s1-analyse).
   Une nouveauté codée ici arrive dans les 7 matières d'un coup ; chaque page garde ses exercices
   (GEN, check, itemHTML…), son cours et ses écrans.
   Usage, en haut du script de la page :
     const E = SiteCore({ id: 'ato', DUR: 3600, …données et écrans de la page… });
     const { $, esc, ls, pst, startEx, … } = E;
   et à la fin : E.start();
   La page passe ses données par des accesseurs (get SK() { return SK; }) : elles ne sont lues qu'à
   l'usage, donc la page peut les déclarer après l'appel. CUR (exercice affiché), EXAM (sujet blanc) et
   VIEW (onglet) restent des variables de la page, lues et modifiées par le moteur via get / set.
   ===================================================================== */
(function () {
  'use strict';
  /* =====================================================================
     Maîtrise d'une compétence, avec l'oubli. Utilisé par SiteCore (7 matières) et par la page d'élec.
     - niveau s.m (0 à 100) : monte avec les exercices réussis, baisse avec les ratés. Un sans-faute rapporte
       +25 (+35 si le précédent était aussi parfait), un exercice à moitié juste +10, un raté −15 ; en révision
       +20 / +5 / −20 ; une erreur de calcul annotée ne change rien.
     - mémoire s.S (en jours) : combien de temps la compétence tient. 1 jour au départ. Un sans-faute après une
       pause la multiplie (d'autant plus que la pause était longue) ; refaire juste après, le même jour, ne
       l'allonge presque pas ; un raté la divise par 2.
     - maîtrise affichée = niveau × rétention, avec rétention = 1 / (1 + jours sans pratique / (9 S)) : elle baisse
       chaque jour sans pratique (courbe d'oubli, comme dans les logiciels de répétition espacée). Un exercice
       repart de cette maîtrise baissée, pas du niveau d'origine.
     - compétence validée (la suivante se débloque) quand le niveau atteint 75, soit 3 sans-faute, et seulement
       après un sans-faute au niveau 3 (d = 2, le niveau du CC) : tant que ce n'est pas fait, le niveau plafonne à
       74. Le niveau de l'exercice suit la maîtrise (level) : niveau 1 sous 20, niveau 2 sous 50, niveau 3 au-delà,
       donc un parcours sans faute fait un exercice de chaque niveau (1, 2, 3). Elle reste validée, mais revient en
       révision dès que sa maîtrise passe sous 60 %.
     ===================================================================== */
  window.SiteMastery = (function () {
    const VAL = 75, REV = 60, DAY = 864e5, TOP = 2;
    const S0 = s => s.S || (s.ever ? 3 : 1);   // anciennes données : pas encore de mémoire enregistrée
    const ret = (s, now = Date.now()) => s.last ? 1 / (1 + Math.max(0, now - s.last) / DAY / (9 * S0(s))) : 1;
    const eff = (s, now) => Math.min(100, s.m || 0) * ret(s, now);
    const isVal = s => !!s.ever || (s.m || 0) >= VAL;
    const due = (s, now) => isVal(s) && eff(s, now) < REV;
    // niveau de l'exercice (0, 1, 2 = niveaux 1, 2, 3) selon la maîtrise
    const level = (s, now) => eff(s, now) < 20 ? 0 : eff(s, now) < 50 ? 1 : 2;   // marge pour l'oubli : 25 → niveau 2, 60 → niveau 3, même un jour après
    // jours avant que la maîtrise ne passe sous 80 % du niveau : rétention 0,8 au bout de 2,25 S jours
    const holds = s => 2.25 * S0(s);
    // plafond du niveau selon la mémoire : 80 % tant que la compétence n'a tenu qu'un jour, 100 % seulement quand
    // elle tient une semaine (révisions réussies espacées) ; on ne « maîtrise » pas à 100 % ce qu'on a vu aujourd'hui
    const cap = S => Math.min(100, 80 + 20 * Math.max(0, Math.log2(S)) / 3);
    function gain(F) {
      const r = F.r;
      if (F.why === 'calc' && r < 1) return 0;
      return F.review ? (r === 1 ? 20 : r >= .5 ? 5 : -20) : r === 1 ? (F.st0 >= 1 ? 35 : 25) : r >= .5 ? 10 : -15;
    }
    // état avant l'exercice, pour pouvoir recalculer si l'élève annote ensuite l'origine de son erreur ; d : niveau
    // de l'exercice (sans d, ancienne règle : pas d'exigence de niveau 3)
    const before = (s, r, review, now = Date.now(), d) => ({ r, review, d, m0: Math.min(100, s.m || 0), base: eff(s, now), S: S0(s), last: s.last || 0, ko0: s.ko || 0, st0: s.st || 0, was: isVal(s), why: null, now });
    function apply(s, F) {
      const gap = F.last ? (F.now - F.last) / DAY : 0, calc = F.why === 'calc' && F.r < 1;
      let S = F.S;
      if (calc || !F.last) S = F.S;
      else if (F.r === 1) S = F.S * (gap < 0.5 ? 1.1 : 1.6 + 1.2 * Math.min(gap / F.S, 1.5));
      else if (F.r >= .5) S = F.S * (gap < 0.5 ? 1 : 1.2);
      else S = Math.max(0.5, F.S * 0.5);
      s.S = Math.round(S * 100) / 100;
      s.m = Math.max(0, Math.min(cap(s.S), F.base + gain(F)));
      // pas encore validée : il faut un sans-faute au niveau 3 pour passer le seuil
      if (!F.was && F.d != null && !(F.r === 1 && F.d >= TOP)) s.m = Math.min(s.m, VAL - 1);
      s.last = F.now;
      if (s.m >= VAL) s.ever = true;
    }
    // texte court : quand revoir
    function when(s, now = Date.now()) {
      if (!s.last) return '';
      if (due(s, now)) return 'à revoir';
      const left = s.last + holds(s) * DAY - now;
      return left <= DAY ? 'baisse, à revoir bientôt' : `tient encore ~${Math.round(left / DAY)} j`;
    }
    // ligne sous le résultat d'un exercice : maîtrise avant → après, oubli depuis la dernière séance, durée de mémoire
    function memText(s, F) {
      const pct = x => Math.round(x) + ' %', days = F.last ? (F.now - F.last) / DAY : 0, h = holds(s);
      const lost = F.m0 - F.base >= 2 ? ` (elle était à ${pct(F.m0)} il y a ${days < 1.5 ? '1 jour' : Math.round(days) + ' jours'} : l'oubli l'avait fait baisser)` : '';
      const top = s.m >= cap(S0(s)) - 0.5 && cap(S0(s)) < 100 ? ` Plafond actuel ${pct(cap(S0(s)))} : pour aller plus haut, réussis-la à nouveau dans quelques jours.` : '';
      return `Maîtrise : ${pct(F.base)} → <b>${pct(s.m)}</b>${lost} · tient environ ${h < 1.5 ? '1 jour' : Math.round(h) + ' jours'} sans pratique, puis baisse.${top}`;
    }
    return { VAL, REV, DAY, TOP, ret, eff, isVal, due, level, holds, cap, gain, before, apply, when, memText, S0 };
  })();

  /* =====================================================================
     Leçons « Comprendre » : moteur autonome, utilisé par SiteCore (7 matières) et par la page d'élec.
     Avant les exercices d'une compétence : l'idée (le pourquoi, une image concrète ou physique), étape par étape.
     Une étape peut s'ouvrir par « Devine d'abord » (guess : une prédiction sur ce qui va être expliqué, non notée,
     même au hasard) ; l'explication arrive ensuite et répond à la prédiction ; une petite vérification non notée
     (ask) la ferme. Données : LEARN = { compétence: { title, meth, steps: [{ h, guess?, body, ask? }] } }, guess et
     ask = { q, items, why }. meth = ce qu'il faut reconnaître dans l'énoncé et la méthode (sert aussi d'indice).
     o = { id, LEARN(), SK(), CH(), kit() → { itemHTML, check (synchrone), valOf, fbHTML?, answer? }, typeset?,
           onLearn(k, bouton) → true si la page gère le clic (bouton « Comprendre » d'un exercice), onDone(k)?,
           listHost() → hôte de l'onglet Cours, onClose() → réaffiche l'onglet Cours }
     Progression <id>.learn.v1 : { compétence: { i: étape atteinte, done: date } }, synchronisée (account.js).
     ===================================================================== */
  /* ---------- Journal d'activité : <id>.log.v1 ----------
     Tout ce que l'élève fait sur une page de CC, dans l'ordre, pour que le bilan puisse dire ce qui a été
     travaillé et quand (synchronisé sur le compte par account.js, fusion par identifiant). Un événement :
     { id, t (ms), e, … } avec e =
       open / show / hide        page ouverte, onglet revenu au premier plan, quitté (temps actif = show → hide)
       tab   v                   onglet de la page (home, path, cours, exos, blanc)
       go    k d s m             exercice affiché (compétence, niveau, graine, path|free) ; rv révision, pr test d'entrée
       ex    k d s m r f h pk ms a   exercice fini : r part juste du premier coup, f score par question, h indices,
                                 pk correction ouverte avant la fin, ms durée, a réponses tapées
       why   k v                 origine de l'erreur donnée par l'élève (calc, meth, mix, idee)
       hint  k n                 indice demandé
       les   k a i ok n          leçon « Comprendre » : a = open | step | guess | noidea | check | done | skip,
                                 i étape, ok/n questions justes sur le total
       blanc s cc                sujet blanc commencé ; copie : s note dur cc (copie rendue)
     L'exercice se reconstruit à l'identique avec build(k, d, s) de la page. */
  window.SiteLog = (function () {
    const MAX = 2500, cut = v => typeof v === 'string' && v.length > 300 ? v.slice(0, 300) + '…' : v;
    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    function add(id, ev) {
      if (!id) return;
      const K = id + '.log.v1';
      let L; try { L = JSON.parse(localStorage.getItem(K) || '[]'); } catch (e) { L = []; }
      if (!Array.isArray(L)) L = [];
      L.push(Object.assign({ id: uid(), t: Date.now() }, ev));
      if (L.length > MAX) L.splice(0, L.length - MAX);
      try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) { return; }
      if (window.SiteAccount) SiteAccount.touch(K);
    }
    // réponses tapées, raccourcies (le code d'algo peut être long)
    const answers = A => { const o = {}; Object.keys(A || {}).forEach(k => { const v = A[k]; if (v !== '' && v != null) o[k.slice(k.lastIndexOf('-') + 1)] = cut(typeof v === 'string' ? v : JSON.stringify(v)); }); return o; };
    // arrivée sur la page, puis premier plan / arrière-plan : de quoi compter le temps vraiment passé
    function watch(id) {
      let cc; try { cc = window.SiteSubjects && SiteSubjects.ccNum ? SiteSubjects.ccNum(id) : undefined; } catch (e) { /* ignore */ }
      add(id, { e: 'open', cc, at: location.pathname.split('/').filter(Boolean).pop() });
      let vis = true;
      const on = v => { if (v === vis) return; vis = v; add(id, { e: v ? 'show' : 'hide' }); };
      document.addEventListener('visibilitychange', () => on(document.visibilityState === 'visible'));
      window.addEventListener('pagehide', () => on(false));
    }
    return { add, answers, watch };
  })();

  /* ---------- Bouton « Demander à l'IA » (gemini.js gère le clic et le panneau) ----------
     Seulement là où l'aide a du sens : exercices du parcours et des exos, leçons « Comprendre ». Jamais dans les
     sujets blancs, annales, tests de positionnement : là on mesure son vrai niveau. Dans un exercice pas encore
     fini, l'aide de l'IA compte comme un indice (une réponse juste vaut 3/4, pas de validation d'office). */
  window.SiteAIBtn = (cls = 'btn btn-ghost') => `<button type="button" class="${cls} gem-ask" data-gem-ask title="Gemini t'explique ce bloc sans te donner la réponse. Avant d'avoir fini l'exercice, ça compte comme un indice."><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#7c6cf2" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>Demander à l'IA</button>`;

  window.SiteLessons = function (o) {
    const $ = (s, r = document) => r.querySelector(s);
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const ls = {
      get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } if (window.SiteAccount) SiteAccount.touch(k); }
    };
    const toast = t => { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 3500); };
    const PILL = { ok: '<span class="pill ok">Juste</span>', bad: '<span class="pill bad">Faux</span>', err: '<span class="pill bad">Illisible</span>', sign: '<span class="pill bad">Au signe près</span>' };
    const plain = h => { const d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h); return d.textContent.trim(); };
    const LK = o.id + '.learn.v1';
    const LEARN = () => o.LEARN() || {};
    const kit = () => o.kit();
    const lstate = () => ls.get(LK, {}) || {};
    const learned = k => !!(lstate()[k] || {}).done;
    const has = k => !!LEARN()[k];
    let LES = null;   // { id, i, host, back, g: {i: true}, checked: {i: true}, ans: {} }
    const items = (k, i, part) => { const b = LEARN()[k].steps[i][part]; return b ? b.items.map((it, j) => Object.assign({ id: `L-${k}-${i}-${part[0]}${j}` }, it)) : []; };
    function answer(it) {
      const a = kit().answer ? kit().answer(it) : null;
      if (a != null && a !== '') return String(a);
      if (it.type === 'choice') { const c = (it.opts || []).find(x => String(x.v) === String(it.ans)); return c ? plain(c.t) : String(it.ans); }
      if (typeof it.val === 'number') return String(+it.val.toPrecision(6)).replace('.', ',') + (it.unit ? ' ' + it.unit : '');
      return it.ans != null ? String(it.ans) : it.val != null ? String(it.val) : '';
    }
    function fb(it) {
      const K = kit(), r = K.check(it, K.valOf(LES.host, it.id)), el = $(`.it[data-id="${it.id}"] .fb`, LES.host);
      if (el) el.innerHTML = (r.st === 'empty' ? '' : K.fbHTML ? K.fbHTML(r) : (PILL[r.st] || '') + (r.msg ? ' <span>' + esc(r.msg) + '</span>' : '')) + (r.st !== 'ok' ? ` <span class="fine">→ réponse : ${esc(answer(it))}</span>` : '');
      return r;
    }
    function open(host, k, back) {
      const S = lstate()[k] || {};
      LES = { id: k, i: S.done ? 0 : Math.min(S.i || 0, LEARN()[k].steps.length - 1), host, back, g: {}, checked: {}, ans: {} };
      SiteLog.add(o.id, { e: 'les', k, a: 'open', i: LES.i, n: LEARN()[k].steps.length });
      render();
    }
    function render() {
      const { id: k, i, host } = LES, L = LEARN()[k], st = L.steps[i], N = L.steps.length, sk = o.SK().find(x => x.id === k), last = i === N - 1;
      const guessed = !st.guess || !!LES.g[i], seen = !!LES.checked[i];
      const box = (part, b, done, btns) => `<div class="lask${part === 'guess' ? ' lguess' : ''}"><p class="ltag">${part === 'guess' ? 'Devine d\'abord' : 'Vérifie'}</p><p class="lq">${b.q}</p>
        <div class="items">${items(k, i, part).map(it => kit().itemHTML(it, it.id, LES.ans[it.id] || '')).join('')}</div>
        ${done ? (b.why ? `<div class="lwhy">${b.why}</div>` : '') : `<div class="row" style="margin-top:12px">${btns}</div>`}</div>`;
      host.innerHTML = `<div class="strip"><span class="tag-learn">Comprendre</span><span class="fine">${esc(o.CH()[sk.ch])}</span><b>${esc(sk.name)}</b><span class="sp" style="flex:1"></span><span class="ldots" aria-label="étape ${i + 1} sur ${N}">${L.steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span><span class="fine">${i + 1}/${N}</span></div>
        <article class="card learn"><p class="eyebrow">${esc(L.title)}</p><h2>${st.h}</h2>
          ${st.guess ? box('guess', st.guess, guessed, '<button type="button" class="btn btn-primary" data-lact="guess">Je propose</button><button type="button" class="btn btn-ghost" data-lact="noidea">Aucune idée</button><span class="fine">Pas noté : essaie avant l\'explication, même au hasard. C\'est ce qui la fait retenir.</span>') : ''}
          ${guessed ? `<div class="lbody">${st.body}</div>${st.ask ? box('ask', st.ask, seen, '<button type="button" class="btn" data-lact="check">Vérifier</button><span class="fine">Pas noté : c\'est pour voir si l\'idée est passée.</span>') : ''}` : ''}
          <div class="row lnav">${i ? '<button type="button" class="btn btn-ghost" data-lact="prev">← Précédent</button>' : ''}${window.SiteAIBtn()}<span class="sp" style="flex:1"></span>
            ${last ? '' : '<button type="button" class="btn btn-ghost" data-lact="end">Passer la leçon</button>'}
            <button type="button" class="btn btn-primary" data-lact="next"${!guessed || (st.ask && !seen) ? ' disabled title="Réponds d\'abord à la question"' : ''}>${last ? (LES.back.label || 'J\'ai compris : aux exercices') + ' →' : 'Suivant →'}</button></div></article>`;
      if (st.guess && guessed) items(k, i, 'guess').forEach(fb);
      if (seen) items(k, i, 'ask').forEach(fb);
      if (o.typeset) o.typeset(host);
      if (window.SiteAnim) SiteAnim.mount(host);   // animations interactives (anim.js) : <div data-anim="…"> dans la leçon
    }
    function act(a) {
      if (!LES) return;
      const k = LES.id, N = LEARN()[k].steps.length;
      if (a === 'guess' || a === 'noidea' || a === 'check') {
        const part = a === 'check' ? 'ask' : 'guess', its = items(k, LES.i, part);
        its.forEach(it => { LES.ans[it.id] = kit().valOf(LES.host, it.id); });
        if (a !== 'noidea' && its.some(it => kit().check(it, LES.ans[it.id]).st === 'empty')) { toast(part === 'guess' ? 'Propose une réponse (ou clique sur « Aucune idée »).' : 'Réponds à la question avant de vérifier.'); return; }
        if (a === 'noidea') its.forEach(it => { LES.ans[it.id] = ''; });
        SiteLog.add(o.id, { e: 'les', k, a, i: LES.i, ok: its.filter(it => kit().check(it, LES.ans[it.id]).st === 'ok').length, n: its.length, ans: SiteLog.answers(LES.ans && Object.fromEntries(its.map(it => [it.id, LES.ans[it.id]]))) });
        if (part === 'ask') LES.checked[LES.i] = true; else LES.g[LES.i] = true;
        render();
        const tgt = $(part === 'ask' ? '.lask:not(.lguess) .lwhy' : '.lbody', LES.host);
        if (tgt) tgt.scrollIntoView({ behavior: 'smooth', block: part === 'ask' ? 'nearest' : 'start' });
        return;
      }
      const S = lstate();
      if (a === 'prev') LES.i = Math.max(0, LES.i - 1);
      else if (a === 'next' && LES.i < N - 1) LES.i++;
      else {
        SiteLog.add(o.id, { e: 'les', k, a: a === 'end' ? 'skip' : 'done', i: LES.i });
        S[k] = { i: 0, done: Date.now() }; ls.set(LK, S);
        if (o.onDone) o.onDone(k);
        const back = LES.back; LES = null; back(); return;
      }
      if (!(S[k] || {}).done) { S[k] = { i: Math.max(LES.i, (S[k] || {}).i || 0) }; ls.set(LK, S); }
      if (a === 'next') SiteLog.add(o.id, { e: 'les', k, a: 'step', i: LES.i });
      render();
      LES.host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // question de la leçon affichée (ids « L-… ») : pour l'aperçu de saisie de la page
    const item = qid => LES ? items(LES.id, LES.i, 'guess').concat(items(LES.id, LES.i, 'ask')).find(x => x.id === qid) || null : null;
    const button = (k, cls = 'btn btn-ghost') => has(k) ? `<button type="button" class="${cls}" data-learn="${k}">Comprendre</button>` : '';
    // carte de l'onglet Cours : toutes les leçons, par chapitre (la page met un hôte pour la leçon ouverte)
    function list() {
      const ks = o.SK().filter(k => has(k.id));
      if (!ks.length) return '';
      const nd = ks.filter(k => learned(k.id)).length;
      return `<section class="card"><h2>Les leçons « Comprendre »</h2><p class="sub">Le cours expliqué pour de vrai : d'où viennent les formules, ce qui se passe physiquement, pourquoi la méthode marche. À chaque étape, tu devines d'abord, l'explication arrive, puis une petite question sans enjeu. Les mêmes leçons ouvrent chaque compétence du parcours. ${nd}/${ks.length} finies.</p>
        ${o.CH().map((c, ci) => { const l = ks.filter(k => k.ch === ci); return l.length ? `<p class="fine" style="margin-top:12px">${ci + 1}. ${esc(c)}</p><div class="llist">${l.map(k => `<button type="button" class="btn${learned(k.id) ? '' : ' btn-primary'}" data-learn="${k.id}">${learned(k.id) ? '✓ ' : ''}${esc(LEARN()[k.id].title)}</button>`).join('')}</div>` : ''; }).join('')}</section>`;
    }
    document.addEventListener('click', e => {
      const la = e.target.closest('[data-lact]');
      if (la) { if (!la.disabled) act(la.dataset.lact); return; }
      const le = e.target.closest('[data-learn]'); if (!le || !has(le.dataset.learn)) return;
      const k = le.dataset.learn;
      if (o.onLearn && o.onLearn(k, le)) return;
      const host = o.listHost(); if (!host) return;
      const back = () => { LES = null; o.onClose(); window.scrollTo(0, 0); };
      back.label = 'Fermer la leçon';
      open(host, k, back);
      host.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.addEventListener('siteai', e => { const b = e.detail && e.detail.block; if (LES && b && LES.host.contains(b)) SiteLog.add(o.id, { e: 'ai', k: LES.id, a: 'les', i: LES.i }); });
    // Entrée dans une leçon : propose (devine) ou vérifie, sans déclencher la vérification de l'exercice de la page
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !LES || !e.target.closest || !e.target.closest('.learn') || e.target.tagName === 'TEXTAREA') return;
      e.preventDefault(); e.stopPropagation();
      const st = LEARN()[LES.id].steps[LES.i];
      act(st.guess && !LES.g[LES.i] ? 'guess' : 'check');
    }, true);
    return { has, learned, open, item, button, list, meth: k => (LEARN()[k] || {}).meth || '', active: () => !!LES };
  };

  /* ---------- IA du site pour les copies (fonction Supabase explain) ----------
     Partagé par SiteCore et les pages à moteur propre (elec) :
     - call(body, { signal, onText }) : POST à explain avec le jeton du compte, réponse lue en flux ; renvoie le texte.
       Erreurs : code 'login' (pas connecté), 'quota' (limite du jour), sinon message lisible.
     - findJSON(texte) : le dernier objet JSON qui contient « parts » (balises ===PREPA01_START=== tolérées).
     - Vérification d'une copie rendue (mode 'review') : reviewPrompt({ name, dur, note, rules, perItem, parts }) où
       parts = [{ title, pts, qs: [{ title, q, corr, items: [{ label, exp, got, st, pts? }] }] }] (q et corr en HTML) ;
       normalize(objet, parts) → { note, general, parts: [{ idx, t, max, pts, agree, check, hint, explain, advice }] } ;
       partHTML(p, hidden) (remarques sous le titre d'une partie ; hidden : corrigé encore masqué, l'explication
       qui donne la réponse reste repliée) et sumHTML(état, rev, note du site). */
  window.SiteAIReview = (function () {
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmtP = x => String(Math.round(x * 100) / 100).replace('.', ',');
    // texte lisible d'un morceau de HTML (énoncés, corrigés) : schémas signalés, TeX gardé tel quel
    const toText = h => {
      const d = document.createElement('div');
      d.innerHTML = String(h == null ? '' : h).replace(/<svg[\s\S]*?<\/svg>/gi, ' [schéma] ').replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/t[dh]>/gi, ' | ').replace(/<\/(p|li|h\d|tr|div|pre|ul|ol|table)>/gi, '$&\n').replace(/<li[^>]*>/gi, '• ');
      d.querySelectorAll('annotation[encoding="application/x-tex"]').forEach(a => { const k = a.closest('.katex'); if (k) k.replaceWith('$' + a.textContent.trim() + '$'); });
      return d.textContent.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    };
    async function call(body, o = {}) {
      const A = window.SiteAccount;
      const token = A && A.accessToken ? await A.accessToken().catch(() => null) : null;
      const C = window.QCM_CONFIG || {};   // chargé avec la session (account.js)
      if (!token || !C.supabaseUrl) throw Object.assign(new Error('login'), { code: 'login' });
      const r = await fetch(C.supabaseUrl + '/functions/v1/explain', {
        method: 'POST', signal: o.signal,
        headers: { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + token },
        body: JSON.stringify(Object.assign({ page: location.pathname }, body))
      });
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => ({}));
        throw Object.assign(new Error(j.error || (r.status === 413 ? 'copie trop lourde : enlève des pages.' : `erreur ${r.status}, réessaie.`)), { code: j.code || (r.status === 401 ? 'login' : '') });
      }
      const rd = r.body.getReader(), dec = new TextDecoder();
      let text = '';
      for (;;) {
        const { value, done } = await rd.read(); if (done) break;
        text += dec.decode(value, { stream: true });
        if (o.onText) o.onText(text);
      }
      if (!text.trim()) throw new Error('l\'IA n\'a rien répondu, réessaie.');
      return text;
    }
    function findJSON(raw) {
      let s = String(raw || '');
      const m = /===\s*PREPA01_START\s*===([\s\S]*?)===\s*PREPA01_END\s*===/.exec(s);
      if (m) s = m[1];
      s = s.replace(/```(?:json)?/gi, '');
      // tel quel, puis sans virgules finales, puis guillemets typographiques “ ” remplacés (seulement en dernier recours)
      const tryJSON = t => { for (const u of [t, t.replace(/,\s*([}\]])/g, '$1'), t.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')]) { try { return JSON.parse(u); } catch (e) { /* essai suivant */ } } return null; };
      for (let i = s.length - 1; i >= 0; i--) {
        if (s[i] !== '{') continue;
        let depth = 0, str = false;
        for (let k = i; k < s.length; k++) {
          const c = s[k];
          if (str) { if (c === '\\') k++; else if (c === '"') str = false; continue; }
          if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) { const o = tryJSON(s.slice(i, k + 1)); if (o && Array.isArray(o.parts)) return o; break; }
        }
      }
      return null;
    }
    const num = v => typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
    const txt = v => String(v == null ? '' : v).trim().slice(0, 2500);
    /* Notation « comme un prof » des fonctions écrites (algo, cfg.prof) : l'IA ne donne pas de note, elle relève
       chaque faute distincte et son type ; le site retire une part fixe des points de la fonction par faute.
       Fautes d'écriture plafonnées à 20 %. pv : version du barème (une copie relue avec un ancien barème peut l'être à nouveau). */
    const PROF = { pv: 2, syn: 0.2,
      bar: { syntaxe: 0.1, oubli: 0.15, logique: 0.25, consigne: 0.4 },
      lab: { syntaxe: 'faute d\'écriture', oubli: 'oubli', logique: 'erreur de logique', consigne: 'consigne non respectée' } };
    const profType = t => { t = String(t || '').toLowerCase(); return /^syn|écrit|ecrit/.test(t) ? 'syntaxe' : /^oub/.test(t) ? 'oubli' : /^cons/.test(t) ? 'consigne' : 'logique'; };

    function reviewPrompt(o) {
      const n = o.parts.length;
      const L = [`Sujet blanc : ${o.name}, ${o.dur} min, sans document, noté sur 20. Note donnée par le site : ${fmtP(o.note)}/20.`,
        'L\'étudiant a tapé ses résultats sur le site, qui les a corrigés automatiquement (verdict par réponse : juste, faux, vide). Ses justifications sont sur papier : tu ne les vois pas.',
        o.perItem ? 'Barème du site : chaque réponse a son nombre de points (pts) ; les points « sur papier » sont cochés par l\'étudiant lui-même, ne les compte pas.'
          : 'Barème du site : dans une partie, chaque réponse attendue vaut la même part des points de la partie.',
        ...(o.rules ? [`Rigueur propre à la matière (pour tes explications) : ${o.rules}`] : []),
        '', '=== SUJET, CORRIGÉ ET RÉPONSES DE L\'ÉTUDIANT ==='];
      o.parts.forEach((p, i) => {
        L.push('', `--- Partie ${i + 1} (idx ${i}) · ${p.title} · barème : /${fmtP(p.pts)} ---`);
        p.qs.forEach((q, j) => {
          L.push(`Question ${i + 1}.${j + 1}${q.title ? ' · ' + toText(q.title) : ''}`, toText(q.q), 'Réponses :');
          q.items.forEach(it => {
            if (it.prof == null) { L.push(`  - ${toText(it.label) || 'réponse'}${it.pts != null ? ` (${fmtP(it.pts)} pt)` : ''} : attendu « ${it.exp} » · tapé « ${it.got} » · site : ${it.st}`); return; }
            L.push(`  - ${toText(it.label) || 'réponse'} [prof id=${it.id}, barème /${fmtP(it.prof)} pt] · site : ${it.st}${it.fb ? ' · retour du site : ' + it.fb : ''}`, '    code tapé :', ...String(it.got).split('\n').map(l => '    | ' + l));
          });
          if (q.corr) L.push('Corrigé détaillé :', toText(q.corr));
        });
      });
      const PR = [].concat(...o.parts.map(p => [].concat(...p.qs.map(q => q.items.filter(it => it.prof != null)))));
      const tpl = Object.assign({ v: 1, note: 0, general: 'Bilan court : ce qui va, les erreurs qui reviennent, la priorité pour progresser', parts: o.parts.map((p, i) => ({ idx: i, pts: 0, max: p.pts, agree: true, check: '', hint: '', explain: '', advice: '' })) },
        PR.length ? { prof: PR.map(it => ({ id: it.id, max: it.prof, fautes: [{ type: 'syntaxe | oubli | logique | consigne', quoi: 'la faute en quelques mots' }], hors_sujet: false, why: 'ce qui est juste dans la fonction' })) } : {});
      if (PR.length) L.push('', '=== CORRECTION COMME UN PROF (réponses marquées [prof]) ===',
        'Ces fonctions sont corrigées comme sur la copie papier du CC : pas d\'ordinateur, le code n\'a pas à s\'exécuter. Les tests du site t\'aident à trouver les fautes, ils ne sont pas le barème.',
        'Tu ne donnes PAS de note : tu relèves les fautes, et le site applique le barème du prof (une part fixe des points de la fonction par faute).',
        '- fautes : chaque faute DISTINCTE, avec son type. Une même faute répétée (la même confusion sur plusieurs lignes) compte une seule fois. Liste vide si la fonction est juste, même écrite autrement que le corrigé.',
        `  · syntaxe (−${PROF.bar.syntaxe * 100} %) : faute d'écriture qui ne change pas l'idée : deux-points, parenthèse, indentation, faute de frappe dans un nom, = au lieu de ==.`,
        `  · oubli (−${PROF.bar.oubli * 100} %) : la méthode est bonne mais un cas est oublié ou mal traité : liste vide, élément à placer en fin, sortie de boucle manquante, mauvaise borne d'un range.`,
        `  · logique (−${PROF.bar.logique * 100} %) : une étape du raisonnement est fausse : indice pris pour une valeur, mauvaise opération (+= au lieu de append), clé de dictionnaire pas créée, mauvaise comparaison, mauvaise variable renvoyée.`,
        `  · consigne (−${PROF.bar.consigne * 100} %) : une contrainte de l'énoncé n'est pas respectée : fonction interdite (min, max, sort…), tableau modifié au lieu d'un nouveau, plusieurs parcours au lieu d'un seul, récursivité demandée.`,
        '- Une conséquence d\'une faute n\'est pas une faute de plus : le plantage dû aux deux-points oubliés, ou « le code ne marche pas », ne se compte pas. Seules les causes comptent.',
        '- hors_sujet : true seulement si la fonction ne tente pas la question (vide, presque vide, autre chose). Sinon false, même si le code est très faux.',
        '- why : ce qui est juste dans la fonction, en une phrase. Ne mets pas agree à false pour ces fonctions.');
      L.push('', '=== FORMAT DE TA RÉPONSE ===', `Réponds uniquement avec cet objet JSON, avec exactement une entrée par partie (idx 0 à ${n - 1}) :`, JSON.stringify(tpl, null, 2),
        '- note : la note sur 20 que tu donnerais aux réponses tapées, avec le barème du site ; pts : tes points pour la partie.',
        '- agree : false seulement si tu es sûr qu\'un verdict du site est faux dans la partie ; check dit alors quelle réponse et pourquoi (vide sinon).',
        '- hint : pour une partie avec au moins une réponse fausse ou vide, où chercher l\'erreur, SANS donner la réponse ni le résultat : l\'étudiant peut encore chercher. Vide sinon.',
        '- explain : l\'explication de chaque erreur de la partie (ce qu\'il a tapé, ce qui était attendu, d\'où vient l\'erreur, la bonne méthode et le bon résultat). Vide si tout est juste.',
        '- advice : un conseil précis pour le vrai contrôle. Vide si rien d\'utile à dire.');
      return L.join('\n');
    }
    function normalize(j, parts) {
      if (!j) throw new Error('réponse de l\'IA illisible, réessaie.');
      const out = parts.map((p, i) => {
        const q = j.parts.find(x => num(x.idx) === i) || (j.parts.length === parts.length && j.parts[i] && j.parts[i].idx == null ? j.parts[i] : null) || {};
        let pts = num(q.pts); const mx = num(q.max);
        if (isFinite(mx) && mx > 0 && Math.abs(mx - p.pts) > 1e-9 && pts <= mx) pts = pts / mx * p.pts;
        pts = isFinite(pts) ? Math.round(Math.max(0, Math.min(p.pts, pts)) * 100) / 100 : null;
        return { idx: i, t: p.title, max: p.pts, pts, agree: q.agree !== false && q.agree !== 'false', check: txt(q.check), hint: txt(q.hint), explain: txt(q.explain), advice: txt(q.advice) };
      });
      const note = num(j.note), PM = {}, prof = {};
      parts.forEach(p => (p.qs || []).forEach(q => q.items.forEach(it => { if (it.prof != null && it.id) PM[it.id] = it.prof; })));
      (Array.isArray(j.prof) ? j.prof : []).forEach(x => {
        const k = String((x && x.id) || ''); if (!(k in PM)) return;
        // barème du prof appliqué par le site ; même faute citée deux fois : comptée une fois
        const seen = new Set(), fautes = (Array.isArray(x.fautes) ? x.fautes : []).map(f => ({ t: profType(f && f.type), q: txt(f && (f.quoi || f.what)).slice(0, 300) }))
          .filter(f => { const key = f.t + '|' + f.q.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 8);
        const hs = x.hors_sujet === true || x.hors_sujet === 'true';
        let syn = 0, pen = 0; fautes.forEach(f => { if (f.t === 'syntaxe') syn += PROF.bar.syntaxe; else pen += PROF.bar[f.t]; });
        pen += Math.min(syn, PROF.syn);
        const pts = hs ? 0 : pen <= 0 ? PM[k] : Math.min(PM[k], Math.round(PM[k] * Math.max(0, 1 - pen) * 4) / 4);
        prof[k] = { pts, max: PM[k], why: txt(x.why), fautes, hs };
      });
      return Object.assign({ note: isFinite(note) ? Math.round(Math.max(0, Math.min(20, note)) * 100) / 100 : null, general: txt(j.general), parts: out, at: Date.now() }, Object.keys(prof).length ? { prof, pv: PROF.pv } : {});
    }
    const hasNote = p => p.agree === false || p.explain || p.hint || p.advice;
    function partHTML(p, hidden) {
      if (!hasNote(p)) return '';
      const more = p.explain || p.advice;
      return `<div class="ai-part ai-rev${p.agree === false ? ' dis' : ''}"><div class="row"><span class="pill ai">Vérification IA</span>${p.agree === false ? '<span class="pill part">Correction du site contestée</span>' : ''}</div>
        ${p.agree === false && p.check ? `<p><b>Avis de l'IA sur la correction</b> ${esc(p.check)}</p>` : ''}
        ${hidden && p.hint ? `<p><b>Où chercher</b> ${esc(p.hint)}</p>` : ''}
        ${more ? `<details class="ai-more"${hidden ? '' : ' open'}><summary>${hidden ? 'Explication de tes erreurs (avec la réponse)' : 'Explication de tes erreurs'}</summary>${p.explain ? `<p>${esc(p.explain)}</p>` : ''}${p.advice ? `<p><b>Conseil</b> ${esc(p.advice)}</p>` : ''}</details>` : ''}</div>`;
    }
    // état : 'wait' | 'login' | 'ask' | 'err' (msg) | 'done' (rev)
    function sumHTML(st, rev, site, msg) {
      const head = t => `<div class="row"><span class="pill ai">Vérification IA</span><b>${t}</b></div>`;
      let body;
      if (st === 'wait') body = head('L\'IA relit ta copie…') + '<p class="sub" style="margin-top:6px">Elle vérifie la correction du site et prépare l\'explication de tes erreurs (environ 20 secondes).</p>';
      else if (st === 'login') body = head('Vérification par l\'IA') + '<p class="sub" style="margin-top:6px">Connecte-toi sur <a href="../#compte">l\'accueil du site</a> pour que l\'IA vérifie ta copie et t\'explique tes erreurs.</p>';
      else if (st === 'ask') body = head('Vérification par l\'IA') + '<p class="sub" style="margin-top:6px">Cette copie n\'a pas encore été relue par l\'IA : elle peut vérifier la correction du site et t\'expliquer tes erreurs.</p><div class="row" style="margin-top:8px"><button type="button" class="btn" data-act="aiRevRetry">La faire vérifier</button></div>';
      else if (st === 'err') body = head('Vérification par l\'IA impossible') + `<p class="sub" style="margin-top:6px">${esc(msg || '')}</p><div class="row" style="margin-top:8px"><button type="button" class="btn" data-act="aiRevRetry">Réessayer</button></div>`;
      else {
        const dis = rev.parts.filter(p => p.agree === false).length, errs = rev.parts.filter(p => p.explain || p.hint).length;
        const up = rev.noteProf != null && rev.noteProf - rev.noteAuto >= 0.005;
        body = head(dis ? `L'IA conteste la correction de ${dis} partie${dis > 1 ? 's' : ''}` : up ? 'Copie relue comme par un prof : des points rendus' : rev.prof ? 'Copie relue comme par un prof : la note des tests reste' : 'L\'IA confirme la correction du site')
          + (up ? `<p class="sub" style="margin-top:6px"><b>Note : ${fmtP(rev.noteProf)}/20</b> au lieu de ${fmtP(rev.noteAuto)}/20 avec les seuls tests.${rev.pv === PROF.pv ? ` L'IA a relevé les fautes de tes fonctions, et chacune retire une part fixe de ses points, comme dans le barème d'un prof : ${Object.keys(PROF.bar).map(t => `${PROF.lab[t]} −${Math.round(PROF.bar[t] * 100)} %`).join(', ')}. Une même faute répétée compte une fois. Le reste est noté par le site.` : ' L\'IA a noté tes fonctions comme un prof ; le reste est noté par le site.'}</p>` : '')
          + (rev.general ? `<p class="sub" style="margin-top:6px">${esc(rev.general)}</p>` : '')
          + (dis && !up && rev.note != null && Math.abs(rev.note - site) >= 0.05 ? `<p class="fine" style="margin-top:6px">Avec son avis, la note serait ${fmtP(rev.note)}/20 au lieu de ${fmtP(site)}/20. La note enregistrée reste celle du site.</p>` : '')
          + (errs ? '<p class="fine" style="margin-top:6px">Ses explications sont sous le titre de chaque partie concernée. L\'IA peut se tromper : vérifie avec le corrigé.</p>' : '');
      }
      return `<section class="card ai-sum" id="aiRevSum">${body}</section>`;
    }
    return { call, findJSON, toText, reviewPrompt, normalize, partHTML, sumHTML, hasNote, esc, fmtP, PROF };
  })();

  window.SiteCore = function (cfg) {
    /* ---------- Outils ---------- */
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const app = $('#app');
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    // copies rendues (<id>.hist.v1) : les copies vides (rien de répondu, souvent rendues par la fin du chrono) ne
    // comptent pas, ni dans « Mes copies », ni dans les notes, ni dans le sujet ciblé (SiteSubjects.realCopy)
    const real = r => (window.SiteSubjects && SiteSubjects.realCopy ? SiteSubjects.realCopy(r) : true);
    const ls = {
      get(k, d) { try { const v = localStorage.getItem(k); const x = v == null ? d : JSON.parse(v); return k === cfg.id + '.hist.v1' && Array.isArray(x) ? x.filter(real) : x; } catch (e) { return d; } },
      set(k, v) { if (k === cfg.id + '.exam.v1' && keepOld(v)) return; if (k === cfg.id + '.hist.v1' && Array.isArray(v)) v = v.filter(real); if (k === cfg.id + '.exam.v1' || k === cfg.id + '.hist.v1') logExam(k, v); try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } if (window.SiteAccount) SiteAccount.touch(k); }
    };
    // sujet blanc commencé (nouvelle graine dans <id>.exam.v1) et copie rendue (nouvelle entrée de <id>.hist.v1)
    function logExam(k, v) {
      try {
        const old = ls.get(k, null);
        if (k.endsWith('.exam.v1')) { if (v && v.running && !v.closed && (!old || String(old.seed) !== String(v.seed))) SiteLog.add(cfg.id, { e: 'blanc', s: v.seed, cc: v.cc, cible: v.target ? true : undefined }); return; }
        const seen = new Set((Array.isArray(old) ? old : []).map(r => String(r.id)));
        (Array.isArray(v) ? v : []).filter(r => r && !seen.has(String(r.id))).forEach(r => SiteLog.add(cfg.id, { e: 'copie', s: r.id, note: r.note, dur: r.dur, cc: r.cc, sk: r.sk }));
      } catch (e) { /* le journal ne doit jamais bloquer la page */ }
    }
    /* « Mes copies » : chaque copie rendue garde son sujet et ses réponses (r.ex) et se rouvre telle quelle.
       Une copie rouverte (cfg.EXAM.archive = ts de la copie) n'écrit jamais dans <id>.exam.v1 (le sujet en cours,
       synchronisé entre appareils) : ce que la page y enregistre (cases cochées après coup) va dans la copie.
       Les copies d'avant le 06/12/2026 n'ont pas r.ex : la dernière rendue (encore dans <id>.exam.v1) est gardée
       dès qu'on la rouvre, qu'on ouvre la page ou qu'un nouveau sujet la remplace. */
    function snap(E) { const { exs, running, closed, archive, ai, ...x } = E || {}; return x; }
    function keepCopy(E, ts) {
      const K = cfg.id + '.hist.v1', H = ls.get(K, []);
      const r = ts ? H.find(x => x.ts === ts) : H.filter(x => String(x.id) === String(E.seed)).pop();
      if (!r || (!ts && r.ex)) return;
      r.ex = snap(E); ls.set(K, H);
    }
    function keepOld(v) {
      if (v && v.archive) { keepCopy(v, v.archive); return true; }
      const old = ls.get(cfg.id + '.exam.v1', null);
      if (old && old.done && (!v || String(old.seed) !== String(v.seed))) keepCopy(old);
      return false;
    }
    let toastT = 0;
    function toast(t, ms = 3500) { let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, ms); }
    // générateur pseudo-aléatoire à graine (un exercice se retrouve à l'identique)
    function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    const G = R => ({ int: (a, b) => a + Math.floor(R() * (b - a + 1)), pick: a => a[Math.floor(R() * a.length)], shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, r: R });
    const newSeed = () => Math.floor(Math.random() * 4294967296);
    const PILL = { ok: '<span class="pill ok">Juste</span>', bad: '<span class="pill bad">Faux</span>', err: '<span class="pill bad">Illisible</span>', empty: '<span class="pill part">Vide</span>' };

    /* ---------- Compétences et progression (mêmes règles que le parcours d'élec) ---------- */
    // maîtrise avec l'oubli : voir SiteMastery ci-dessus
    const M = window.SiteMastery;
    const id = cfg.id, PK = id + '.path.v1', HK = id + '.hist.v1', EK = id + '.exam.v1', VAL = M.VAL, MMAX = 100;
    const skById = k => cfg.SK.find(x => x.id === k);
    function pst() { const P = ls.get(PK, null) || {}; P.sk = P.sk || {}; P.n = P.n || 0; P.since = P.since || 0; return P; }
    function skS(P, k) { return P.sk[k] || (P.sk[k] = { m: 0, n: 0, ok: 0, st: 0, ko: 0, last: 0, ever: false, S: 1 }); }
    const isVal = M.isVal, eff = s => M.eff(s), levelOf = s => M.level(s);
    /* Sprint avant le CC (SiteSubjects.sprint : les 10 derniers jours). Le premier essai d'une compétence jamais
       travaillée est un test d'entrée au niveau 3 (celui du CC) : sans faute et sans indice, elle est validée d'office (pas besoin
       de 3 exercices pour ce qu'on sait déjà) ; raté, la leçon « Comprendre » passe avant l'exercice suivant. Les
       révisions s'espacent (une toutes les 3 nouvelles compétences au lieu d'une sur 2). Le parcours avance
       toujours dans l'ordre, une compétence à la fois : la suivante seulement quand celle-ci est validée. */
    const sprint = () => window.SiteSubjects && SiteSubjects.sprint ? SiteSubjects.sprint(id) : null;
    // compétences au programme du prochain CC (cfg.scope, par ex. le CC1 d'ATO sur une partie du parcours) ; tout par défaut
    const scope = () => (cfg.scope && cfg.scope()) || cfg.SK;
    // compétences « intro » (les bases, pour qui part de zéro) : sautées par le parcours dès qu'on a déjà travaillé
    // une vraie compétence (ceux qui avaient commencé avant leur ajout ne sont pas renvoyés en arrière) ; ouvrables dans la carte
    const started = P => cfg.SK.some(k => !k.intro && P.sk[k.id] && (P.sk[k.id].n > 0 || isVal(P.sk[k.id])));
    /* Compétences retirées du parcours par l'élève (menu « ⋯ » de la barre du haut) : P.off = { ids, t }. Elles ne sont
       plus ni l'étape suivante ni proposées en révision, ni comptées dans le compte des validées ; toujours ouvrables
       à la main dans la carte. t : date du dernier changement, pour la fusion entre appareils (account.js). */
    const offIds = P => new Set((P && P.off && Array.isArray(P.off.ids)) ? P.off.ids : []);
    const onSK = P => { const o = offIds(P); return cfg.SK.filter(k => !o.has(k.id)); };
    const frontier = P => { const st = started(P); return onSK(P).find(k => !(k.intro && st) && !isVal(skS(P, k.id))) || null; };
    // révision : une compétence validée dont la maîtrise est passée sous 60 % revient en priorité ; sinon, de temps
    // en temps, celle qui a le plus baissé
    function pickNext(P) {
      const f = frontier(P), pool = onSK(P).filter(k => k !== f && isVal(skS(P, k.id))), sp = sprint() != null && f;
      const due = pool.filter(k => M.due(skS(P, k.id)));
      const rev = pool.length && (due.length && P.since >= (sp ? 2 : 1) || P.since >= 6 || (!sp && pool.length >= 2 && P.since >= 3 && Math.random() < 0.35));
      if (f && !rev) return { k: f, review: false };
      if (!pool.length) return f ? { k: f, review: false } : null;
      const W = (due.length ? due : pool).map(k => [k, 105 - eff(skS(P, k.id))]);
      let r = Math.random() * W.reduce((a, w) => a + w[1], 0); for (const [k, w] of W) { if ((r -= w) <= 0) return { k, review: true }; }
      return { k: W[0][0], review: true };
    }
    function build(k, d, seed) { const ex = cfg.GEN[k](d, G(rng(seed))); ex.items.forEach((it, i) => { it.id = `${k}-${seed}-${i}`; it.lv = d; }); return ex; }   // it.lv : niveau, pour le sujet blanc

    /* ---------- Exercice affiché (parcours ou entraînement libre) ---------- */
    // cfg.CUR : { mode: 'path'|'free', k, d, seed, review, ex, ans, first: {}, done }
    function startEx(k, o = {}) {
      const P = pst(), s = skS(P, k.id), R = o.resume || null;
      // test d'entrée du sprint : compétence jamais travaillée, tirée par le parcours
      // (pas pour les bases « intro » : elles visent ceux qui partent de zéro, donc leçon d'abord puis niveaux 1, 2, 3)
      const probe = R ? !!R.probe : (o.mode || 'path') === 'path' && !o.review && o.d == null && !s.n && !isVal(s) && sprint() != null && !k.intro;
      const d = R ? R.d : o.d != null ? o.d : o.review ? 2 : probe ? M.TOP : levelOf(s), seed = R ? R.seed : newSeed();
      cfg.CUR = { mode: o.mode || 'path', k, d, seed, review: R ? !!R.review : !!o.review, probe, ans: R ? Object.assign({}, R.ans) : {}, first: R ? Object.assign({}, R.first) : {}, peek: !!(R && R.peek), hint: R ? R.hint || 0 : 0, ai: !!(R && R.ai), done: false };
      cfg.CUR.ex = build(k.id, d, seed);
      cfg.CUR.t0 = R && R.t0 || Date.now();
      if (!R) SiteLog.add(id, { e: 'go', k: k.id, d, s: seed, m: cfg.CUR.mode, rv: cfg.CUR.review || undefined, pr: probe || undefined });
      if (cfg.CUR.mode === 'path' && !R) saveCur(!!o.user);
      cfg.renderEx();
    }
    function saveCur(bump = true) {
      const CUR = cfg.CUR;
      if (!CUR || CUR.mode !== 'path') return;
      const P = pst();
      P.cur = CUR.done ? null : { id: CUR.k.id, d: CUR.d, seed: CUR.seed, review: CUR.review, probe: CUR.probe || undefined, ans: CUR.ans, first: CUR.first, peek: CUR.peek, hint: CUR.hint || 0, ai: CUR.ai || undefined, t0: CUR.t0 };
      if (bump) P.curT = Date.now();
      ls.set(PK, P);
    }
    // r : part juste du premier coup (0 à 1) ; met à jour la maîtrise de la compétence
    function finish(r) {
      const CUR = cfg.CUR;
      CUR.done = true;
      try {
        SiteLog.add(id, { e: 'ex', k: CUR.k.id, d: CUR.d, s: CUR.seed, m: CUR.mode, rv: CUR.review || undefined, pr: CUR.probe || undefined, r: Math.round(r * 100) / 100,
          f: CUR.ex.items.map(it => it.id in CUR.first ? Math.round(Number(CUR.first[it.id]) * 100) / 100 : null), h: CUR.hint || undefined, ai: CUR.ai || undefined, pk: CUR.peek || undefined,
          ms: CUR.t0 && Date.now() - CUR.t0 < 3 * 3600e3 ? Date.now() - CUR.t0 : undefined, a: SiteLog.answers(CUR.ans) });
      } catch (e) { /* ignore */ }
      const host = $('#exHost');
      $('details.corr', host).open = true;
      if (CUR.mode === 'free') { host.insertAdjacentHTML('beforeend', `<div class="card res"><div class="row"><span class="pill ${r === 1 ? 'ok' : r >= .5 ? 'part' : 'bad'}">${Math.round(r * 100)} % juste</span><span class="sp"></span><button type="button" class="btn btn-primary" data-act="again">Nouvel exercice</button></div></div>`); if (cfg.typeset) cfg.typeset(host); return; }
      const P = pst(), k = CUR.k, s = skS(P, k.id);
      CUR.fin = M.before(s, r, CUR.review, undefined, CUR.d);
      s.n++; if (r === 1) s.ok++;
      if (r === 1) { s.st++; s.ko = 0; } else { s.st = 0; if (r < .5) s.ko++; }
      // test d'entrée réussi : validée d'office, avec une mémoire neuve (elle revient en révision dans 2 jours environ)
      if (CUR.probe && r === 1) { s.m = Math.max(s.m || 0, VAL); s.ever = true; s.S = 1; s.last = CUR.fin.now; }
      else M.apply(s, CUR.fin);
      P.n++; P.since = CUR.review ? 0 : P.since + 1; P.cur = null; P.curT = Date.now();
      ls.set(PK, P);
      host.insertAdjacentHTML('beforeend', resCard());
      if (!CUR.fin.was && isVal(s) && !CUR.review) toast('Compétence validée : ' + k.name);
      renderPathTop(); renderMap();
    }
    /* Origine d'une erreur dans un exercice du parcours : calc (erreur de calcul : rien de perdu), meth (méthode pas
       trouvée), mix (deux méthodes confondues), idee (idée fausse : la leçon « Comprendre » repasse avant l'exercice suivant). */
    const PWHY = { calc: '✎ Erreur de calcul', meth: 'Pas trouvé la méthode', mix: 'Confondu avec une autre méthode', idee: 'Je croyais que c\'était juste' };
    function resCard() {
      const CUR = cfg.CUR, F = CUR.fin, r = F.r, k = CUR.k, P = pst(), s = skS(P, k.id), now = isVal(s), f = frontier(P), L = LEARN()[k.id];
      const title = CUR.review ? (r === 1 ? 'Toujours acquis' : F.was && !now ? 'Un peu oublié' : 'À surveiller') : CUR.probe && r === 1 ? 'Validée d\'office' : !F.was && now ? 'Compétence validée !' : CUR.probe ? 'Test d\'entrée raté' : r === 1 ? 'Parfait' : r >= .5 ? 'Presque' : 'Pas encore';
      const next = f ? `Prochaine étape : « ${f.name} ».` : 'Tout le parcours est validé : passe au sujet blanc.';
      const msg = CUR.probe && r === 1 ? 'Sans faute du premier coup au niveau 3, celui du CC : pas besoin des 3 exercices habituels. ' + next
        : !F.was && now ? next : CUR.probe ? 'Normal, c\'est fait pour ça : lis la correction (ouverte ci-dessus). La leçon « Comprendre » passe avant le prochain exercice, puis tu reprends au niveau 1.'
        : r === 1 ? (!now && levelOf(s) >= M.TOP ? 'Encore un sans-faute, au niveau 3 cette fois, et c\'est validé.' : 'Continue.') : 'Lis la correction (ouverte ci-dessus) : tu restes sur cette compétence.' + (s.ko >= 2 ? ' Le prochain exercice sera plus simple.' : '');
      const mem = M.memText(s, F);
      const tip = F.why === 'calc' ? 'Erreur de calcul : ta maîtrise ne baisse pas. Refais le calcul de la correction ligne à ligne pour voir où ça a dérapé.'
        : F.why === 'meth' ? 'Méthode pas trouvée.' + (L && L.meth ? ` Ce qu'il fallait reconnaître : ${L.meth}` : ' Relis la fiche du cours.')
        : F.why === 'mix' ? 'Deux méthodes confondues : relis la fiche du cours. Quel indice de l\'énoncé dit laquelle utiliser ?'
        : F.why === 'idee' ? (L ? 'Idée fausse : la leçon « Comprendre » repassera avant le prochain exercice de cette compétence.' : 'Idée fausse : relis la fiche du cours avant le prochain exercice.') : '';
      const whyRow = r < 1 && CUR.mode === 'path' ? `<div class="pwhy"><span class="fine">D'où vient l'erreur ? (facultatif)</span>${Object.keys(PWHY).map(v => `<button type="button" class="btn btn-ghost${F.why === v ? ' on' : ''}" data-pwhy="${v}" aria-pressed="${F.why === v}">${PWHY[v]}</button>`).join('')}${tip ? `<p class="sub">${tip}</p>` : ''}${L && (F.why === 'meth' || F.why === 'idee') ? `<button type="button" class="btn" data-learn="${k.id}">Revoir la leçon « Comprendre »</button>` : ''}</div>` : '';
      return `<div class="card res"><div class="row"><span class="pill ${r === 1 ? 'ok' : r >= .5 ? 'part' : 'bad'}">${Math.round(r * 100)} % juste du premier coup</span>${CUR.hint ? `<span class="fine">${CUR.hint} indice${CUR.hint > 1 ? 's' : ''} utilisé${CUR.hint > 1 ? 's' : ''}</span>` : ''}${CUR.ai ? '<span class="fine">Aide de l\'IA (compte comme un indice)</span>' : ''}</div><h3 style="font:600 21px/1.3 var(--serif);margin-top:10px">${esc(title)}</h3><p class="sub">${esc(msg)}</p>
        ${whyRow}
        <div class="row" style="margin-top:10px"><span class="fine">${mem}</span></div>
        <div class="row" style="margin-top:12px"><button type="button" class="btn btn-primary btn-lg" data-act="next">Continuer</button></div></div>`;
    }
    function pathWhy(v) {
      const CUR = cfg.CUR, F = CUR && CUR.done && CUR.fin;
      if (!F || !PWHY[v]) return;
      F.why = F.why === v ? null : v;
      SiteLog.add(id, { e: 'why', k: CUR.k.id, s: CUR.seed, v: F.why || '' });
      const P = pst(), s = skS(P, CUR.k.id);
      M.apply(s, F); s.ever = F.was || s.m >= VAL; s.ko = F.ko0 + (F.r < .5 && F.why !== 'calc' ? 1 : 0);
      s.why = F.why || undefined;
      if (F.why === 'idee' && LEARN()[CUR.k.id]) P.relearn = CUR.k.id; else if (P.relearn === CUR.k.id) delete P.relearn;
      ls.set(PK, P);
      const card = $('#exHost .card.res'); if (card) { card.outerHTML = resCard(); }
      renderPathTop(); renderMap();
    }
    document.addEventListener('click', e => { const b = e.target.closest('[data-pwhy]'); if (b) pathWhy(b.dataset.pwhy); });

    /* ---------- Indices gradués ----------
       Avant d'ouvrir la correction, on peut demander un indice, un à la fois : 1) ce qu'il faut reconnaître et la
       méthode (cfg.LEARN[compétence].meth), 2) le début de la correction de CET exercice. Une réponse juste après
       1 indice compte 3/4, après 2 indices 1/2 (exercice « presque » : +15 au lieu de −20 si on lit la correction).
       La page appelle decorateEx(host) à la fin de renderEx, et note une réponse juste credit() au lieu de 1. */
    const credit = () => [1, 0.75, 0.5][Math.min(2, Math.max((cfg.CUR && cfg.CUR.hint) || 0, cfg.CUR && cfg.CUR.ai ? 1 : 0))];
    // premier morceau de la correction : son premier paragraphe (ou sa première phrase s'il contient tout)
    function corrStart(html) {
      const d = document.createElement('div'); d.innerHTML = String(html || '');
      const total = d.textContent.trim().length;
      let b = d.firstElementChild;
      while (b && /^(UL|OL)$/.test(b.tagName) && b.firstElementChild) b = b.firstElementChild;
      let h = b ? b.innerHTML : d.innerHTML;
      const len = x => { const e = document.createElement('div'); e.innerHTML = x; return e.textContent.trim().length; };
      // trop long (tout le corrigé) : on coupe après une ponctuation hors formule (\( \) et \[ \] équilibrés)
      if (total && len(h) >= 0.8 * total) {
        const re = /[.;:](?=\s)/g, open = x => (x.split('\\(').length - x.split('\\)').length) + (x.split('\\[').length - x.split('\\]').length);
        let m, cut = '';
        while ((m = re.exec(h))) { const p = h.slice(0, m.index + 1); if (open(p) === 0 && len(p) >= 25) { if (len(p) < 0.8 * total) cut = p; break; } }
        h = cut;
      }
      return h && len(h) < 0.8 * total ? h : '';
    }
    function hintList() {
      const CUR = cfg.CUR, L = LEARN()[CUR.k.id], out = [];
      out.push(L && L.meth ? `<b>Ce qu'il faut reconnaître</b> ${L.meth}` : `<b>Méthode</b> relis la fiche « ${esc(CUR.k.name)} » du cours : quelle loi ou quelle définition s'applique ici ?`);
      const st = corrStart(CUR.ex.corr);
      if (st) out.push(`<b>Le début de la correction</b> ${st}`);
      return out;
    }
    function decorateEx(host) {
      const CUR = cfg.CUR, card = $('.ex', host), act = card && $('.actions', card);
      if (!CUR || !act || $('.hints', card)) return;
      const H = hintList(), n = Math.min(CUR.hint || 0, H.length);
      act.insertAdjacentHTML('beforebegin', `<div class="hints">${CUR.probe && !CUR.done ? '<p class="fine"><b>Test d\'entrée (sprint avant le CC).</b> Sans faute et sans indice, la compétence est validée d\'office. Tu bloques ? Le bouton « Comprendre » ouvre la leçon.</p>' : ''}${H.slice(0, n).map((h, i) => `<div class="hint"><span class="hint-n">Indice ${i + 1}</span>${h}</div>`).join('')}</div>`);
      if (!CUR.done && !CUR.peek && n < H.length) act.insertAdjacentHTML('beforeend', `<button type="button" class="btn btn-ghost" data-act="hint" title="Un indice à la fois. Une réponse juste après un indice compte un peu moins, mais bien plus qu'après avoir lu la correction.">💡 ${n ? 'Un autre indice' : 'Un indice'} (${n + 1}/${H.length})</button>`);
      if (!$('.gem-ask', act)) act.insertAdjacentHTML('beforeend', window.SiteAIBtn());
      if (cfg.typeset) cfg.typeset($('.hints', card));
    }
    document.addEventListener('siteai', e => {
      const CUR = cfg.CUR, b = e.detail && e.detail.block, host = $('#exHost');
      if (!CUR || CUR.lesson || !b || !host || !host.contains(b)) return;
      SiteLog.add(id, { e: 'ai', k: CUR.k.id, s: CUR.seed, done: CUR.done || undefined });
      if (CUR.done || CUR.ai) return;
      CUR.ai = true; saveCur();
    });
    document.addEventListener('click', e => {
      if (!e.target.closest('[data-act="hint"]')) return;
      const CUR = cfg.CUR; if (!CUR || CUR.done) return;
      CUR.hint = Math.min(2, (CUR.hint || 0) + 1); saveCur();
      SiteLog.add(id, { e: 'hint', k: CUR.k.id, s: CUR.seed, n: CUR.hint });
      const host = $('#exHost'), card = host && $('.ex', host);
      if (!card) return;
      $$('.hints, [data-act="hint"], .gem-ask', card).forEach(x => x.remove());
      decorateEx(host);
      const hs = $$('.hint', card); if (hs.length) hs[hs.length - 1].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    /* ---------- Leçons « Comprendre » (moteur SiteLessons ci-dessus) ----------
       La page donne cfg.LEARN (ses leçons) et cfg.lesson = { itemHTML, check (synchrone), valOf, fbHTML? }. */
    const LEARN = () => cfg.LEARN || {};
    const LS = window.SiteLessons({ id, LEARN, SK: () => cfg.SK, CH: () => cfg.CH, kit: () => Object.assign({ answer: cfg.answerText }, cfg.lesson || {}),
      typeset: el => { if (cfg.typeset) cfg.typeset(el); },
      // bouton « Comprendre » d'un exercice (ou « Revoir la leçon » sous son résultat) : la leçon s'ouvre à sa place
      onLearn: (k, b) => { const ex = $('#exHost'), CUR = cfg.CUR; if (!(ex && ex.contains(b) && CUR && CUR.k.id === k)) return false; CUR.lesson = true; cfg.renderEx(); return true; },
      onDone: k => { const P = pst(); if (P.relearn === k) { delete P.relearn; ls.set(PK, P); } },
      listHost: () => $('#learnHost'), onClose: () => { if (cfg.views && cfg.views.cours) cfg.views.cours(); } });
    // à appeler au début de renderEx : la leçon passe avant le premier exercice d'une compétence pas encore validée
    // (ou après une idée fausse annotée) ; renvoie true si elle est affichée à la place de l'exercice
    function lessonGate(host) {
      const CUR = cfg.CUR; if (!CUR || !LS.has(CUR.k.id)) return false;
      const k = CUR.k, P = pst(), s = skS(P, k.id), fresh = !Object.keys(CUR.first).length && !CUR.done;
      if (CUR.lesson || (CUR.mode === 'path' && !CUR.review && !CUR.probe && fresh && (P.relearn === k.id || (!isVal(s) && !LS.learned(k.id))))) {
        // leçon rouverte depuis un exercice fini (« Revoir la leçon ») : on enchaîne sur l'exercice suivant
        LS.open(host, k.id, () => { const C = cfg.CUR; if (C) C.lesson = false; if (C && C.done && C.mode === 'path') nextPath({ fresh: true, user: true }); else cfg.renderEx(); });
        host.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return true;
      }
      return false;
    }
    const learnBtn = k => LS.button(k.id), lessonList = () => LS.list(), learned = k => LS.learned(k), lessonItem = qid => LS.item(qid);

    /* ---------- Onglets ---------- */
    const TABS = [...new Set(['home', 'path', 'cours', 'exos', 'blanc', ...Object.keys(cfg.views || {})])];
    function setTab(t) {
      if (cfg.EXAM && cfg.EXAM.running && t !== 'blanc') { toast('Un sujet blanc est en cours.'); t = 'blanc'; }
      if (cfg.VIEW !== t) SiteLog.add(id, { e: 'tab', v: t });
      cfg.VIEW = t;
      $$('#tabs .tab').forEach(b => b.setAttribute('aria-current', b.dataset.tab === t ? 'page' : 'false'));
      (t === 'path' ? vPath : cfg.views[t])();
      if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
      window.scrollTo(0, 0);
    }

    /* ---------- Parcours ---------- */
    function renderPathTop() {
      const el = $('#pathTop'); if (!el) return;
      const CUR = cfg.CUR, P = pst(), SK = onSK(P), nOff = cfg.SK.length - SK.length, done = SK.filter(k => isVal(skS(P, k.id))).length, f = frontier(P);
      el.innerHTML = `<section class="card"><div class="row"><div class="count"><b>${done}/${SK.length}</b><span>compétences validées${nOff ? ` · <button type="button" class="linkish" data-act="pathOff">${nOff} retirée${nOff > 1 ? 's' : ''}</button>` : ''}</span></div><span class="sp"></span>
        ${CUR && CUR.mode === 'path' && !CUR.done ? '<button type="button" class="btn btn-ghost" data-act="skip">Changer d\'exercice</button>' : `<button type="button" class="btn btn-primary btn-lg" data-act="next">${P.n ? 'Continuer' : 'Commencer'}</button>`}</div>
        <div class="bar ${done / Math.max(1, SK.length) >= .75 ? '' : done / Math.max(1, SK.length) >= .35 ? 'mid' : 'low'}" style="margin-top:12px"><i style="width:${Math.round(100 * done / Math.max(1, SK.length))}%"></i></div>
        <p class="sub" style="margin-top:8px">${f ? `Prochaine étape : <b>${esc(f.name)}</b>` : 'Tout est validé : fais un sujet blanc.'}${(() => { const d = SK.filter(k => M.due(skS(P, k.id))).length; return d ? ` · <b>${d} compétence${d > 1 ? 's' : ''} à revoir</b> : ta maîtrise y a baissé depuis ta dernière séance.` : ''; })()}</p>
        ${sprintHTML(scope().filter(k => !offIds(P).has(k.id) && !isVal(skS(P, k.id)) && !(k.intro && started(P))).length)}
        <details style="margin-top:8px"><summary class="fine" style="cursor:pointer">Comment marche la maîtrise ?</summary><ul class="fine" style="margin:8px 0 0;padding-left:18px;display:grid;gap:4px">
          <li>Un sans-faute fait monter le niveau de 25 (35 si le précédent était aussi parfait), un exercice à moitié juste de 10, un raté le fait baisser de 15. La compétence est validée à 75 % : 3 sans-faute, un à chaque niveau, dont le dernier au niveau 3 (celui du CC), et la suivante se débloque.</li>
          <li><b>La maîtrise baisse chaque jour sans pratique</b>, comme la mémoire. Au début, elle tient environ 2 jours ; chaque révision réussie après une pause la fait tenir plus longtemps (une semaine, puis un mois…). Refaire le même exercice dix fois le même jour ne l'allonge presque pas.</li>
          <li>Dès qu'une compétence validée passe sous 60 %, elle revient en révision dans le parcours, en priorité celle qui a le plus baissé.</li>
          <li>Le bouton ⋯ en haut de la page retire des compétences du parcours : il ne les propose plus, ni comme étape suivante ni en révision. Tu peux toujours les ouvrir dans la carte.</li>
          <li>Dans les 10 jours avant le CC (sprint), le premier exercice d'une compétence est un test d'entrée au niveau 3 : sans faute et sans indice, elle est validée d'office.</li></ul></details></section>`;
    }
    // bandeau du sprint : jours restants, rythme pour finir la veille, sujet blanc à J−2 (left : compétences à valider)
    function sprintHTML(left) {
      const d = sprint(); if (d == null) return '';
      const per = Math.ceil(left / Math.max(1, d - 1));
      return `<div style="margin-top:10px;padding:12px 16px;border-radius:12px;background:var(--warn-soft)"><p class="sub" style="margin:0"><b>Sprint avant le CC · ${d ? 'J−' + d : 'jour J'}.</b> ${left ? `${left} compétence${left > 1 ? 's' : ''} à valider : environ <b>${per} par jour</b> pour finir la veille.` : 'Tout est validé.'} Premier exercice de chaque compétence = test d'entrée : sans faute, elle est validée d'office.${d <= 2 || !left ? '<b>C\'est le moment du sujet blanc.</b>' : 'Sujet blanc en conditions réelles à J−2.'}</p>
        ${d <= 2 || !left ? '<div class="row" style="margin-top:10px"><button type="button" class="btn" data-tab="blanc">Faire un sujet blanc</button></div>' : ''}</div>`;
    }
    function renderMap() {
      const el = $('#pathMap'); if (!el) return;
      const CUR = cfg.CUR, P = pst(), f = frontier(P), off = offIds(P);
      // toutes les compétences s'ouvrent dans n'importe quel ordre (« Commencer » : leçon puis test d'entrée) ;
      // celles pas encore atteintes restent pâles. Chapitres sans compétence (hors du CC préparé, voir SiteSubjects.scope) : pas affichés
      el.innerHTML = cfg.CH.map((c, ci) => cfg.SK.some(k => k.ch === ci) ? `<div class="pch"><h3>${ci + 1}. ${esc(c)}</h3>${cfg.SK.filter(k => k.ch === ci).map(k => {
        const s = skS(P, k.id), no = off.has(k.id), due = !no && M.due(s), val = isVal(s) && !due, open = isVal(s) || k === f || s.n > 0, pct = Math.min(100, Math.round(eff(s)));
        return `<div class="psk ${no ? 'off' : val ? 'val' : due ? 'rev' : k === f ? 'cur' : open ? 'cur' : 'lock'}"><span class="ic">${no ? '–' : val ? '✓' : due ? '!' : k === f ? '▶' : ''}</span><span class="nm">${esc(k.name)}${no ? '<small>retirée du parcours</small>' : s.last ? `<small>${pct} %${isVal(s) ? ' · ' + M.when(s) : ''}</small>` : ''}</span>
          <div class="bar ${pct >= 100 ? '' : pct >= 40 ? 'mid' : 'low'}"><i style="width:${pct}%"></i></div><button type="button" class="btn" data-go="${k.id}">${CUR && CUR.mode === 'path' && !CUR.done && CUR.k === k ? 'Reprendre' : k === f ? 'Continuer' : open ? 'S\'entraîner' : 'Commencer'}</button></div>`;
      }).join('')}</div>` : '').join('');
    }
    function nextPath(o = {}) {
      const P = pst();
      if (!o.fresh && P.cur && skById(P.cur.id) && !offIds(P).has(P.cur.id)) { startEx(skById(P.cur.id), { resume: P.cur }); renderPathTop(); renderMap(); return; }
      const n = pickNext(P); if (!n) return;
      startEx(n.k, { review: n.review, user: o.user }); renderPathTop(); renderMap();
    }
    function vPath() {
      app.innerHTML = `<div><p class="eyebrow">Parcours guidé</p><h1>Le parcours</h1></div><div id="pathTop"></div><div id="exHost" style="display:grid;gap:16px"></div><section class="card"><h2>La carte</h2><div id="pathMap"></div></section>`;
      renderPathTop(); renderMap();
      if (cfg.CUR && cfg.CUR.mode === 'path') cfg.renderEx(); else if (pst().n || pst().cur) nextPath();
    }

    /* ---------- Sujet blanc : chrono et synchronisation ---------- */
    let tick = 0;
    const stopTick = () => clearInterval(tick);
    // rien de tapé à l'écran : l'élève compose sur papier (copie à envoyer à l'IA)
    const typed = E => Object.values(E.ans || {}).some(v => { const s = JSON.stringify(v); return !!s && !/^(""|null|\{\}|\[\]|false)$/.test(s.trim()); });
    // cfg.DUR en secondes ; cfg.clock 'ms' : 59:59, sinon 1:29:59
    function startTick() {
      clearInterval(tick); const clk = $('#clock'), EXAM = cfg.EXAM, DUR = (EXAM && EXAM.dur) || cfg.DUR;
      if (!EXAM || EXAM.done) { clk.hidden = true; return; }
      clk.hidden = false; aiBar();
      const two = n => String(n).padStart(2, '0');
      const upd = () => {
        const left = DUR - (Date.now() - EXAM.t0) / 1000, l = Math.max(0, left);
        clk.textContent = cfg.clock === 'ms' ? `${Math.floor(l / 60)}:${two(Math.floor(l % 60))}` : `${Math.floor(l / 3600)}:${two(Math.floor(l % 3600 / 60))}:${two(Math.floor(l % 60))}`;
        clk.classList.toggle('rush', left < (cfg.rush || 600));
        if (left > 0 || $('#aiModal')) return;   // copie en cours d'envoi à l'IA : rendue par la correction
        // composé sur papier (rien de tapé) : au lieu d'un 0/20, on demande la copie pour l'IA
        if (cfg.exam && !EXAM.gtest && !typed(EXAM)) { stopTick(); aiOpen(true); return; }
        cfg.submitExam(true);
      };
      upd(); tick = setInterval(upd, 1000);
    }
    // Sujet blanc modifié sur un autre appareil (account.js) : mêmes réponses ici, ou sujet rendu ou remplacé là-bas
    function examSynced() {
      const E = ls.get(EK, null), open = E && !E.closed && !E.done ? E : null, EXAM = cfg.EXAM;
      if (EXAM && EXAM.done) return;
      if (EXAM && open && open.seed === EXAM.seed) {
        EXAM.ans = Object.assign({}, open.ans);
        const typing = document.activeElement && document.activeElement.matches('#app input, #app textarea');
        if (cfg.VIEW === 'blanc' && !typing) cfg.renderExam();
        return;
      }
      if (EXAM) {
        cfg.EXAM = null; stopTick(); $('#clock').hidden = true;
        toast(open ? 'Un autre sujet blanc a été commencé sur ton autre appareil.' : 'Sujet blanc rendu sur ton autre appareil : la note est dans « Mes copies ».');
      }
      if (cfg.VIEW === 'blanc') cfg.views.blanc();
    }
    /* ---------- Sujet ciblé (points faibles) ----------
       Même durée et même barème sur 20 que le sujet blanc, mais une partie par compétence faible : pas
       encore validée dans le parcours, peu maîtrisée, ou souvent ratée dans les dernières copies.
       La page appelle examPlan(EXAM_PLAN) dans examExos, tally(it, score) pour chaque réponse corrigée,
       et ajoute examRecord() à la copie enregistrée (réussite par compétence, pour les prochains ciblages). */
    let TALLY = {}, TW = false;
    // compétence d'une réponse : it.sk (vrais CC retapés), sinon l'identifiant compétence-graine-n°
    const skOf = it => it.sk || it.id.slice(0, it.id.lastIndexOf('-', it.id.lastIndexOf('-') - 1));
    // TALLY[compétence] = [points, réponses, niveau le plus haut des exercices] ; sans niveau (vrai CC) : niveau 3.
    // Le plus haut (depuis le 04/12/2026, avant le plus bas) : une compétence entièrement juste dont une partie au moins
    // était au niveau 3 est validée, même si le sujet lui ajoutait une partie plus facile (élec num : Karnaugh format CC + variante)
    // w : poids de la réponse dans la note (algo : fonction 3, complexité 1), le même dans la réussite de la compétence
    function tally(it, sc, w = 1) { const t = TALLY[skOf(it)] || (TALLY[skOf(it)] = [0, 0, -1]); t[0] += w * sc; t[1] += w; if (w !== 1) TW = true; t[2] = Math.max(t[2], it.lv != null ? it.lv : M.TOP); return sc; }
    // réponses données dans la copie (une copie sans aucune réponse n'est pas enregistrée)
    const filled = v => v != null && (Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Object.keys(v).length > 0 : String(v).trim() !== '');
    const answered = () => Object.values((cfg.EXAM && cfg.EXAM.ans) || {}).filter(filled).length;
    /* Copie rendue → parcours. Chaque compétence du sujet compte comme un exercice de son niveau (le plus haut de ses parties) : réussie en entier au niveau 3,
       elle est validée (comme un test d'entrée réussi) ; ratée (moins de 3/4 des points) alors qu'elle était validée, elle revient tout de suite
       en révision (maîtrise sous 60 %). Renvoie les noms des compétences validées et remises en révision. */
    function examToPath(sk) {
      const P = pst(), now = Date.now(), out = { val: [], rev: [], pth: {}, pf: {} };
      Object.keys(sk).forEach(k => {
        const K = skById(k), [pts, n, lv] = sk[k]; if (!K || !n) return;
        const s = skS(P, k), r = Math.max(0, Math.min(1, pts / n)), was = isVal(s);
        const F = M.before(s, r, was, now, lv == null ? M.TOP : lv);
        s.n++; if (r === 1) { s.ok++; s.st++; s.ko = 0; } else { s.st = 0; if (r < .5) s.ko++; }
        // réussie en entier : validée d'office, comme un test d'entrée réussi. Le sujet blanc normal reprend le niveau
        // du CC pour chaque exercice (fusion, min/max au niveau 2 en algo) : un sans-faute y suffit. Sujet ciblé : niveau 3.
        if (!was && r === 1 && (F.d >= M.TOP || !(cfg.EXAM && cfg.EXAM.target))) { s.m = Math.max(s.m || 0, VAL); s.ever = true; s.S = 1; s.last = now; }
        else M.apply(s, F);
        let f = was ? 'was' : '';
        if (was && r < .75) { s.m = Math.min(s.m, M.REV - 5); out.rev.push(K.name); f = 'rev'; }
        else if (!was && isVal(s)) { out.val.push(K.name); f = 'val'; }
        out.pth[k] = [Math.round(F.base), Math.round(s.m), f]; out.pf[k] = F;   // pf : état avant, pour rejouer (prof IA)
      });
      ls.set(PK, P);
      return out;
    }
    /* Relecture du prof IA (cfg.prof.sk) : réussite des compétences recalculée avec ses points (chaque fonction garde le
       meilleur des deux, tests ou IA, avec son poids), puis maîtrise rejouée pour celles qui changent de palier (moins de
       la moitié, au moins la moitié, tout juste). Compétence pas retravaillée depuis la copie : la copie est rejouée
       telle quelle ; sinon on ajoute l'écart entre les deux résultats. Renvoie les lignes « nom : a % → b % ». */
    const tier = x => x >= 1 ? 2 : x >= .5 ? 1 : 0;
    function profPath(r, E, prof) {
      if (!cfg.prof || !cfg.prof.sk || r.ai || !r.sk) return [];
      const nsk = cfg.prof.sk(E, prof, skOf), base = cfg.prof.sk(E, {}, skOf), old = r.sk, moved = [];
      r.sk = nsk; r.skw = true; r.skp = Object.keys(nsk).filter(k => base[k] && nsk[k][0] > base[k][0] + 1e-9);
      if (!r.pth && r.ts < Date.UTC(2026, 10, 28, 0, 32)) return moved;   // copie d'avant le lien avec le parcours
      const P = pst(), pf = r.pf || (r.pf = {}), pth = r.pth || (r.pth = {});
      Object.keys(nsk).forEach(k => {
        const o = old[k], K = skById(k); if (!o || !o[1] || !K || !nsk[k][1]) return;
        const r0 = Math.max(0, Math.min(1, o[0] / o[1])), r1 = Math.max(0, Math.min(1, nsk[k][0] / nsk[k][1]));
        if (tier(r0) === tier(r1)) return;
        const s = skS(P, k), m0 = s.m || 0;
        let F = pf[k];
        // copie d'avant le 06/12/2026 (état avant pas gardé) : rejouable si c'était le premier exercice de la compétence
        if (!F && s.n === 1 && Math.abs((s.last || 0) - r.ts) < 5000) F = Object.assign(M.before({}, r0, false, s.last, o[2] == null ? M.TOP : o[2]), { now: s.last });
        if (!F) return;
        if (s.last === F.now) {
          s.ko = F.ko0; s.st = F.st0; if (r0 === 1) s.ok = Math.max(0, (s.ok || 0) - 1);
          if (r1 === 1) { s.ok = (s.ok || 0) + 1; s.st++; s.ko = 0; } else { s.st = 0; if (r1 < .5) s.ko++; }
          if (!F.was) s.ever = false;
          if (!F.was && r1 === 1 && (F.d >= M.TOP || !r.cible)) { s.m = Math.max(F.m0 || 0, VAL); s.ever = true; s.S = 1; s.last = F.now; }
          else M.apply(s, Object.assign({}, F, { r: r1 }));
          let f = F.was ? 'was' : '';
          if (F.was && r1 < .75) { s.m = Math.min(s.m, M.REV - 5); f = 'rev'; } else if (!F.was && isVal(s)) f = 'val';
          pth[k] = [Math.round(F.base), Math.round(s.m), f];
        } else {
          const a = {}, b = {}; M.apply(a, Object.assign({}, F, { r: r0 })); M.apply(b, Object.assign({}, F, { r: r1 }));
          s.m = Math.max(0, Math.min(100, m0 + b.m - a.m)); if (!s.ever) s.m = Math.min(s.m, VAL - 1);
          if (pth[k]) pth[k][1] = Math.max(0, Math.round(pth[k][1] + b.m - a.m));
        }
        pf[k] = F;
        moved.push(`${K.name} : ${Math.round(m0)} % → ${Math.round(s.m)} %`);
      });
      if (moved.length) ls.set(PK, P);
      return moved;
    }
    function examRecord() {
      const sk = {}; Object.keys(TALLY).forEach(k => { sk[k] = [Math.round(TALLY[k][0] * 100) / 100, TALLY[k][1], TALLY[k][2]]; });
      const skw = TW; TALLY = {}; TW = false;
      const a = answered();
      // copie d'un vrai CC qui se rédige sur papier : pas « vide » même sans case remplie
      if (!a && !(cfg.EXAM && cfg.EXAM.ann && annPaper(cfg.EXAM.ann))) { toast("Copie vide : elle n'est pas enregistrée."); return { sk, vide: true }; }
      const sync = examToPath(sk);
      if (sync.val.length || sync.rev.length) toast([sync.val.length ? 'Parcours : validée' + (sync.val.length > 1 ? 's' : '') + ' grâce à ce sujet : ' + sync.val.join(', ') + '.' : '', sync.rev.length ? 'À revoir dans le parcours : ' + sync.rev.join(', ') + '.' : ''].filter(Boolean).join(' '), 9000);
      return Object.assign(cfg.EXAM && cfg.EXAM.target ? { sk, cible: true } : { sk }, { a, pth: sync.pth, pf: sync.pf, ex: snap(cfg.EXAM) }, skw ? { skw: true } : {});
    }
    const examPlan = def => (cfg.EXAM && cfg.EXAM.target) || def;

    /* ---------- Vrais CC retapés (annales) ----------
       cfg.ANN = [{ id, title, sub, rules, help, dur (s), exos: [{ title, parts: [{ title?, q, items, corr }] }] }].
       Chaque réponse porte pts (barème du vrai CC) et sk (compétence du parcours) ; type 'self' = point de rédaction,
       coché après la correction (« ma copie contient vraiment … ») : lab = ce qu'il faut faire (pendant l'épreuve),
       sol = ce que la copie doit contenir (après). Note = points obtenus / total × 20. Les réponses
       dans les cases comptent dans le parcours comme des exercices de niveau 3 (examRecord → examToPath).
       La page affiche annCard() dans l'onglet Sujet blanc et, quand cfg.EXAM.ann existe : examExos → annExos(),
       renderExam → annRender(), submitExam → annSubmit(auto). Le chrono prend cfg.EXAM.dur. */
    const ANN = () => cfg.ANN || [];
    const annOf = aid => ANN().find(a => a.id === aid);
    const fmt1 = x => String((Math.round(x * 10) / 10).toFixed(1)).replace('.', ',');   // fmtP : plus bas (correction IA)
    function annExos(aid) {
      const A = annOf(aid); if (!A) return [];
      let n = 0;
      return A.exos.map(ex => {
        const parts = ex.parts.map(p => ({ title: p.title || '', q: p.q, corr: p.corr || '', items: p.items.map(it => Object.assign({}, it, { id: `ann-${aid}-${n++}` })) }));
        return { title: ex.title, parts, pts: parts.reduce((t, p) => t + p.items.reduce((u, it) => u + (it.pts || 1), 0), 0) };
      });
    }
    const annPaper = aid => annExos(aid).some(ex => ex.parts.some(p => p.items.some(it => it.type === 'self')));
    function annScore(exs, E) {
      let got = 0, tot = 0; const per = [], fb = {};
      exs.forEach(ex => {
        let g = 0;
        ex.parts.forEach(p => p.items.forEach(it => {
          const w = it.pts || 1; tot += w;
          if (it.type === 'self') { if (E.self && E.self[it.id]) g += w; return; }
          const r = cfg.check(it, E.ans[it.id] || ''); fb[it.id] = cfg.fbHTML ? cfg.fbHTML(r) : PILL[r.st]; if (r.st === 'ok') g += w;
        }));
        per.push(g); got += g;
      });
      return { got, tot, per, fb, note: tot ? 20 * got / tot : 0 };
    }
    function annRender() {
      const E = cfg.EXAM, A = E && annOf(E.ann);
      if (!A) { cfg.EXAM = null; cfg.views.blanc(); return; }
      const exs = E.exs = annExos(E.ann), S = E.done && !E.ai ? annScore(exs, E) : null, K = cfg.lesson, AIP = E.ai ? E.ai.parts : null;
      const item = it => it.type !== 'self' ? K.itemHTML(it, it.id, E.ans[it.id] || '')
        : E.done ? `<label class="ann-self"><input type="checkbox" data-annself="${it.id}"${E.self && E.self[it.id] ? ' checked' : ''}><span>${it.sol || it.lab}</span><span class="fine">${fmtP(it.pts || 1)} pt</span></label>`
        : `<p class="ann-paper"><span class="fine">Sur ta feuille :</span> ${it.lab} <span class="fine">(${fmtP(it.pts || 1)} pt)</span></p>`;
      app.innerHTML = `<div><p class="eyebrow">Vrai CC retapé${A.sub ? ' · ' + esc(A.sub) : ''}</p><h1>${esc(A.title)}</h1>${A.rules ? `<p class="sub">${A.rules}</p>` : ''}</div>`
        + exs.map((ex, i) => `<section class="card"><h2>${esc(ex.title)} <span class="fine">(${S ? `<span data-annper="${i}">${fmtP(S.per[i])}</span>/` : AIP && AIP[i] ? fmtP(AIP[i].pts) + '/' : ''}${fmtP(ex.pts)} pt${ex.pts > 1 ? 's' : ''})</span></h2>${ex.parts.map(p => `<div class="ex" style="margin-top:14px">${p.title ? `<h3 style="font:600 17px/1.3 var(--serif)">${esc(p.title)}</h3>` : ''}<div class="q">${p.q}</div><div class="items">${p.items.map(item).join('')}</div>${E.done && p.corr ? `<details class="corr" open><summary>Correction</summary><div class="expl">${p.corr}</div></details>` : ''}</div>`).join('')}</section>`).join('')
        + (E.done ? `<section class="card"><div class="row"><span class="score" id="annNote">${fmt1(S ? S.note : E.note)}</span><span class="sub">/ 20${S ? ` · <span id="annPts">${fmtP(S.got)}</span>/${fmtP(S.tot)} points au barème` : ''}</span><span class="sp"></span><button type="button" class="btn btn-primary" data-act="examNew">Nouveau sujet</button></div>
            ${S && annPaper(E.ann) ? `<p class="sub" style="margin-top:8px">Les réponses dans les cases sont notées automatiquement. Pour ce qui se rédige sur la feuille, coche ce que ta copie contient <b>vraiment</b> : la note se met à jour. Sois aussi sévère qu'un correcteur : une réponse sans justification ne rapporte pas les points de justification.</p>` : ''}</section>`
          : `<section class="card">${A.help || ''}<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn btn-primary btn-lg" data-act="submit">Rendre la copie</button></div></section>`);
      if (cfg.typeset) cfg.typeset(app);
      if (S) Object.entries(S.fb).forEach(([iid, h]) => { const fb = $(`.it[data-id="${iid}"] .fb`, app); if (fb) fb.innerHTML = h; });
      startTick();
      if (E.done) { doneExtras(); if (E.ai) aiDecorate(); else aiReview(); }
    }
    function annSubmit(auto) {
      const E = cfg.EXAM; if (!E || E.done || !E.ann) return;
      if (!auto && !confirm('Rendre la copie ?')) return;
      stopTick();
      const exs = annExos(E.ann); E.self = {};
      exs.forEach(ex => ex.parts.forEach(p => p.items.forEach(it => { if (it.type !== 'self') tally(it, cfg.check(it, E.ans[it.id] || '').st === 'ok' ? 1 : 0); })));
      const S = annScore(exs, E);
      E.done = true; E.running = false; E.note = S.note;
      const rec = examRecord();
      if (!rec.vide) { const H = ls.get(HK, []); H.push(Object.assign({ id: String(E.seed), ts: Date.now(), note: S.note, dur: Math.min(E.dur || cfg.DUR, Math.round((Date.now() - E.t0) / 1000)), ann: E.ann }, rec)); ls.set(HK, H); }
      E.closed = true; const { exs: _x, ...rest } = E; ls.set(EK, rest);   // gardé « rendu » : les autres appareils le retirent
      if (auto) toast('Temps écoulé : copie rendue.');
      annRender(); window.scrollTo(0, 0);
    }
    document.addEventListener('change', e => {
      const c = e.target.closest('[data-annself]'), E = cfg.EXAM; if (!c || !E || !E.done || !E.ann) return;
      E.self = E.self || {}; E.self[c.dataset.annself] = c.checked;
      const S = annScore(annExos(E.ann), E); E.note = S.note;
      const nt = $('#annNote'), pt = $('#annPts'); if (nt) nt.textContent = fmt1(S.note); if (pt) pt.textContent = fmtP(S.got);
      S.per.forEach((g, i) => { const el = $(`[data-annper="${i}"]`); if (el) el.textContent = fmtP(g); });
      const H = ls.get(HK, []), r = H.find(x => String(x.id) === String(E.seed)); if (r) { r.note = S.note; r.self = Object.assign({}, E.self); ls.set(HK, H); }
    });
    function annCard() {
      const L = ANN(); if (!L.length) return '';
      const H = ls.get(HK, []);
      return `<section class="card"><h2>Les vrais CC</h2><p class="sub">Les sujets des années précédentes, retapés tels quels, avec leur barème et leur durée. C'est le test le plus fiable : les sujets blancs générés sont plus faciles qu'un vrai CC.</p>
        ${L.map(a => { const mine = H.filter(r => r.ann === a.id), best = mine.length ? Math.max(...mine.map(r => +r.note || 0)) : null;
          return `<div class="row" style="padding:10px 0;border-top:1px solid var(--rule)"><div style="flex:1;min-width:220px"><b>${esc(a.title)}</b><br><span class="fine">${a.sub ? esc(a.sub) + ' · ' : ''}${Math.round((a.dur || cfg.DUR) / 60)} min${mine.length ? ` · fait ${mine.length} fois, meilleure note ${fmt1(best)}/20` : ''}</span></div><button type="button" class="btn btn-primary" data-annstart="${esc(a.id)}">Faire en conditions réelles</button></div>`; }).join('')}</section>`;
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-annstart]'); if (!b) return;
      const A = annOf(b.dataset.annstart); if (!A) return;
      if (cfg.EXAM && !cfg.EXAM.done && !confirm('Un sujet est en cours : le remplacer ?')) return;
      cfg.EXAM = { seed: newSeed(), t0: Date.now(), ans: {}, running: true, done: false, ann: A.id, dur: A.dur || cfg.DUR };
      ls.set(EK, cfg.EXAM); cfg.renderExam(); window.scrollTo(0, 0);
    });
    // les compétences à retravailler, de la plus faible à la moins faible, parmi celles déjà travaillées ou
    // atteintes dans le parcours (pas les chapitres à venir, comme la partie 2 d'ato avant le CC de la partie 1)
    function weakSkills(n = 5) {
      const P = pst(), rate = {}, f = frontier(P), fi = f ? cfg.SK.indexOf(f) : cfg.SK.length - 1;
      ls.get(HK, []).slice(-8).forEach(r => Object.keys(r.sk || {}).forEach(k => { const t = rate[k] || (rate[k] = [0, 0]); t[0] += r.sk[k][0]; t[1] += r.sk[k][1]; }));
      const off = offIds(P), SC = scope().filter(k => !off.has(k.id));
      let pool = SC.filter(k => { const i = cfg.SK.indexOf(k); return i <= fi || skS(P, k.id).n > 0 || rate[k.id]; });
      if (pool.length < n) pool = pool.concat(SC.filter(k => !pool.includes(k)).slice(0, n - pool.length));
      return pool.map(k => {
        const i = cfg.SK.indexOf(k);
        const s = skS(P, k.id), r = rate[k.id];
        const score = (isVal(s) ? 0 : 2) + (1 - eff(s) / 100) + (r && r[1] ? 2 * (1 - r[0] / r[1]) : 0);
        return { k, s, score, i };
      }).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, n);
    }
    function weakPlan() {
      const W = weakSkills();
      return W.map(({ k, s }) => [`Point faible · ${k.name}`, [[k.id, Math.max(1, levelOf(s))]], 20 / W.length]);
    }
    // bouton à côté de « Commencer » dans l'onglet Sujet blanc
    const weakButton = () => `<button type="button" class="btn btn-lg" data-act="examWeak">Sujet ciblé (points faibles)</button>
      <p class="fine" style="flex-basis:100%;order:9">Le sujet ciblé porte sur : ${weakSkills().map(w => esc(w.k.name)).join(' · ')}.</p>`;
    document.addEventListener('click', e => {
      if (!e.target.closest('[data-act="examWeak"]')) return;
      cfg.EXAM = { seed: newSeed(), t0: Date.now(), ans: {}, running: true, done: false, target: weakPlan() };
      ls.set(EK, cfg.EXAM); cfg.renderExam();
    });

    /* ---------- Copie rendue : corrigés des parties ratées masqués ----------
       Une partie dont une réponse est fausse ou vide garde son corrigé fermé (« Voir le corrigé ») : on peut
       la chercher encore hors chrono avant de lire la solution. La page appelle hideCorr() à la fin de
       renderExam quand la copie est rendue (EXAM.done), une fois les pastilles Juste / Faux / Vide posées. */
    // Retenter à chaud : dans une partie masquée, on corrige ses réponses (ou son code) puis « Vérifier mon essai ».
    // Purement local : ni la note, ni la copie enregistrée ne changent. Tout juste → « ✓ Trouvé après coup ! »
    // et le corrigé s'ouvre. La page fournit cfg.examItems (questions du sujet), cfg.check, cfg.valOf (et cfg.fbHTML).
    const barText = n => `${n} corrigé${n > 1 ? 's' : ''} masqué${n > 1 ? 's' : ''} : les parties avec une réponse fausse ou vide. Corrige tes réponses et clique sur « Vérifier mon essai », ou ouvre « Voir le corrigé ».`;
    function hideCorr() {
      doneExtras();
      if (cfg.EXAM && cfg.EXAM.ai) { aiDecorate(); return; }   // copie corrigée par une IA : ses remarques à côté du corrigé, rien de masqué
      const hidden = $$('details.corr', app).filter(det => $$('.fb .pill', det.closest('.ex') || det.parentElement).some(p => !p.classList.contains('ok')));
      hidden.forEach(det => {
        det.open = false; det.querySelector('summary').textContent = 'Voir le corrigé';
        if (cfg.examItems) det.insertAdjacentHTML('beforebegin', `<div class="row retry" style="margin-top:14px"><button type="button" class="btn btn-primary" data-act="tryPart">Vérifier mon essai</button><span class="fine" data-trymsg>Tant que le corrigé est fermé, tu peux encore chercher : modifie tes réponses ci-dessus. Ça ne change ni la note ni la copie.</span></div>`);
      });
      if (hidden.length && app.firstElementChild) app.firstElementChild.insertAdjacentHTML('afterend', `<section class="card" id="corrBar"><div class="row"><p class="sub" style="margin:0;flex:1;min-width:220px">${barText(hidden.length)}</p><button type="button" class="btn" data-act="revealAll">Tout révéler</button></div></section>`);
      aiReview();   // vérification par l'IA du site (plus bas)
    }
    async function tryPart(b) {
      const part = b.closest('.ex') || b.parentElement.parentElement, det = $('details.corr', part), msg = $('[data-trymsg]', part);
      const items = cfg.examItems().filter(it => $(`.it[data-id="${it.id}"]`, part));
      b.disabled = true; msg.textContent = 'Vérification…';
      let ok = 0;
      for (const it of items) {
        const r = await cfg.check(it, cfg.valOf(part, it.id)), fb = $(`.it[data-id="${it.id}"] .fb`, part);
        if (fb) fb.innerHTML = '<span class="fine">essai :</span> ' + (cfg.fbHTML ? cfg.fbHTML(r) : PILL[r.st] + (r.msg ? ' <span>' + esc(r.msg) + '</span>' : ''));
        if (r.st === 'ok') ok++;
      }
      b.disabled = false;
      const n = (+part.dataset.tries || 0) + 1; part.dataset.tries = n;
      if (cfg.typeset) cfg.typeset(part);
      if (ok === items.length) {
        b.closest('.retry').outerHTML = `<div class="row" style="margin-top:14px"><span class="pill ok">✓ Trouvé après coup !${n > 1 ? ` (${n} essais)` : ''}</span><span class="fine">Pas compté dans la note de la copie.</span></div>`;
        if (det) { det.open = true; det.querySelector('summary').textContent = 'Correction'; }
        const left = $$('[data-act="tryPart"]', app).length, bar = $('#corrBar');
        if (bar) { if (left) $('p', bar).textContent = barText(left); else bar.remove(); }
      } else msg.innerHTML = `<b style="color:var(--bad)">✗ Pas encore</b> : ${items.length - ok} réponse${items.length - ok > 1 ? 's' : ''} fausse${items.length - ok > 1 ? 's' : ''} ou vide${items.length - ok > 1 ? 's' : ''} (essai n° ${n}). Cherche encore, ou ouvre le corrigé.`;
    }
    // corrigé ouvert à la main : plus d'essai possible pour cette partie
    document.addEventListener('toggle', e => {
      const d = e.target, r = d.open && d.matches && d.matches('details.corr') && d.previousElementSibling;
      if (!r || !r.classList.contains('retry')) return;
      r.remove();
      const left = $$('[data-act="tryPart"]', app).length, bar = $('#corrBar');
      if (bar) { if (left) $('p', bar).textContent = barText(left); else bar.remove(); }
    }, true);
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-act="tryPart"]');
      if (t) { if (cfg.EXAM && cfg.EXAM.done) tryPart(t); return; }
      if (!e.target.closest('[data-act="revealAll"]')) return;
      $$('details.corr, details.ai-more', app).forEach(d => { d.open = true; });
      $$('.retry', app).forEach(r => r.remove());
      const bar = $('#corrBar'); if (bar) bar.remove();
    });

    /* ---------- Copie sur papier corrigée par une IA ----------
       Pendant un sujet blanc, l'élève rédige sur papier ou tablette. On génère un prompt qui contient tout le
       sujet, les réponses exactes et le corrigé détaillé de chaque partie (la vérité de référence).
       - Par défaut : l'élève ajoute les photos ou le PDF de sa copie et le site les envoie, avec ce prompt, à la
         fonction Supabase explain (mode 'grade', Gemini avec la clé de l'administrateur, compte du site requis).
         Les photos sont réduites ici (2000 px, JPEG) ; la réponse est l'objet JSON de la correction.
       - Secours (autre IA, quota atteint) : copier le prompt dans ChatGPT, Claude ou Gemini, puis coller la
         réponse ; le bloc JSON entre ===PREPA01_START=== et ===PREPA01_END=== donne les points.
       La copie est rendue avec cette note, enregistrée (« Corrigé IA ») et la maîtrise des compétences est mise à
       jour. Temps écoulé sans rien de tapé à l'écran : la fenêtre s'ouvre au lieu de rendre un 0/20.
       La page fournit cfg.exam() (les parties du sujet) et, si besoin, cfg.answerText(item). */
    const AI_RULES = {
      ato: 'Exige la configuration électronique complète (1s2 2s2 2p6…) : une notation abrégée avec un gaz rare, [Ar] ou (Ar), ne rapporte pas les points quand l\'énoncé demande la configuration complète. Exige les justifications demandées (pourquoi un ion est hydrogénoïde, comparaison de rayons ou d\'énergies d\'ionisation), les conversions et unités (nm, m, eV, J), les cases quantiques dessinées, et en partie 2 des schémas de Lewis dessinés avec tous les doublets et charges formelles.',
      algo: 'Le code est écrit à la main, sans interpréteur : vérifie la syntaxe Python (indentation, deux-points, return et non print), le respect des interdictions de l\'énoncé (max, min, sum, count…), les cas limites (liste vide, 0, un seul élément) et la justification des complexités. Une fonction correcte écrite autrement que le corrigé a tous les points ; une fonction qui ne marcherait pas si on l\'exécutait n\'a pas les points du résultat.',
      phys: 'Exige le schéma, le référentiel et le repère, le bilan des forces complet, les projections sur les axes, les expressions littérales avant toute application numérique, l\'homogénéité, les unités et le bon nombre de chiffres significatifs. Une démonstration demandée doit être menée jusqu\'au bout.',
      meca: 'Exige l\'isolement du solide, le schéma des actions mécaniques extérieures, les torseurs écrits au bon point avec toutes leurs composantes, la justification des actions transmissibles par chaque liaison, le principe fondamental de la statique écrit en entier (résultante et moment), les unités.',
      ms1: 'Exige les justifications : pas de table de vérité quand l\'énoncé l\'interdit, quantificateurs écrits dans le bon ordre, négations exactes, raisonnement annoncé (absurde, contraposée, récurrence, double inclusion) et mené jusqu\'au bout, dénombrements justifiés (ordre, répétitions, formule utilisée).',
      ma2: 'Exige les justifications : domaine de définition et de dérivabilité, continuité ou intégrabilité justifiées, développements limités démontrés quand l\'énoncé le demande, tableaux de variations complets, limites justifiées (croissances comparées, DL), calculs menés proprement jusqu\'au résultat simplifié.',
      eln: 'Exige les conversions de base détaillées (divisions successives, puissances), les tables de vérité complètes, les simplifications justifiées (propriétés de l\'algèbre de Boole nommées, tableaux de Karnaugh avec les regroupements dessinés), les schémas logiques et les chronogrammes tracés.',
      el2: 'Exige les schémas (circuit redessiné, générateur de Thévenin équivalent), le fléchage des tensions et des courants, les lois utilisées nommées (Millman, pont diviseur, lois des mailles et des nœuds), l\'équation différentielle établie, la constante de temps, les tracés demandés et les unités.'
    };
    const toText = window.SiteAIReview.toText;   // texte lisible d'un morceau de HTML (énoncés, corrigés)
    function answerOf(it) {
      const a = cfg.answerText ? cfg.answerText(it) : null;
      if (a != null && a !== '') return String(a);
      if (it.type === 'choice') { const o = (it.opts || []).find(o => String(o.v) === String(it.ans)); return o ? toText(o.t) : String(it.ans); }
      if (it.sol != null && typeof it.sol !== 'function') return toText(String(it.sol));
      if (typeof it.val === 'number') return String(+it.val.toPrecision(6)).replace('.', ',') + (it.unit ? ' ' + it.unit : '');
      if (it.ans != null) return Array.isArray(it.ans) ? it.ans.join(', ') : typeof it.ans === 'object' ? JSON.stringify(it.ans) : String(it.ans);
      return '';
    }
    const skillsOf = ex => [...new Set([].concat(...ex.parts.map(p => p.items.map(skOf))))];
    const fmtP = x => String(Math.round(x * 100) / 100).replace('.', ',');
    // api : prompt de la fonction du site (copie jointe, réponse en JSON seul) ; sinon prompt à coller dans une autre IA
    function aiPrompt(api) {
      const exs = cfg.exam(), S = window.SiteSubjects && SiteSubjects.get(id), name = S && S.name ? S.name : id;
      const L = [`Tu es un professeur correcteur exigeant à l'ESIR (prépa intégrée, CUPGE 1re année). L'étudiant t'envoie ${api ? 'ci-joint (photos ou PDF)' : 'en photo'} sa copie manuscrite pour le sujet blanc suivant : ${name}, ${Math.round(((cfg.EXAM && cfg.EXAM.dur) || cfg.DUR) / 60)} min, sans document, noté sur 20.`,
        '', 'Consignes de correction :',
        '- Corrige comme au vrai contrôle sur table : la démarche, les justifications, les schémas, les unités et la rédaction comptent, pas seulement le résultat. Un résultat juste sans justification n\'a pas tous les points.',
        '- Pour chaque partie, la solution exacte et le corrigé détaillé sont donnés ci-dessous : c\'est la référence absolue. Ne refais pas les calculs autrement et ne t\'en écarte pas.',
        '- Une partie absente ou illisible sur la photo vaut 0 point (status "vide"). Si la photo est floue, dis-le dans ton retour.',
        `- Rigueur propre à la matière : ${AI_RULES[id] || 'exige des justifications complètes.'}`,
        '- Points par multiples de 0,25, entre 0 et le barème de la partie.', '', '=== SUJET ET CORRIGÉ DE RÉFÉRENCE ==='];
      exs.forEach((ex, i) => {
        L.push('', `--- Partie ${i + 1} (idx ${i}) · ${ex.title} · barème : /${fmtP(ex.pts)} · compétences (cid) : ${skillsOf(ex).join('+')} ---`);
        ex.parts.forEach((p, j) => {
          L.push(`Question ${i + 1}.${j + 1}${p.title ? ' · ' + toText(p.title) : ''}`, toText(p.q), 'Réponses exactes attendues :');
          p.items.forEach(it => L.push(`  - ${toText(it.label || it.lab || '') || 'réponse'} : ${answerOf(it)}`));
          L.push('Corrigé détaillé :', toText(p.corr));
        });
      });
      const tpl = { v: 1, note: 0, general: 'Bilan global court…', parts: exs.map((ex, i) => ({ idx: i, cid: skillsOf(ex).join('+'), pts: 0, max: ex.pts, status: 'juste | partiel | faux | vide', good: 'Ce qui est bien rédigé et justifié…', missing: 'Ce qui manque, erreurs de rédaction ou de calcul…', advice: `Conseil précis pour avoir ${fmtP(ex.pts)}/${fmtP(ex.pts)} au vrai contrôle` })) };
      if (api) L.push('', '=== FORMAT DE TA RÉPONSE ===', `Réponds uniquement avec cet objet JSON, avec exactement une entrée par partie (idx 0 à ${exs.length - 1}) et note = somme des pts. Dans good, missing et advice, sois précis et cite ce que l'étudiant a écrit.`,
        JSON.stringify(tpl, null, 2));
      else L.push('', '=== FORMAT DE TA RÉPONSE ===', 'Fais d\'abord un retour lisible pour l\'étudiant, partie par partie. Termine OBLIGATOIREMENT par ce bloc, avec exactement une entrée par partie (idx 0 à ' + (exs.length - 1) + ') et note = somme des pts :',
        '===PREPA01_START===', JSON.stringify(tpl, null, 2), '===PREPA01_END===');
      return L.join('\n');
    }
    // lecture tolérante de la réponse collée : bloc entre balises, sinon le dernier objet JSON qui contient « parts »
    function aiParse(raw, exs) {
      const j = window.SiteAIReview.findJSON(raw);
      if (!j) throw new Error('je ne trouve pas le bloc JSON de la correction (entre ===PREPA01_START=== et ===PREPA01_END===).');
      const num = v => typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.'));
      const txt = v => String(v == null ? '' : v).trim().slice(0, 2000);
      const parts = exs.map((ex, i) => {
        const p = j.parts.find(x => num(x.idx) === i) || (j.parts.length === exs.length && j.parts[i] && j.parts[i].idx == null ? j.parts[i] : null);
        if (!p) throw new Error(`la partie ${i + 1} (idx ${i}) manque dans la correction.`);
        let pts = num(p.pts); const mx = num(p.max);
        if (isFinite(mx) && mx > 0 && Math.abs(mx - ex.pts) > 1e-9 && pts <= mx) pts = pts / mx * ex.pts;   // barème recopié autrement : ramené au vrai
        if (!isFinite(pts) || pts < 0 || pts > ex.pts + 1e-9) throw new Error(`partie ${i + 1} : ${p.pts} point(s) pour un barème de ${fmtP(ex.pts)}.`);
        pts = Math.round(pts * 100) / 100;
        const st = String(p.status || '').toLowerCase(), r = pts / ex.pts;
        return { idx: i, t: ex.title, cid: skillsOf(ex).join('+'), pts, max: ex.pts, status: ['juste', 'partiel', 'faux', 'vide'].includes(st) ? st : r >= 1 ? 'juste' : r > 0 ? 'partiel' : 'faux',
          good: txt(p.good), missing: txt(p.missing), advice: txt(p.advice) };
      });
      return { general: txt(j.general), parts, note: Math.round(parts.reduce((a, p) => a + p.pts, 0) * 100) / 100, noteIA: num(j.note) };
    }
    // la copie est rendue avec la note de l'IA : copie enregistrée, maîtrise des compétences mise à jour
    function aiFinish(raw) {
      const E = cfg.EXAM; if (!E || E.done) throw new Error('aucun sujet blanc en cours.');
      const exs = cfg.exam(), c = aiParse(raw, exs), now = Date.now();
      // vrai CC : barème en points du CC, note ramenée sur 20
      const tot = exs.reduce((a, ex) => a + ex.pts, 0), note = tot ? Math.round(c.note * 20 / tot * 100) / 100 : c.note;
      stopTick(); TALLY = {};
      Object.assign(E, { done: true, running: false, closed: true, note, ai: { general: c.general, parts: c.parts, at: now } });
      const sk = {}, rr = {};
      c.parts.forEach((p, i) => skillsOf(exs[i]).forEach(k => { const t = sk[k] || (sk[k] = [0, 0]); t[0] += p.pts / p.max; t[1]++; }));
      Object.keys(sk).forEach(k => { rr[k] = sk[k][0] / sk[k][1]; sk[k] = [Math.round(sk[k][0] * 100) / 100, sk[k][1]]; });
      const H = ls.get(HK, []);
      H.push(Object.assign({ id: String(E.seed), ts: now, note, dur: Math.min(E.dur || cfg.DUR, Math.round((now - E.t0) / 1000)), sk, ai: { general: c.general, parts: c.parts }, ex: snap(E) }, E.target ? { cible: true } : {}, E.ann ? { ann: E.ann } : {}));
      ls.set(HK, H);
      const P = pst();
      // la copie compte comme une révision de chaque compétence du sujet (sans-faute si au moins 99 %)
      Object.keys(rr).forEach(k => { if (!skById(k)) return; const s = skS(P, k), r = rr[k] >= 0.99 ? 1 : rr[k]; M.apply(s, M.before(s, r, true, now)); });
      ls.set(PK, P);
      const { exs: _x, ...rest } = E; ls.set(EK, rest);
      aiClear();
      const m = $('#aiModal'); if (m) m.remove();
      cfg.renderExam(); window.scrollTo(0, 0);
      toast(`Copie corrigée par l'IA : ${fmtP(note)}/20.`);
    }
    const aiPartHTML = p => `<div class="ai-part ${esc(p.status)}"><div class="row"><span class="pill ${p.status === 'juste' ? 'ok' : p.status === 'partiel' ? 'part' : 'bad'}">${fmtP(p.pts)}/${fmtP(p.max)} · corrigé IA</span></div>
      ${p.good ? `<p><b>Ce qui est validé</b> ${esc(p.good)}</p>` : ''}${p.missing ? `<p><b>Points perdus sur ta copie</b> ${esc(p.missing)}</p>` : ''}${p.advice ? `<p><b>Conseil DS</b> ${esc(p.advice)}</p>` : ''}</div>`;
    function aiDecorate() {
      const ai = cfg.EXAM.ai, cards = $$('section.card', app).filter(s => $('.ex', s));
      cards.forEach((card, i) => { const p = ai.parts[i]; if (!p) return; $$('.fb', card).forEach(f => { f.innerHTML = ''; }); const h = $('h2', card); if (h) h.insertAdjacentHTML('afterend', aiPartHTML(p)); });
      if (app.firstElementChild) app.firstElementChild.insertAdjacentHTML('afterend', `<section class="card ai-sum"><div class="row"><span class="pill ai">Corrigé IA</span><b>${fmtP(cfg.EXAM.note)}/20</b><span class="fine">Note donnée par l'IA sur ta copie papier, avec le corrigé du site comme référence. Les réponses tapées à l'écran ne comptent pas.</span></div>${ai.general ? `<p class="sub" style="margin-top:8px">${esc(ai.general)}</p>` : ''}</section>`);
    }
    // étiquette d'une copie dans « Mes copies » : chaque copie se rouvre (« revoir »)
    const copyTag = r => (r.ann ? ' · ' + esc((annOf(r.ann) || {}).title || 'vrai CC') : '') + (r.cible ? ' · ciblé' : '')
      + (r.ai ? ' <span class="pill ai">Corrigé IA</span>' : r.rev ? ' <span class="pill ai">Vérifié IA</span>' : '')
      + ` <button type="button" class="linkbtn" data-copy="${r.ts}">revoir</button>`;
    const dateOf = r => new Date(r.ts).toLocaleDateString('fr-FR');
    // réponses d'une copie : gardées dans la copie, sinon le dernier sujet rendu (<id>.exam.v1)
    function copyOf(r) {
      if (r.ex) return r.ex;
      const E = ls.get(EK, null);
      if (E && E.done && String(E.seed) === String(r.id)) { keepCopy(E); return E; }
      return null;
    }
    function openCopy(ts, btn) {
      const r = ls.get(HK, []).find(x => String(x.ts) === String(ts)); if (!r) return;
      if (cfg.EXAM && !cfg.EXAM.done) { toast('Un sujet blanc est en cours : rends-le avant de revoir une copie.'); return; }
      const E = copyOf(r); if (!E) return copyReport(r, btn);
      stopTick();
      cfg.EXAM = Object.assign(snap(E), { done: true, running: false, closed: true, archive: r.ts, note: r.note }, r.ai ? { ai: r.ai } : {});
      cfg.renderExam(); window.scrollTo(0, 0);
    }
    // ce que la copie a donné au parcours, compétence par compétence (r.sk, r.pth)
    function skHTML(r, tag = 'h2') {
      const ks = Object.keys(r.sk || {}).filter(k => skById(k) && r.sk[k][1]); if (!ks.length) return '';
      const pct = x => Math.round(x) + ' %';
      // copies rendues avant le 28/11/2026 : les sujets blancs ne comptaient pas encore dans le parcours
      const linked = !!r.pth || r.ts >= Date.UTC(2026, 10, 28, 0, 32);
      const line = k => {
        const [pts, n, lv] = r.sk[k], q = pts / n, P = r.pth && r.pth[k], top = lv == null || lv >= M.TOP;
        const res = r.ai ? pct(100 * q) + ' des points' : (r.skw ? `réussite ${pct(100 * q)}` : `réussite ${fmtP(pts)}/${n}`) + (r.skp && r.skp.includes(k) ? ' avec le prof IA' : '');
        const why = P && P[2] === 'val' ? '<b>validée grâce à ce sujet</b>'
          : P && P[2] === 'rev' ? 'ratée alors qu\'elle était validée : elle revient en révision'
          : P && P[2] === 'was' ? 'déjà validée'
          : !linked ? (q >= 1 ? 'tout juste' : 'pas tout juste')
          : r.ai ? 'compte comme une révision (copie corrigée par l\'IA)'
          : q >= 1 && !top ? `tout juste, mais l'exercice était de niveau ${lv + 1}${r.cible ? ' (sujet ciblé)' : ''} : pour la valider, réussis-la au niveau 3 dans le parcours`
          : q >= 1 ? 'tout juste au niveau 3'
          : 'pas validée';
        return `<li><b>${esc(skById(k).name)}</b> <span class="fine">${res}${P ? ` · maîtrise ${pct(P[0])} → ${pct(P[1])}` : ''}</span><br><span class="sub">${why}</span></li>`;
      };
      return `<${tag}>Compétences de ce sujet</${tag}><p class="sub">${linked ? '' : 'Cette copie date d\'avant le 28 novembre 2026 : elle n\'a pas compté dans le parcours. '}Dans un sujet blanc, chaque compétence compte comme un exercice du parcours. Elle se valide si toute sa partie est juste (dans un sujet ciblé, à un exercice de niveau 3) ; sinon sa maîtrise monte un peu (au moins la moitié juste) ou baisse (moins de la moitié).${r.skw ? ' Chaque réponse y pèse comme dans la note : une fonction ¾, sa complexité ¼.' : ''}${r.skp ? ' Les fonctions comptent avec la note du prof IA quand elle est meilleure que celle des tests.' : ''}</p>
        <ul class="sk-res" style="list-style:none;padding:0;margin:10px 0 0;display:grid;gap:10px">${ks.map(line).join('')}</ul>`;
    }
    // copie rendue (ou rouverte) : bandeau de la copie rouverte en haut, compétences sous la note
    function doneExtras() {
      const E = cfg.EXAM; if (!E || !E.done) return;
      const H = ls.get(HK, []), r = E.archive ? H.find(x => x.ts === E.archive) : H.filter(x => String(x.id) === String(E.seed)).pop();
      if (E.archive && r && app.firstElementChild && !$('#copyBar')) app.firstElementChild.insertAdjacentHTML('beforeend', `<div class="row" id="copyBar" style="margin-top:12px"><span class="sub" style="margin:0">Copie du ${dateOf(r)}, rendue en ${Math.max(1, Math.round(r.dur / 60))} min.</span><span class="sp"></span><button type="button" class="btn" data-act="copyClose">Retour à mes copies</button></div>`);
      const sc = $('.score', app), host = sc && sc.closest('section'), h = r && skHTML(r);
      if (host && h && !$('#skCard')) host.insertAdjacentHTML('afterend', `<section class="card" id="skCard">${h}</section>`);
    }
    // copie d'avant le 06/12/2026 dont les réponses n'ont pas été gardées : sa note, ses compétences, l'avis de l'IA
    function copyReport(r, btn) {
      const R = window.SiteAIReview, old = $('#aiReport'); if (old) old.remove();
      const host = btn.closest('section') || app.lastElementChild, H3 = t => `<h3 style="font:600 17px/1.3 var(--serif);margin-top:14px">${esc(t)}</h3>`;
      const ps = r.ai ? r.ai.parts : r.rev && R ? r.rev.parts.filter(R.hasNote) : [];
      host.insertAdjacentHTML('afterend', `<section class="card" id="aiReport"><div class="row"><h2>Copie du ${dateOf(r)} · ${fmtP(r.note)}/20</h2>${r.ai ? '<span class="pill ai">Corrigé IA</span>' : r.rev ? '<span class="pill ai">Vérifié IA</span>' : ''}<span class="sp"></span><button type="button" class="btn btn-ghost" data-act="aiReportClose">Fermer</button></div>
        <p class="sub">Les réponses de cette copie n'ont pas été gardées : seules les copies rendues depuis le 6 décembre 2026 se rouvrent en entier.</p>
        ${r.ai && r.ai.general ? `<p class="sub">${esc(r.ai.general)}</p>` : ''}${r.rev && R ? R.sumHTML('done', r.rev, r.note).replace(/^<section[^>]*>|<\/section>$/g, '').replace(/<p class="fine"[^>]*>Ses explications[\s\S]*?<\/p>/, '') : ''}
        ${skHTML(r, 'h3')}
        ${ps.map(p => H3(p.t || 'Partie ' + (p.idx + 1)) + (r.ai ? aiPartHTML(p) : R.partHTML(p, false))).join('')}</section>`);
      $('#aiReport').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-copy], [data-act="copyClose"]'); if (!b) return;
      if (b.dataset.copy) { openCopy(b.dataset.copy, b); return; }
      cfg.EXAM = null; stopTick(); cfg.views.blanc();
      const h = $$('section.card h2', app).find(x => /Mes copies/.test(x.textContent)); if (h) h.scrollIntoView({ block: 'start' });
    });
    /* ---------- Copie rendue : vérification par l'IA du site, par défaut ----------
       À chaque sujet blanc (ou vrai CC) rendu avec les réponses tapées, l'IA relit la copie (SiteAIReview, mode
       'review') : elle vérifie les verdicts du site (forme équivalente refusée, réponse fausse acceptée) et explique
       chaque erreur. La note enregistrée ne change pas : l'avis de l'IA s'affiche à côté (carte en haut, remarques
       sous le titre de chaque partie concernée). Le résultat est gardé dans la copie (r.rev) : pas de nouvel appel en
       revenant dessus, et il se relit dans « Mes copies ». Corrigé encore masqué (« Vérifier mon essai ») : seule
       l'indication « Où chercher » est visible ; ouvrir l'explication, qui donne la réponse, révèle aussi le corrigé. */
    const REV = {};
    const revRec = E => ls.get(HK, []).filter(r => String(r.id) === String(E.seed) && !r.ai).pop();
    function siteVerdict(it) {
      if (it.type === 'self') return 'sur papier (non vu)';
      const p = $(`.it[data-id="${it.id}"] .fb .pill`, app);
      if (!p) return 'non noté';
      if (p.classList.contains('ok')) return 'juste';
      if (/vide/i.test(p.textContent)) return 'vide';
      if (p.classList.contains('part')) return 'partiel';
      return 'faux';
    }
    function givenOf(it, v) {
      if (it.type === 'self') return 'sur papier';
      const empty = v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
      if (empty) return '(vide)';
      if (it.opts && it.opts.length) return [].concat(v).map(x => { const o = it.opts.find(o => String(o.v) === String(x)); return o ? toText(o.t) : String(x); }).join(', ');
      return (typeof v === 'object' ? JSON.stringify(v) : String(v)).slice(0, 1500);
    }
    // cfg.prof (algo) : { items(E) → { id: points au barème } des réponses que l'IA note comme un prof, note(E, prof) → note sur 20 }
    const fbText = it => { const f = $(`.it[data-id="${it.id}"] .fb`, app); return f ? f.textContent.replace(/\s+/g, ' ').trim().slice(0, 900) : ''; };
    function revInput(E) {
      const S = window.SiteSubjects && SiteSubjects.get(id), PM = cfg.prof && !E.ann ? cfg.prof.items(E) : {};
      const parts = cfg.exam().map(ex => ({ title: ex.title, pts: ex.pts, qs: ex.parts.map(p => ({ title: p.title, q: p.q, corr: p.corr,
        items: p.items.map(it => Object.assign({ label: it.label || it.lab || '', exp: answerOf(it), got: givenOf(it, E.ans[it.id]), st: siteVerdict(it), pts: E.ann ? (it.pts || 1) : null },
          PM[it.id] != null ? { id: it.id, prof: PM[it.id], fb: fbText(it) } : {})) })) }));
      return { name: (S && S.name) || id, dur: Math.round((E.dur || cfg.DUR) / 60), note: E.note, rules: AI_RULES[id], perItem: !!E.ann, parts };
    }
    function revSum(html) { const o = $('#aiRevSum'); if (o) o.outerHTML = html; else if (app.firstElementChild) app.firstElementChild.insertAdjacentHTML('afterend', html); }
    function revDecorate(rev) {
      const R = window.SiteAIReview;
      $$('.ai-rev, .prof-ia', app).forEach(x => x.remove());
      // note du prof IA sous chaque fonction ; corrigé encore masqué : la justification reste repliée (elle peut donner la piste)
      Object.entries(rev.prof || {}).forEach(([iid, P]) => {
        const f = $(`.it[data-id="${iid}"] .fb`, app); if (!f) return;
        const card = f.closest('section.card'), hid = !!(card && $('.retry', card));
        const B = R.PROF, det = P.hs ? '<p>Hors sujet : la fonction ne traite pas la question.</p>'
          : (P.fautes || []).length ? `<ul style="margin:4px 0 0 18px;padding:0">${P.fautes.map(x => `<li><b>−${Math.round(B.bar[x.t] * 100)} %</b> ${B.lab[x.t]}${x.q ? ' : ' + esc(x.q) : ''}</li>`).join('')}</ul>` : '';
        const body = (P.why ? `<p style="margin:4px 0 0">${esc(P.why)}</p>` : '') + det;
        f.insertAdjacentHTML('beforeend', `<div class="prof-ia" style="margin-top:8px"><span class="pill ai">Note du prof IA</span> <b>${fmtP(P.pts)}/${fmtP(P.max)} pt</b>${body ? (hid ? `<details class="ai-more" style="margin-top:4px"><summary>Pourquoi ces points</summary>${body}</details>` : body) : ''}</div>`);
      });
      $$('section.card', app).filter(s => $('.ex', s)).forEach((card, i) => { const p = rev.parts[i], h = $('h2', card); if (p && h) h.insertAdjacentHTML('afterend', R.partHTML(p, !!$('.retry', card))); });
      revSum(R.sumHTML('done', rev, cfg.EXAM.note));
      // copie vérifiée avant la notation « comme un prof » (06/12/2026) : l'IA peut relire les fonctions écrites
      const E = cfg.EXAM;
      // ou relue avec un ancien barème (rev.pv) : elle peut l'être avec le barème actuel
      if (cfg.prof && (!rev.prof || rev.pv !== R.PROF.pv) && !E.ann && !E.ai && Object.keys(cfg.prof.items(E)).length)
        $('#aiRevSum').insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:10px"><p class="sub" style="margin:0;flex:1;min-width:220px">${rev.prof
          ? 'Le barème du prof IA a changé : l\'IA relève maintenant tes fautes, et chacune retire une part fixe des points de la fonction (faute d\'écriture 10 %, oubli 15 %, erreur de logique 25 %, consigne 40 %). Fais-la relire avec ce barème : la note ne descend jamais sous celle des tests.'
          : 'Cette copie a été vérifiée avant que l\'IA note tes fonctions comme un prof. Fais-la relire : une petite faute ou une idée juste rapporte des points, et ta note ne peut que monter.'}</p><button type="button" class="btn btn-primary" data-act="aiRevRetry">${rev.prof ? 'La relire avec ce barème' : 'La relire comme un prof'}</button></div>`);
    }
    function profSkills(ts, E, prof) {
      const H = ls.get(HK, []), r = H.find(x => x.ts === ts); if (!r) return;
      const mv = profPath(r, E, prof); ls.set(HK, H);
      if (mv.length) toast('Parcours, avec la note du prof IA : ' + mv.join(' ; ') + '.', 9000);
      if (cfg.EXAM === E) { const c = $('#skCard'); if (c) c.remove(); doneExtras(); }
    }
    function aiReview(force) {
      const E = cfg.EXAM, R = window.SiteAIReview;
      if (!E || !E.done || E.ai || !cfg.exam || !R) return;
      const rec = revRec(E); if (!rec || rec.vide || rec.a === 0) return;   // copie vide (ou tout sur papier) : rien à vérifier
      if (rec.rev && !force) {
        if (rec.rev.prof && cfg.prof && !rec.skp) profSkills(rec.ts, E, rec.rev.prof);
        revDecorate(rec.rev); return;
      }
      if (E.archive && !force) { revSum(R.sumHTML('ask')); return; }   // copie rouverte : l'IA seulement sur demande
      const key = String(E.seed);
      revSum(R.sumHTML('wait'));
      if (!REV[key]) {
        const inp = revInput(E);   // lu tout de suite : les pastilles Juste / Faux posées par la page
        REV[key] = R.call({ mode: 'review', prompt: R.reviewPrompt(inp) }).then(t => R.normalize(R.findJSON(t), inp.parts)).finally(() => { delete REV[key]; });
      }
      REV[key].then(rev => {
        const H = ls.get(HK, []), r = H.filter(x => String(x.id) === key && !x.ai).pop();
        if (r && (!r.rev || force)) {
          // fonctions notées comme par un prof : chacune garde le meilleur des deux (tests ou IA), note recalculée au même barème
          if (rev.prof && cfg.prof) {
            const auto = r.auto != null ? r.auto : r.note, pn = Math.max(auto, cfg.prof.note(E, rev.prof));
            rev.noteAuto = auto; rev.noteProf = pn; r.auto = auto; r.note = pn; E.note = pn;
            const sc = cfg.EXAM === E && $('.score', app); if (sc) sc.textContent = fmt1(pn);
          }
          r.rev = rev; ls.set(HK, H);
          if (rev.prof && cfg.prof) profSkills(r.ts, E, rev.prof);
        }
        if (cfg.EXAM === E && $('#aiRevSum')) revDecorate(rev);
      }, err => {
        if (cfg.EXAM !== E || !$('#aiRevSum')) return;
        revSum(err.code === 'login' ? R.sumHTML('login') : R.sumHTML('err', null, null, err.message || String(err)));
      });
    }
    // ouvrir l'explication de l'IA (qui donne la réponse) révèle aussi le corrigé de la partie
    document.addEventListener('toggle', e => {
      const d = e.target; if (!d.open || !d.matches || !d.matches('details.ai-more')) return;
      const card = d.closest('section.card'); if (card) $$('details.corr', card).forEach(c => { c.open = true; });
    }, true);
    // bandeau du sujet en cours, puis fenêtre d'envoi de la copie
    function aiBar() {
      if (!cfg.exam || $('#aiBar') || !app.firstElementChild) return;
      app.firstElementChild.insertAdjacentHTML('afterend', `<section class="card ai-bar" id="aiBar"><div class="row"><p class="sub" style="margin:0;flex:1;min-width:220px">Tu rédiges sur papier ou sur tablette ? Envoie les photos de ta copie : l'IA la corrige (schémas, justifications, rédaction) avec le corrigé exact de ce sujet.</p><button type="button" class="btn btn-primary" data-act="aiOpen">Corriger ma copie avec l'IA</button></div></section>`);
    }
    // pages de la copie (gardées si on ferme la fenêtre, oubliées au sujet suivant)
    const AI_MAXF = 12, AI_EDGE = 2000, AI_PDF = 13e6;
    let AIF = [], aiSeed = null, aiCtl = null, aiBusy = false;
    function aiClear() { AIF.forEach(p => p.url && URL.revokeObjectURL(p.url)); AIF = []; aiSeed = null; }
    const aiSay = (t, bad, html) => { const m = $('#aiStat'); if (m) { m[html ? 'innerHTML' : 'textContent'] = t; m.classList.toggle('bad', !!bad); } };
    const isImg = f => /^image\//.test(f.type) || /\.(hei[cf]|jpe?g|png|webp)$/i.test(f.name);
    function aiAdd(list) {
      if (aiBusy) return;
      let msg = '';
      for (const f of list) {
        if (AIF.length >= AI_MAXF) { msg = `${AI_MAXF} pages au plus.`; break; }
        const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (!pdf && !isImg(f)) { msg = `${f.name} : envoie des photos ou un PDF.`; continue; }
        if (pdf && f.size > AI_PDF) { msg = `${f.name} : PDF trop lourd (13 Mo au plus).`; continue; }
        AIF.push({ f, pdf, url: pdf ? '' : URL.createObjectURL(f) });
      }
      aiFiles(); aiSay(msg, !!msg);
    }
    function aiFiles() {
      const box = $('#aiFiles'), go = $('[data-act="aiGrade"]'), add = $('#aiAdd');
      if (!box) return;
      box.innerHTML = AIF.map((p, i) => `<figure class="ai-file${p.pdf ? ' pdf' : ''}"><span class="ai-ph">${p.pdf ? 'PDF' : 'Photo'}</span>${p.url ? `<img src="${p.url}" alt="">` : `<small>${esc(p.f.name)}</small>`}
        <figcaption>${i + 1}</figcaption>${aiBusy ? '' : `<button type="button" data-act="aiDel" data-i="${i}" aria-label="Retirer la page ${i + 1}">×</button>`}</figure>`).join('');
      box.hidden = !AIF.length;
      if (go) { go.disabled = !AIF.length || aiBusy; go.textContent = aiBusy ? 'Correction en cours…' : 'Corriger ma copie'; }
      if (add) { add.classList.toggle('off', aiBusy); add.querySelector('span').textContent = AIF.length ? 'Ajouter des pages' : 'Ajouter les photos ou le PDF de ma copie'; }
    }
    const b64 = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => ko(r.error); r.readAsDataURL(blob); });
    function decode(f) {
      if (window.createImageBitmap) return createImageBitmap(f).catch(() => decodeImg(f));
      return decodeImg(f);
    }
    function decodeImg(f) {
      return new Promise((ok, ko) => { const u = URL.createObjectURL(f), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); ok(im); }; im.onerror = () => { URL.revokeObjectURL(u); ko(new Error('illisible')); }; im.src = u; });
    }
    // une page prête à envoyer : photo réduite en JPEG (fond blanc), PDF tel quel ; HEIC illisible ici → tel quel
    async function aiPage(p) {
      const f = p.f;
      if (p.pdf) return { mime: 'application/pdf', data: await b64(f) };
      try {
        const im = await decode(f), w = im.width, h = im.height, k = Math.min(1, AI_EDGE / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        if (im.close) im.close();
        const bl = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
        if (bl) return { mime: 'image/jpeg', data: await b64(bl) };
      } catch (e) { /* format que ce navigateur ne sait pas lire (HEIC sur PC) */ }
      const mime = /^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) ? f.type : /\.heif$/i.test(f.name) ? 'image/heif' : /\.heic$/i.test(f.name) ? 'image/heic' : '';
      if (!mime || f.size > 8e6) throw new Error(`${f.name} : photo illisible, reprends-la en JPEG ou envoie un PDF.`);
      return { mime, data: await b64(f) };
    }
    // envoi à la fonction explain (mode 'grade') : la réponse est l'objet JSON de la correction, en flux
    async function aiGrade() {
      if (aiBusy || !AIF.length) return;
      const E = cfg.EXAM, A = window.SiteAccount;
      if (!E || E.done) { aiSay('Ce sujet blanc est déjà rendu.', true); return; }
      aiBusy = true; aiFiles();
      try {
        const token = A && A.accessToken ? await A.accessToken().catch(() => null) : null;
        const C = window.QCM_CONFIG || {};   // chargé avec la session (account.js)
        if (!token || !C.supabaseUrl) throw Object.assign(new Error('login'), { code: 'login' });
        aiSay('Préparation des pages…');
        const files = [];
        for (const p of AIF) files.push(await aiPage(p));
        const ko = Math.round(files.reduce((a, f) => a + f.data.length, 0) * 3 / 4 / 1024);
        aiSay(`Envoi de la copie (${ko >= 1024 ? fmtP(Math.round(ko / 102.4) / 10) + ' Mo' : ko + ' ko'})…`);
        aiCtl = new AbortController();
        const n = cfg.exam().length;
        const text = await window.SiteAIReview.call({ mode: 'grade', prompt: aiPrompt(true), files }, { signal: aiCtl.signal, onText: t => {
          const k = (t.match(/"idx"\s*:/g) || []).length;
          aiSay(k ? `L'IA corrige la partie ${Math.min(k, n)} sur ${n}…` : 'L\'IA lit ta copie…');
        } });
        aiBusy = false;
        try { aiFinish(text); } catch (err) { throw new Error(/PREPA01/.test(err.message) ? "réponse de l'IA illisible, réessaie." : err.message + ' Réessaie.'); }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (err.code === 'login') { aiSay('Connecte-toi d\'abord sur <a href="../#compte">l\'accueil du site</a> (même compte sur tous tes appareils), ou utilise une autre IA ci-dessous.', true, true); const d = $('#aiOther'); if (d) d.open = true; }
        else { aiSay('Correction impossible : ' + (err.message || err), true); if (err.code === 'quota') { const d = $('#aiOther'); if (d) d.open = true; } }
      } finally { aiBusy = false; aiCtl = null; aiFiles(); }
    }
    function aiOpen(late) {
      const old = $('#aiModal'); if (old) old.remove();
      if (aiSeed !== cfg.EXAM.seed) { aiClear(); aiSeed = cfg.EXAM.seed; }
      const prompt = aiPrompt();
      document.body.insertAdjacentHTML('beforeend', `<div class="ai-modal" id="aiModal" role="dialog" aria-modal="true" aria-labelledby="aiTitle"><div class="ai-box">
        <div class="row"><h2 id="aiTitle">Corriger ma copie avec l'IA</h2><span class="sp"></span><button type="button" class="btn btn-ghost" data-act="aiClose" aria-label="Fermer">✕</button></div>
        ${late ? '<p class="ai-late">Temps écoulé : pose le stylo et envoie ta copie.</p>' : ''}
        <p class="sub">Prends ta copie en photo, une photo par page, ou ajoute le PDF de ta tablette. L'IA du site la corrige avec le corrigé exact de ce sujet ; la note est enregistrée dans « Mes copies ».</p>
        <div class="ai-files" id="aiFiles" hidden></div>
        <div class="row ai-acts">
          <label class="btn ai-add" id="aiAdd"><input type="file" id="aiInput" accept="image/*,application/pdf,.heic,.heif" multiple><span>Ajouter les photos ou le PDF de ma copie</span></label>
          <button type="button" class="btn btn-primary" data-act="aiGrade" disabled>Corriger ma copie</button>
        </div>
        <p class="fine">Pages à plat, bien éclairées et dans l'ordre (${AI_MAXF} au plus). L'IA peut se tromper : relis sa correction avec le corrigé.</p>
        <p class="fine ai-stat" id="aiStat" role="status" aria-live="polite"></p>
        <details class="ai-other" id="aiOther"><summary>Avec une autre IA (ChatGPT, Claude…), par copier-coller</summary>
          <p class="fine">1. Copie le prompt de correction et colle-le dans l'IA avec la photo ou le PDF de ta copie. Il contient le sujet, les réponses exactes et le corrigé détaillé.</p>
          <div class="row"><button type="button" class="btn" data-act="aiCopy">Copier le prompt</button><span class="fine" id="aiCopied"></span></div>
          <details><summary class="fine" style="cursor:pointer">Voir le prompt</summary><textarea class="ai-text" id="aiPrompt" readonly>${esc(prompt)}</textarea></details>
          <p class="fine">2. Colle toute sa réponse ici : la copie sera rendue avec sa note.</p>
          <textarea class="ai-text" id="aiPaste" placeholder="Colle ici la réponse de l'IA…"></textarea>
          <div class="row"><button type="button" class="btn" data-act="aiImport">Importer la correction</button><span class="fine" id="aiMsg" role="status"></span></div>
        </details>
      </div></div>`);
      aiFiles();
    }
    function aiClose() {
      if (aiCtl) aiCtl.abort();
      const m = $('#aiModal'); if (m) m.remove();
    }
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-act^="ai"]'); if (!b) return;
      const act = b.dataset.act;
      if (act === 'aiOpen') { if (cfg.EXAM && !cfg.EXAM.done) aiOpen(); }
      else if (act === 'aiClose') aiClose();
      else if (act === 'aiReportClose') { const r = $('#aiReport'); if (r) r.remove(); }
      else if (act === 'aiGrade') aiGrade();
      else if (act === 'aiRevRetry') aiReview(true);
      else if (act === 'aiDel') { if (aiBusy) return; const p = AIF.splice(+b.dataset.i, 1)[0]; if (p && p.url) URL.revokeObjectURL(p.url); aiFiles(); aiSay(''); }
      else if (act === 'aiCopy') {
        const t = $('#aiPrompt'), done = ok => { $('#aiCopied').textContent = ok ? 'Copié : colle-le dans l\'IA avec la photo de ta copie.' : 'Copie impossible : ouvre « Voir le prompt » et copie-le à la main.'; };
        const fallback = () => { try { t.closest('details').open = true; t.select(); done(document.execCommand('copy')); } catch (err) { done(false); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(() => done(true), fallback); else fallback();
      } else if (act === 'aiImport') {
        try { aiFinish($('#aiPaste').value); } catch (err) { const m = $('#aiMsg'); if (m) { m.textContent = 'Import impossible : ' + (err.message || err); m.style.color = 'var(--bad)'; } }
      }
    });
    // pages choisies, ou glissées sur la fenêtre (PC)
    document.addEventListener('change', e => { if (e.target.id === 'aiInput') { aiAdd([...e.target.files]); e.target.value = ''; } });
    document.addEventListener('dragover', e => { if (e.target.closest && e.target.closest('#aiModal')) e.preventDefault(); });
    document.addEventListener('drop', e => { if (e.target.closest && e.target.closest('#aiModal')) { e.preventDefault(); aiAdd([...e.dataTransfer.files]); } });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#aiModal') && !aiBusy) aiClose(); });

    // Progression venue d'un autre appareil
    function wireAccount() {
      const A = window.SiteAccount; if (!A) return;
      A.on('data', keys => {
        if (keys.includes(EK)) examSynced();
        if (!keys.some(k => k.startsWith(id + '.'))) return;
        const CUR = cfg.CUR;
        if (CUR && CUR.mode === 'path' && !CUR.done && !Object.keys(CUR.first).length && !Object.keys(CUR.ans).length) cfg.CUR = null;
        if (cfg.VIEW === 'path') vPath(); else if (cfg.VIEW === 'home') cfg.views.home();
      });
    }

    /* ---------- Événements communs ---------- */
    document.addEventListener('change', e => { if (e.target.type === 'radio') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
    document.addEventListener('toggle', e => { const CUR = cfg.CUR; if (CUR && !CUR.done && e.target.matches && e.target.matches('#exHost details.corr') && e.target.open) { CUR.peek = true; saveCur(); } }, true);
    // thème clair / sombre / automatique (même réglage sur tout le site)
    (function () {
      const ICON = { sun: '☀', moon: '☾', auto: '◐' }, KEY = 'qcm-maths-theme', btn = $('#themeBtn');
      function apply(t) { if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; btn.textContent = ICON[t === 'auto' ? 'auto' : t === 'light' ? 'sun' : 'moon']; btn.dataset.mode = t; btn.title = 'Thème : ' + ({ auto: 'automatique', light: 'clair', dark: 'sombre' })[t]; }
      let t = 'auto'; try { t = localStorage.getItem(KEY) || 'auto'; } catch (e) { /* ignore */ }
      apply(t);
      btn.addEventListener('click', () => { const nx = ({ auto: 'light', light: 'dark', dark: 'auto' })[btn.dataset.mode]; try { localStorage.setItem(KEY, nx); } catch (e) { /* ignore */ } apply(nx); });
    })();
    if (window.SiteAccount) wireAccount(); else window.addEventListener('siteaccount', wireAccount, { once: true });

    /* ---------- Menu « ⋯ » : retirer des compétences du parcours ---------- */
    (function () {
      const theme = $('#themeBtn'); if (!theme || $('#pathMenuBtn')) return;
      theme.insertAdjacentHTML('beforebegin', '<button type="button" class="icon-btn" id="pathMenuBtn" data-act="pathOff" aria-label="Compétences du parcours" title="Compétences du parcours">⋯</button>');
    })();
    function offOpen() {
      const old = $('#offModal'); if (old) old.remove();
      const P = pst(), off = offIds(P), SC = new Set(scope().map(k => k.id));
      const row = k => { const s = skS(P, k.id); return `<label class="offrow"><input type="checkbox" data-off="${k.id}"${off.has(k.id) ? '' : ' checked'}><span>${esc(k.name)}</span><small>${isVal(s) ? (M.due(s) ? 'à revoir' : 'validée') : s.n ? Math.round(eff(s)) + ' %' : ''}</small></label>`; };
      const chs = cfg.CH.map((c, ci) => { const L = cfg.SK.filter(k => k.ch === ci); return L.length ? `<div class="offch"><div class="row"><h3>${ci + 1}. ${esc(c)}</h3><span class="sp"></span><button type="button" class="linkish" data-offch="${ci}">tout ${L.every(k => off.has(k.id)) ? 'remettre' : 'retirer'}</button></div>${L.map(row).join('')}</div>` : ''; }).join('');
      const out = cfg.SK.filter(k => !SC.has(k.id)).length;
      document.body.insertAdjacentHTML('beforeend', `<div class="ai-modal" id="offModal" role="dialog" aria-modal="true" aria-labelledby="offTitle"><div class="ai-box">
        <div class="row"><h2 id="offTitle">Compétences du parcours</h2><span class="sp"></span><button type="button" class="btn btn-ghost" data-act="offClose" aria-label="Fermer">✕</button></div>
        <p class="sub">Décoche ce que tu ne veux plus travailler : le parcours ne le propose plus, ni comme étape suivante ni en révision. Tu peux toujours l'ouvrir à la main dans la carte. Ta maîtrise est gardée, et tu peux tout remettre quand tu veux.</p>
        <div class="row"><button type="button" class="btn" data-act="offAll">Tout remettre</button>${out ? '<button type="button" class="btn" data-act="offScope">Garder seulement le prochain CC</button>' : ''}</div>
        ${chs}</div></div>`);
    }
    function offSet(ids) {
      const P = pst(); P.off = { ids: [...new Set(ids)].filter(i => skById(i)), t: Date.now() };
      const CUR = cfg.CUR;
      // exercice du parcours en cours sur une compétence retirée : abandonné, le parcours passe à la suite
      if (P.cur && P.off.ids.includes(P.cur.id)) { P.cur = null; P.curT = Date.now(); }
      if (CUR && CUR.mode === 'path' && !CUR.done && P.off.ids.includes(CUR.k.id)) cfg.CUR = null;
      ls.set(PK, P);
      if (cfg.VIEW === 'path') vPath(); else if (cfg.VIEW === 'home') cfg.views.home();
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-act="pathOff"],[data-act="offClose"],[data-act="offAll"],[data-act="offScope"],[data-offch]');
      if (!a) { const m = $('#offModal'); if (m && e.target === m) m.remove(); return; }
      const act = a.dataset.act;
      if (act === 'pathOff') return offOpen();
      if (act === 'offClose') { $('#offModal').remove(); return; }
      if (act === 'offAll') offSet([]);
      else if (act === 'offScope') { const SC = new Set(scope().map(k => k.id)); offSet(cfg.SK.filter(k => !SC.has(k.id)).map(k => k.id)); }
      else { const ci = +a.dataset.offch, L = cfg.SK.filter(k => k.ch === ci).map(k => k.id), o = offIds(pst()); offSet(L.every(i => o.has(i)) ? [...o].filter(i => !L.includes(i)) : [...o, ...L]); }
      offOpen();
    });
    document.addEventListener('change', e => {
      const id = e.target.dataset && e.target.dataset.off; if (!id) return;
      const o = offIds(pst()); if (e.target.checked) o.delete(id); else o.add(id);
      offSet([...o]); offOpen();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#offModal')) $('#offModal').remove(); });

    // à appeler à la fin du script de la page : ouvre l'onglet de l'adresse (#path, #blanc…)
    function start() {
      if (window.SiteSubjects && SiteSubjects.get(id) && ![SiteSubjects.get(id).skills, (SiteSubjects.get(id).cc1 || []).length].includes(cfg.SK.length)) console.warn(`subjects.js : ${id} a ${cfg.SK.length} compétences, pas ${SiteSubjects.get(id).skills}`);
      SiteLog.watch(id);
      const boot = () => { const h = location.hash.slice(1); setTab(TABS.includes(h) ? h : 'home'); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    }

    { const E0 = ls.get(EK, null); if (E0 && E0.done) keepCopy(E0); }
    return { $, $$, app, esc, ls, toast, rng, G, newSeed, PILL, PK, HK, EK, VAL, MMAX, skById, pst, skS, isVal, levelOf, frontier, pickNext, build,
      startEx, saveCur, finish, setTab, renderPathTop, renderMap, nextPath, vPath, startTick, stopTick, examSynced, start,
      tally, examRecord, examPlan, annCard, annExos, annRender, annSubmit, weakSkills, weakPlan, weakButton, hideCorr, doneExtras, copyTag, aiPrompt, aiParse,
      credit, decorateEx, lessonGate, learnBtn, lessonList, learned, lessonItem };
  };
})();
