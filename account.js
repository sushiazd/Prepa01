/* =====================================================================
   Compte du site et synchronisation des données entre appareils.
   - Un seul compte Supabase pour tout le site : la session est partagée par toutes les pages
     (même domaine), donc se connecter sur l'accueil connecte aussi toutes les pages.
   - Les données locales listées dans SYNC (parcours, copies et sujet blanc en cours de chaque matière…) sont copiées dans la table
     user_data, une ligne par clé, et fusionnées à chaque ouverture de page ou retour sur l'onglet.
   Usage : <script defer src="account.js"></script>          → toujours chargé (accueil)
           <script defer src="../account.js" data-lazy></script> → seulement si une session existe
   API : SiteAccount.on('change' | 'status' | 'data', f), .user, .profile, .status,
         .signIn(email, pw), .signUp(email, pw, pseudo), .signOut(), .touch(key), .syncNow()
         .sendReset(email) (lien « mot de passe oublié »), .recovery, .setPassword(pw), .skipRecovery()
         .qrLogin(el) (QR de connexion), .qrInfo(id), .qrApprove(id) (validation depuis le téléphone)
         .accessToken() (jeton de session pour les fonctions du serveur, ex. explain de gemini.js)
         .presence (Map id → 'on' | 'afk' des comptes qui ont le site ouvert), on('presence', f)
   ===================================================================== */
(function () {
  'use strict';
  const script = document.currentScript;
  const ROOT = new URL('.', script.src).href;
  const lazy = script.hasAttribute('data-lazy');
  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.2/dist/umd/supabase.js';
  const META = 'site.sync.v1';          // { owner, t: {clé: modif. locale ms}, s: {clé: dernière synchro ms} }

  /* ---------- Lien « mot de passe oublié » reçu par e-mail ----------
     Le lien ouvre le site avec #access_token=…&type=recovery (ou ?code=… avec type=recovery). Seul l'accueil
     sait afficher le choix du nouveau mot de passe : si le lien tombe sur une autre page (Site URL de Supabase
     réglée sur maths/ par exemple), on renvoie tout de suite vers l'accueil avec le même lien. */
  const RECOV = 'site.recovery.v1';
  const fromMail = /type=recovery/.test(location.hash + location.search);
  if (fromMail && location.href.split(/[?#]/)[0] !== ROOT && location.href.split(/[?#]/)[0] !== ROOT + 'index.html') {
    location.replace(ROOT + location.search + location.hash);
    return;
  }
  let recovery = false;
  try { recovery = fromMail || sessionStorage.getItem(RECOV) === '1'; if (recovery) sessionStorage.setItem(RECOV, '1'); } catch (e) { recovery = fromMail; }
  const endRecovery = () => { recovery = false; try { sessionStorage.removeItem(RECOV); } catch (e) { /* ignore */ } };

  /* ---------- Clés synchronisées et règles de fusion ---------- */
  const newestSkill = P => Math.max(0, ...Object.values((P && P.sk) || {}).map(s => s.last || 0));
  const SYNC = {
    // parcours : compétence par compétence, on garde la plus récemment travaillée
    'elec.path.v1': (L, R) => {
      const top = newestSkill(L) >= newestSkill(R) ? L : R, sk = {};
      new Set([...Object.keys(L.sk || {}), ...Object.keys(R.sk || {})]).forEach(id => {
        const a = (L.sk || {})[id], b = (R.sk || {})[id];
        sk[id] = !a ? b : !b ? a : (a.last || 0) > (b.last || 0) || ((a.last || 0) === (b.last || 0) && a.n >= b.n) ? a : b;
      });
      // exercice en cours : celui touché le plus récemment par l'élève (curT)
      const c = (L.curT || 0) >= (R.curT || 0) ? L : R;
      // compétences retirées du parcours (menu « ⋯ ») : le réglage changé le plus récemment
      const off = ((L.off && L.off.t) || 0) >= ((R.off && R.off.t) || 0) ? L.off : R.off;
      return Object.assign({}, top, { sk, n: Math.max(L.n || 0, R.n || 0), cur: c.cur || null, curT: c.curT || 0 }, off ? { off } : {});
    },
    // compteurs : on garde le plus avancé (additionner compterait deux fois les mêmes réponses)
    'elec.stats.v1': (L, R) => {
      const out = Object.assign({}, R, L), big = (a, b) => !a ? b : !b ? a : (a.n || 0) >= (b.n || 0) ? a : b;
      ['ex2', 'ex3', 'ex4'].forEach(k => { out[k] = big(L[k], R[k]); });
      out.demo = {}; new Set([...Object.keys(L.demo || {}), ...Object.keys(R.demo || {})]).forEach(id => { out.demo[id] = big((L.demo || {})[id], (R.demo || {})[id]); });
      return out;
    },
    // copies rendues : union par identifiant
    'elec.hist.v1': (L, R, localWins) => {
      const m = new Map();
      (localWins ? [R, L] : [L, R]).forEach(arr => (Array.isArray(arr) ? arr : []).forEach(r => { if (r && r.id) m.set(r.id, r); }));
      // copies vides (rendues sans aucune réponse) retirées, ici et dans la base (subjects.js : realCopy)
      const keep = window.SiteSubjects && SiteSubjects.realCopy ? SiteSubjects.realCopy : () => true;
      return [...m.values()].filter(keep).sort((a, b) => a.ts - b.ts);
    },
    'elec.plan.v1': null,                // le plus récent gagne
    'elec.ccdate.v1': null,
    'planning.v1': null,                 // lien d'export de l'emploi du temps (le plus récent gagne)
    // sujet blanc en cours : commencé sur un appareil, fini sur un autre. Une copie rendue ou abandonnée
    // reste enregistrée avec closed: true, pour qu'un appareil resté sur le sujet ne le fasse pas revenir.
    'elec.exam.v1': (L, R, localWins) => {
      const id = E => String(E.id != null ? E.id : E.seed != null ? E.seed : E.t0);
      const nw = localWins ? L : R, old = localWins ? R : L;
      if (id(L) !== id(R)) return nw;                   // deux sujets différents : le dernier touché gagne
      if (L.closed || R.closed) return L.closed ? L : R; // même sujet rendu d'un côté : il est rendu
      return Object.assign({}, nw, { ans: Object.assign({}, old.ans, nw.ans) });   // réponses des deux appareils
    },
  };
  ['ato', 'algo', 'phys', 'meca', 'ms1', 'ma2', 'el2', 'eln', 'm3', 'mec3', 'el3', 'thc', 'thp', 'eln3', 'alg3'].forEach(p => { SYNC[p + '.exam.v1'] = SYNC['elec.exam.v1']; });
  // atomistique : mêmes règles que l'élec (parcours compétence par compétence, copies réunies)
  SYNC['ato.path.v1'] = SYNC['elec.path.v1'];
  SYNC['ato.hist.v1'] = SYNC['elec.hist.v1'];
  // leçons « Comprendre » : finie d'un côté = finie ; sinon l'étape la plus avancée
  SYNC['ato.learn.v1'] = (L, R) => {
    const out = {};
    new Set([...Object.keys(L || {}), ...Object.keys(R || {})]).forEach(id => {
      const a = (L || {})[id] || {}, b = (R || {})[id] || {};
      out[id] = a.done || b.done ? { i: 0, done: Math.max(a.done || 0, b.done || 0) } : { i: Math.max(a.i || 0, b.i || 0) };
    });
    return out;
  };
  SYNC['algo.path.v1'] = SYNC['elec.path.v1'];
  SYNC['algo.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['phys.path.v1'] = SYNC['elec.path.v1'];
  SYNC['phys.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['meca.path.v1'] = SYNC['elec.path.v1'];
  SYNC['meca.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['ms1.path.v1'] = SYNC['elec.path.v1'];
  SYNC['ms1.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['ma2.path.v1'] = SYNC['elec.path.v1'];
  SYNC['ma2.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['m3.path.v1'] = SYNC['elec.path.v1'];   // L2 : Maths S3
  SYNC['m3.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['mec3.path.v1'] = SYNC['elec.path.v1'];   // L2 : Méca S3
  SYNC['mec3.hist.v1'] = SYNC['elec.hist.v1'];
  ['el3', 'thc', 'thp', 'eln3', 'alg3'].forEach(p => { SYNC[p + '.path.v1'] = SYNC['elec.path.v1']; SYNC[p + '.hist.v1'] = SYNC['elec.hist.v1']; });   // L2 : autres CC
  SYNC['el2.path.v1'] = SYNC['elec.path.v1'];
  SYNC['el2.hist.v1'] = SYNC['elec.hist.v1'];
  SYNC['eln.path.v1'] = SYNC['elec.path.v1'];
  SYNC['eln.hist.v1'] = SYNC['elec.hist.v1'];
  ['elec', 'algo', 'phys', 'meca', 'ms1', 'ma2', 'el2', 'eln', 'm3', 'mec3', 'el3', 'thc', 'thp', 'eln3', 'alg3'].forEach(p => { SYNC[p + '.learn.v1'] = SYNC['ato.learn.v1']; });
  // journal d'activité de chaque page (SiteLog, core.js) : union par identifiant, dans l'ordre, les 2 500 derniers
  SYNC['elec.log.v1'] = (L, R) => {
    const m = new Map();
    [R, L].forEach(arr => (Array.isArray(arr) ? arr : []).forEach(e => { if (e && e.id) m.set(e.id, e); }));
    return [...m.values()].sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-2500);
  };
  ['ato', 'algo', 'phys', 'meca', 'ms1', 'ma2', 'el2', 'eln', 'm3', 'mec3', 'el3', 'thc', 'thp', 'eln3', 'alg3'].forEach(p => { SYNC[p + '.log.v1'] = SYNC['elec.log.v1']; });
  // temps passé sur le site : un total par appareil (dv), on garde le plus grand de chaque appareil
  // (additionner compterait deux fois les mêmes secondes) ; le total du compte = somme des appareils
  const TIME = 'site.time.v1', DEV = 'site.dev.v1';
  SYNC[TIME] = (L, R) => {
    const dv = {};
    [L, R].forEach(x => Object.entries((x && x.dv) || {}).forEach(([d, s]) => { if (typeof s === 'number' && s > (dv[d] || 0)) dv[d] = s; }));
    return { dv };
  };
  // année choisie sur l'accueil (« L1 » ou « L2 ») : le dernier choix gagne
  SYNC['site.year.v1'] = (L, R, localWins) => localWins ? L : R;
  // Wrap 2026 (accueil, wrap/) : { seen: mise en avant déjà montrée, open: Wrap déjà ouvert }, la première date gagne
  SYNC['site.wrap.v1'] = (L, R) => {
    const o = {};
    ['seen', 'open'].forEach(k => { const v = [L && L[k], R && R[k]].filter(x => typeof x === 'number' && x > 0); if (v.length) o[k] = Math.min(...v); });
    return o;
  };
  const KEYS = Object.keys(SYNC);

  /* ---------- Outils ---------- */
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const put = (k, v) => { try { if (v === undefined || v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const listeners = {};
  const emit = (ev, d) => (listeners[ev] || []).forEach(f => { try { f(d); } catch (e) { console.warn(e); } });
  const meta = () => { const m = get(META, {}) || {}; m.t = m.t || {}; m.s = m.s || {}; return m; };

  let sb = null, user = null, profile = null, status = 'off', userSeq = 0;
  let pushT = null, pulling = false, lastPull = 0, readyFn;
  const ready = new Promise(r => { readyFn = r; });
  const setStatus = s => { status = s; emit('status', s); };

  const A = window.SiteAccount = {
    ROOT, KEYS, ready,
    on(ev, f) { (listeners[ev] = listeners[ev] || []).push(f); },
    get client() { return sb; },
    get user() { return user; },
    get profile() { return profile; },
    get status() { return status; },
    get presence() { return pres; },
    get configured() { const C = window.QCM_CONFIG || {}; return !!(C.supabaseUrl && C.supabaseAnonKey); },
    touch(key) {
      if (!SYNC.hasOwnProperty(key)) return;
      const m = meta(); m.t[key] = Date.now(); put(META, m);
      if (!user) return;
      clearTimeout(pushT); pushT = setTimeout(push, 1200);
    },
    syncNow: () => pull(true),
    // jeton de la session (pour appeler une fonction du serveur au nom du compte), null sans connexion
    async accessToken() {
      if (!hasSession()) return null;
      await boot(true);
      const { data } = await sb.auth.getSession();
      return (data && data.session && data.session.access_token) || null;
    },
    // arrivé par le lien « mot de passe oublié » : l'accueil demande le nouveau mot de passe
    get recovery() { return recovery && !!user; },
    async sendReset(email) {
      await boot(true);
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: ROOT });
      if (error) throw error;
    },
    async setPassword(password) {
      await boot(true);
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw error;
      endRecovery(); emit('change', user);
    },
    skipRecovery() { endRecovery(); emit('change', user); },
    async signIn(email, password) { await boot(true); const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; },
    async signUp(email, password, pseudo) {
      await boot(true);
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { pseudo } } });
      if (error) throw error;
      return !!data.session;
    },
    async signOut() {
      if (!sb) return;
      clearTimeout(pushT);                        // dernières modifs envoyées avant de partir
      for (let i = 0; pulling && i < 50; i++) await new Promise(r => setTimeout(r, 100));
      await push();
      // scope local : se déconnecter ici ne déconnecte pas les autres appareils (par défaut, Supabase ferme
      // toutes les sessions du compte, et le téléphone qui sert à valider les QR codes se retrouvait hors ligne)
      await sb.auth.signOut({ scope: 'local' });
      // comme le QCM maths : les données restent sur le compte mais quittent cet appareil
      KEYS.forEach(k => put(k, null));
      put('qcmhub.controls.v1', []); put('qcmhub.attempts.v1', []); put('qcmhub.owner.v1', null);
      // épreuve de maths en cours (copiée sur le compte), questions déjà vues, groupe ouvert, contrôles regardés
      ['qcmhub.session.v2', 'qcmhub.seen.v1', 'qcmhub.group.v1', 'qcmhub.spec.v1'].forEach(k => put(k, null));
      put(META, {});
      emit('data', KEYS);
    }
  };

  try { window.dispatchEvent(new Event('siteaccount')); } catch (e) { /* ignore */ }

  /* ---------- Synchronisation ----------
     Toujours « lire, fusionner, puis écrire » : un envoi n'écrase jamais ce qu'un autre appareil
     a enregistré entre-temps. Une clé est « à envoyer » tant que sa modif. locale (t) est plus
     récente que sa dernière synchro réussie (s). */
  let again = false;
  async function pull(force) {
    if (!user) return;
    if (pulling) { again = true; return; }
    if (!force && Date.now() - lastPull < 20000) return;
    const uid = user.id, still = () => user && user.id === uid;
    pulling = true; setStatus('sync');
    try {
      const m = meta();
      // données locales d'un autre compte : on ne les mélange pas
      if (m.owner && m.owner !== uid) { KEYS.forEach(k => put(k, null)); m.t = {}; m.s = {}; }
      if (!m.owner) KEYS.forEach(k => { if (get(k, null) != null && !m.t[k]) m.t[k] = Date.now(); });   // données faites sans compte : on les garde
      m.owner = uid; put(META, m);
      const { data, error } = await sb.from('user_data').select('key,value,updated_at').eq('user_id', uid).in('key', KEYS);
      if (error) throw error;
      if (!still()) return;
      const m2 = meta(), snap = Date.now();     // relu : une modif. a pu arriver pendant la requête
      const R = new Map((data || []).map(r => [r.key, r])), changed = [], up = [];
      KEYS.forEach(k => {
        const loc = get(k, null), row = R.get(k), rem = row ? row.value : null, rt = row ? Date.parse(row.updated_at) : 0;
        const dirty = (m2.t[k] || 0) > (m2.s[k] || 0);
        const localWins = dirty && (m2.t[k] || 0) >= rt;
        let val;
        if (loc == null) val = rem;
        else if (rem == null) val = loc;
        else if (SYNC[k]) val = SYNC[k](loc, rem, localWins);
        else val = localWins ? loc : rem;
        if (!same(val, loc)) { put(k, val); changed.push(k); }
        if (val != null && !same(val, rem)) up.push(k);
      });
      if (up.length) await upsert(uid, up);
      // synchro réussie : seulement maintenant on marque les clés comme envoyées
      const m3 = meta(); KEYS.forEach(k => { m3.s[k] = snap; }); put(META, m3);
      lastPull = Date.now();
      if (still()) { setStatus('ok'); if (changed.length) emit('data', changed); }
    } catch (e) { console.warn('Synchronisation', e); if (still()) setStatus(/user_data/.test(String(e && e.message)) ? 'notable' : 'err'); }
    finally { pulling = false; if (again) { again = false; pull(true); } }
  }
  async function upsert(uid, keys) {
    const now = new Date().toISOString();
    const rows = keys.map(k => ({ user_id: uid, key: k, value: get(k, null), updated_at: now })).filter(r => r.value != null);
    if (!rows.length) return;
    const { error } = await sb.from('user_data').upsert(rows);
    if (error) throw error;
  }
  function push() {
    if (!user) return Promise.resolve();
    const m = meta();
    if (!KEYS.some(k => (m.t[k] || 0) > (m.s[k] || 0))) return Promise.resolve();
    return pull(true);
  }

  /* ---------- Session ---------- */
  async function setSession(session) {
    const uid = session ? session.user.id : null;
    if ((user && user.id) === uid && (uid || status !== 'off')) return;
    const seq = ++userSeq;
    user = session ? session.user : null; profile = null;
    presJoin();
    if (!user) { endRecovery(); setStatus('off'); emit('change', null); readyFn(); return; }
    const { data } = await sb.from('profiles').select('id,pseudo,visible').eq('id', uid).maybeSingle();
    if (seq !== userSeq) return;
    profile = data || { id: uid, pseudo: (user.user_metadata && user.user_metadata.pseudo) || 'moi' };
    emit('change', user); readyFn();
    // sur les pages des matières aussi, l'emploi du temps (dates des CC) est relu en arrière-plan
    if (!window.SitePlanning) load(ROOT + 'planning.js?v=2026112401').catch(() => {});
    await pull(true);
  }

  const load = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
  function hasSession() {
    try { for (let i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return true; } catch (e) { /* ignore */ }
    return false;
  }
  let booting = null;
  function boot(force) {
    if (booting) return booting;
    if (lazy && !force && !hasSession()) { readyFn(); return Promise.resolve(); }
    booting = (async () => {
      if (!window.QCM_CONFIG) await load(ROOT + 'config.js');
      if (!A.configured) throw new Error('Site non relié à sa base de données (config.js).');
      if (!window.supabase || !window.supabase.createClient) await load(SUPABASE_JS);
      sb = window.supabase.createClient(window.QCM_CONFIG.supabaseUrl, window.QCM_CONFIG.supabaseAnonKey);
      // jamais de requête attendue dans ce rappel (blocage possible de supabase-js) : on diffère
      sb.auth.onAuthStateChange((ev, session) => setTimeout(() => {
        if (ev === 'PASSWORD_RECOVERY') { recovery = true; try { sessionStorage.setItem(RECOV, '1'); } catch (e) { /* ignore */ } }
        if (ev === 'SIGNED_OUT') endRecovery();
        setSession(session).then(() => { if (ev === 'PASSWORD_RECOVERY') emit('change', user); });
      }, 0));
    })();
    booting.catch(e => { console.warn('Compte indisponible', e); readyFn(); });
    return booting;
  }

  /* ---------- Connexion par QR code ----------
     L'appareil à connecter affiche un QR (A.qrLogin(el)) ; le téléphone déjà connecté le scanne, ce qui ouvre
     l'accueil avec ?qr=<id>, et valide (A.qrInfo / A.qrApprove). Côté serveur : fonction « qr-login »
     (supabase/functions/qr-login). Le QR ne contient que l'id : le secret qui récupère la session reste ici. */
  const QR_JS = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  // en test local (localhost), le téléphone ne peut pas ouvrir l'adresse du PC : le QR mène au site en ligne,
  // qui valide via le serveur, et c'est bien l'onglet local qui se connecte
  const QR_ROOT = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? 'https://sushiazd.github.io/Prepa01/' : ROOT;
  async function qrCall(body) {
    await boot(true);
    const C = window.QCM_CONFIG, h = { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey };
    if (body.a === 'info' || body.a === 'approve') {
      const { data } = await sb.auth.getSession();
      if (data && data.session) h.Authorization = 'Bearer ' + data.session.access_token;
    }
    const r = await fetch(C.supabaseUrl + '/functions/v1/qr-login', { method: 'POST', headers: h, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && (body.a === 'info' || body.a === 'approve')) {
      // session fermée côté serveur (déconnexion ailleurs, mot de passe changé) : on l'oublie ici aussi, sans
      // effacer la progression de l'appareil, pour que le formulaire de connexion réapparaisse
      await sb.auth.signOut({ scope: 'local' }).catch(() => {});
      const e = new Error('Session expirée'); e.code = 'session'; throw e;
    }
    if (!r.ok) { const e = new Error(j.error || 'Erreur ' + r.status); e.code = 'server'; throw e; }
    return j;
  }
  function agentName() {
    const u = navigator.userAgent || '';
    const os = /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(u) ? 'Android'
      : /CrOS/.test(u) ? 'Chromebook' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Appareil';
    const br = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'navigateur';
    return os + ' · ' + br;
  }
  A.qrInfo = id => qrCall({ a: 'info', id });
  A.qrApprove = id => qrCall({ a: 'approve', id });
  // affiche le QR dans el et connecte cet appareil dès qu'un téléphone l'a validé ; s'arrête quand el quitte la page
  A.qrLogin = function (el) {
    let alive = true, n = 0, t = null, cur = null;
    const gone = () => !alive || !el.isConnected;
    const msg = (txt, btn) => { const m = el.querySelector('[data-qr-msg]'); if (m) m.innerHTML = txt + (btn ? ' <button type="button" data-qr-new style="font:inherit;font-weight:600;color:inherit;background:none;border:0;padding:0;text-decoration:underline;cursor:pointer">Nouveau QR code</button>' : ''); };
    const img = html => { const q = el.querySelector('[data-qr-img]'); if (q) q.innerHTML = html; };
    el.innerHTML = `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        <div data-qr-img style="background:#fff;padding:10px;border-radius:12px;width:168px;height:168px;display:grid;place-items:center;flex:none"></div>
        <div style="flex:1;min-width:200px;display:grid;gap:6px">
          <b style="font-size:16px">Se connecter avec son téléphone</b>
          <span style="font-size:14px;line-height:1.45;opacity:.8">Scanne ce code avec l'appareil photo d'un téléphone déjà connecté au site, puis valide sur le téléphone : cet appareil se connecte sans mot de passe.</span>
          <span data-qr-msg style="font-size:13px;opacity:.65"></span>
        </div></div>`;
    el.addEventListener('click', e => { if (e.target.closest('[data-qr-new]')) { n = 0; clearTimeout(t); fresh(); } });
    async function fresh() {
      if (gone()) return;
      if (++n > 5) { img('<span style="color:#555;font-size:13px;text-align:center">Code expiré</span>'); msg('Code expiré.', true); return; }
      msg('');
      try {
        cur = await qrCall({ a: 'create', agent: agentName() });
        if (!window.QRCode) await load(QR_JS);
      } catch (e) { console.warn('QR de connexion', e); msg('QR code indisponible (connexion au serveur).', true); return; }
      if (gone()) return;
      img(''); const q = el.querySelector('[data-qr-img]');
      new window.QRCode(q, { text: QR_ROOT + '?qr=' + cur.id, width: 148, height: 148, colorDark: '#121211', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M });
      q.title = '';
      t = setTimeout(poll, 2000);
    }
    async function poll() {
      if (gone()) return;
      if (document.hidden) { t = setTimeout(poll, 3000); return; }
      let r;
      try { r = await qrCall({ a: 'poll', id: cur.id, secret: cur.secret }); } catch (e) { t = setTimeout(poll, 4000); return; }
      if (gone()) return;
      if (r.status === 'expired') { fresh(); return; }
      if (r.status !== 'ok') { t = setTimeout(poll, 2000); return; }
      msg('Validé sur le téléphone, connexion…');
      const { error } = await sb.auth.verifyOtp({ token_hash: r.token_hash, type: 'magiclink' });
      if (error) { console.warn('Connexion QR', error); msg('La connexion a échoué.', true); }
    }
    t = setTimeout(fresh, 0);      // el peut être placé dans la page juste après cet appel
    return () => { alive = false; clearTimeout(t); };
  };

  /* ---------- Temps passé sur le site ----------
     Compté seulement pour un compte connecté, onglet visible et action de l'utilisateur dans les 2 dernières
     minutes (lire une leçon sans toucher l'écran plus longtemps ne compte pas). Envoyé au plus toutes les 2 min,
     et au départ de la page. Le temps d'avant cette mesure n'est pas connu. */
  const TICK = 5000, IDLE = 120000;
  let lastAct = Date.now(), lastTick = Date.now(), lastFlush = 0, unsent = false;
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel', 'mousemove'].forEach(ev => window.addEventListener(ev, () => { lastAct = Date.now(); }, { passive: true, capture: true }));
  function devId() { let d = get(DEV, null); if (!d) { d = Math.random().toString(36).slice(2, 10); put(DEV, d); } return d; }
  function flushTime(force) {
    if (!user || !unsent || (!force && Date.now() - lastFlush < 120000)) return;
    lastFlush = Date.now(); unsent = false; A.touch(TIME);
  }
  setInterval(() => {
    const now = Date.now(), dt = Math.min(now - lastTick, 2 * TICK); lastTick = now;
    if (!user || document.hidden || now - lastAct > IDLE) return;
    const t = get(TIME, null) || {}, dv = t.dv || (t.dv = {}), id = devId();
    dv[id] = Math.round(((dv[id] || 0) + dt / 1000) * 10) / 10;
    put(TIME, t); unsent = true; flushTime(false);
  }, TICK);

  /* ---------- Présence (pastilles de la page moi/) ----------
     Chaque onglet d'un compte connecté rejoint le canal temps réel « site-presence » (clé = id du compte) avec
     s = 'on' (onglet visible et action dans les 2 dernières minutes) ou 'afk' (site ouvert, sinon). Rien n'est
     écrit en base et rien d'autre n'est envoyé : un compte sans onglet ouvert sort du canal (absent).
     SiteAccount.presence = Map(id → 'on' | 'afk'), événement 'presence' à chaque changement. */
  let pch = null, pUid = null, pS = null, pres = new Map();
  const presNow = () => (document.hidden || Date.now() - lastAct > IDLE ? 'afk' : 'on');
  function presTrack(force) {
    if (!pch || !pch.ok) return;
    const s = presNow();
    if (!force && s === pS) return;
    pS = s; pch.ch.track({ s }).catch(() => { pS = null; });
  }
  function presJoin() {
    const uid = user ? user.id : null;
    if (pUid === uid) return;
    if (pch) { sb.removeChannel(pch.ch); pch = null; }
    pUid = uid; pS = null; pres = new Map(); emit('presence', pres);
    if (!uid || !sb || !sb.channel) return;
    const ch = sb.channel('site-presence', { config: { presence: { key: uid } } }), me = pch = { ch, ok: false };
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState(), m = new Map();
      Object.keys(st).forEach(id => { const l = st[id] || []; if (l.length) m.set(id, l.some(x => x.s === 'on') ? 'on' : 'afk'); });
      pres = m; emit('presence', pres);
    });
    // à chaque (re)connexion du canal, on renvoie l'état
    ch.subscribe(s => { if (pch !== me) return; me.ok = s === 'SUBSCRIBED'; if (me.ok) presTrack(true); });
  }
  setInterval(() => presTrack(false), TICK);
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel', 'mousemove'].forEach(ev => window.addEventListener(ev, () => { if (pS === 'afk') presTrack(false); }, { passive: true, capture: true }));

  document.addEventListener('visibilitychange', () => { presTrack(false); if (document.hidden) { flushTime(true); if (pushT) { clearTimeout(pushT); push(); } } else { lastTick = Date.now(); pull(false); } });
  window.addEventListener('online', () => pull(true));
  window.addEventListener('pagehide', () => { flushTime(true); if (pushT) { clearTimeout(pushT); push(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => boot(false)); else boot(false);
})();
