/* =====================================================================
   « Demander à l'IA » : un bouton sous chaque bloc où l'aide a du sens (exercice du parcours ou des exos, partie
   d'un exercice, étape d'une leçon « Comprendre »). Un clic ouvre un panneau où Gemini explique le bloc (sans
   donner la réponse), puis on peut poser des questions de suite.
   - Jamais dans les sujets blancs, annales, épreuves, QCM notés, Hardcore, problème du jour, tests de
     positionnement : là, le but est de mesurer son vrai niveau. La page ne met le bouton que là où il a sa place.
   - Bouton : <button type="button" class="btn btn-ghost gem-ask" data-gem-ask>…</button> dans le bloc. Le bloc
     envoyé est le plus proche de [data-gem-block], .qb, .ex, .learn, .card ; pour une partie (.qb), le début de
     l'exercice (.exo) part en contexte.
   - Envoyé : la matière (titre de la page), le texte du bloc (formules en LaTeX), les réponses déjà tapées, et la
     correction seulement si elle est ouverte. La fonction Supabase « explain » appelle l'API Gemini avec la clé de
     l'administrateur, vérifie la connexion au site, applique les quotas et note chaque question (moi/).
   - Événement « siteai » (detail.block) envoyé à chaque demande : core.js et elec le comptent comme un indice.
   - Secours : « Ouvrir dans Gemini » copie le prompt et ouvre gemini.google.com (à coller soi-même).
   ===================================================================== */
(function () {
  'use strict';
  if (window.SiteGemini) return;
  const GEMINI = 'https://gemini.google.com/app';
  const MARKED = 'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js';
  const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  const MAX = 5000, CTX = 2500;             // taille max du bloc et du contexte envoyés
  const touch = matchMedia('(pointer:coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- texte d'un nœud, formules en LaTeX ---------- */
  const BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|TR|TABLE|SECTION|ARTICLE|HEADER|FOOTER|PRE|BLOCKQUOTE|DETAILS|SUMMARY|FIGURE|FIGCAPTION|LABEL)$/;
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|CANVAS|VIDEO|AUDIO|IFRAME|INPUT|TEXTAREA|SELECT)$/i;   // i : les balises SVG sont en minuscules
  const OURS = /^gem-/;
  function texOf(k) {
    const a = k.querySelector('annotation[encoding="application/x-tex"]');
    if (!a) return k.textContent;
    const t = a.textContent.trim();
    return k.classList.contains('katex-display') ? `$$${t}$$` : `$${t}$`;
  }
  function toText(node, live) {
    let out = '';
    (function walk(n) {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1 && n.nodeType !== 11) return;
      if (n.nodeType === 1) {
        if (n.tagName === 'INPUT') {
          if (/^(radio|checkbox)$/.test(n.type)) { if (n.checked) out += ' ⟨coché⟩ '; }
          else if (!/^(button|submit|hidden)$/.test(n.type) && n.value.trim()) out += ` ⟨ma réponse : ${n.value.trim()}⟩ `;
          return;
        }
        if (n.tagName === 'TEXTAREA') { if (n.value.trim()) out += `\n⟨ma réponse : ${n.value.trim()}⟩\n`; return; }
        if (OURS.test(n.id) || SKIP.test(n.tagName) || n.tagName === 'BUTTON' || n.classList.contains('gem-ask')) return;
        if (n.tagName === 'DETAILS' && !n.open) return;   // correction repliée : pas envoyée
        if (n.classList.contains('katex-display')) { out += '\n' + texOf(n) + '\n'; return; }
        if (n.classList.contains('katex')) { out += texOf(n); return; }
        if (live && (n.hidden || getComputedStyle(n).display === 'none')) return;
        if (n.tagName === 'BR') { out += '\n'; return; }
      }
      const blk = n.nodeType === 1 && BLOCK.test(n.tagName);
      if (blk) out += '\n';
      for (const c of n.childNodes) walk(c);
      if (blk) out += '\n';
      if (n.nodeType === 1 && (n.tagName === 'TD' || n.tagName === 'TH')) out += ' | ';
    })(node);
    return out.replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------- bloc d'un bouton → { kind, title, sel, ctx, solved } ---------- */
  const BLOCKS = '[data-gem-block], .qb, .ex, .learn, .card';
  function clip(t, n) { return t.length > n ? t.slice(0, n).trim() + ' […]' : t; }
  function blockOf(b) {
    const box = b.closest(BLOCKS) || b.parentElement;
    const learn = box.classList.contains('learn');
    const exo = box.classList.contains('qb') ? box.closest('.exo, [data-gem-block], .card') : null;
    const h = (exo || box).querySelector('h1, h2, h3');
    const sel = clip(toText(box, true), MAX);
    let ctx = '';
    if (exo) {
      // une partie d'un exercice : l'énoncé commun et les parties précédentes (corrections repliées retirées), en contexte
      const c = exo.cloneNode(true), orig = [...exo.querySelectorAll('details')], i = [...exo.querySelectorAll('.qb')].indexOf(box);
      [...c.querySelectorAll('details')].forEach((d, j) => { if (orig[j] && !orig[j].open) d.remove(); });
      [...c.querySelectorAll('.qb')].forEach((q, j) => { if (j >= i) q.remove(); });
      ctx = clip(toText(c, false), CTX);
    }
    const solved = !!box.querySelector('details[open]') || !!box.querySelector('.lwhy');
    return { kind: learn ? 'learn' : 'ex', title: h ? h.textContent.trim() : '', sel, ctx, solved };
  }

  const subject = () => (document.title || '').split('·')[0].trim() || 'mes révisions';
  function prompt(g) {
    const what = g.kind === 'learn' ? 'cette étape d\'une leçon' : g.ctx ? 'cette partie d\'un exercice' : 'cet exercice';
    const parts = [`Je révise « ${subject()} » pour un contrôle et j'ai besoin d'aide sur ${what}${g.title ? ` (« ${g.title} »)` : ''} :`];
    if (g.ctx) parts.push(`L'énoncé de l'exercice (début et parties précédentes) :\n"""\n${g.ctx}\n"""`);
    parts.push(`"""\n${g.sel}\n"""`);
    if (/⟨ma réponse|⟨coché/.test(g.sel)) parts.push('Les ⟨ma réponse : …⟩ sont ce que j\'ai déjà tapé, ⟨coché⟩ ce que j\'ai coché.');
    parts.push(g.kind === 'learn'
      ? `Je ne comprends pas bien cette explication. Réexplique-la autrement, plus simplement, avec un exemple concret, ` +
        `et dis-moi ce qu'il faut en retenir.`
      : g.solved
      ? `La correction est affichée ci-dessus. Explique-la-moi étape par étape, sans en sauter : d'où vient chaque ligne, ` +
        `quelle loi ou quelle propriété est utilisée, et ce que j'aurais dû reconnaître dans l'énoncé pour y penser.`
      : `Je bloque. Aide-moi à démarrer : explique ce qu'on me demande, les notions et la méthode à utiliser, ` +
        `et par quoi commencer. Ne me donne pas la réponse : ni le résultat, ni la bonne option, ni la solution. ` +
        `Si j'ai déjà répondu, ne me dis pas si c'est juste : dis-moi seulement où regarder si ma démarche a un problème.`);
    parts.push('Reste au niveau de mon cours, sans notions plus avancées. Écris les formules en LaTeX.');
    return parts.join('\n\n');
  }

  /* ---------- outils ---------- */
  const loaded = {};
  function load(src, css) {
    return loaded[src] || (loaded[src] = new Promise((ok, ko) => {
      const e = document.createElement(css ? 'link' : 'script');
      if (css) { e.rel = 'stylesheet'; e.href = src; } else { e.src = src; }
      e.onload = ok; e.onerror = () => { delete loaded[src]; ko(new Error('Chargement impossible : ' + src)); };
      document.head.appendChild(e);
    }));
  }
  function copy(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, () => legacy(t));
    return Promise.resolve(legacy(t));
  }
  function legacy(t) {
    const ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove(); return ok;
  }
  function accountRoot() {
    if (window.SiteAccount && SiteAccount.ROOT) return SiteAccount.ROOT;
    const s = document.querySelector('script[src*="gemini.js"]');
    return s ? new URL('.', s.src).href : '/';
  }

  /* ---------- rendu : Markdown + formules ---------- */
  let libs = null;
  function loadLibs() {
    return libs || (libs = Promise.all([
      window.marked ? 0 : load(MARKED),
      window.katex ? 0 : load(KATEX + 'katex.min.js'),
      document.querySelector('link[href*="katex"]') ? 0 : load(KATEX + 'katex.min.css', true)
    ]).then(() => {
      window.marked.use({ gfm: true, breaks: true, renderer: { html: h => esc(h) } });   // pas de HTML brut de Gemini
    }).catch(e => { libs = null; throw e; }));
  }
  function render(md) {
    if (!window.marked || !window.katex) return '<p>' + esc(md).replace(/\n/g, '<br>') + '</p>';
    const math = [];
    const keep = (tex, disp) => '\u0000M' + (math.push({ tex, disp }) - 1) + '\u0000';
    const src = md
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(t, true))
      .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => keep(t, true))
      .replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => keep(t, false))
      .replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$(?!\d)/g, (_, p, t) => p + keep(t, false));
    let html = window.marked.parse(src);
    html = html.replace(/\u0000M(\d+)\u0000/g, (_, i) => {
      const m = math[+i];
      try { return window.katex.renderToString(m.tex, { displayMode: m.disp, throwOnError: false }); }
      catch (e) { return esc(m.tex); }
    });
    return html;
  }

  /* ---------- style ---------- */
  const css = document.createElement('style');
  css.textContent = `
.gem-ask{display:inline-flex;align-items:center;gap:6px}
.gem-ask svg{width:14px;height:14px;flex:none}
#gem-panel .gem-ico{width:15px;height:15px;flex:none}
#gem-toast{position:fixed;z-index:2147483002;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;pointer-events:none;
  max-width:min(92vw,420px);padding:10px 16px;border-radius:12px;background:#1f1f1f;color:#fff;text-align:center;
  font:500 13.5px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);transition:opacity .2s,transform .2s}
#gem-toast.on{opacity:1;transform:translate(-50%,0)}
#gem-panel{--bg:#fff;--fg:#1c1c1e;--mut:#6b6b70;--line:#e6e6ea;--soft:#f4f4f6;--acc:#5b6cff;
  position:fixed;z-index:2147483001;top:0;right:0;bottom:0;width:min(440px,100vw);display:flex;flex-direction:column;
  background:var(--bg);color:var(--fg);box-shadow:-8px 0 30px rgba(0,0,0,.18);border-left:1px solid var(--line);
  font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transform:translateX(105%);transition:transform .22s ease}
#gem-panel.dark{--bg:#18181b;--fg:#ececf0;--mut:#a0a0a8;--line:#2e2e34;--soft:#232328;--acc:#8b97ff}
#gem-panel.on{transform:none}
#gem-panel *{box-sizing:border-box}
#gem-panel .gem-head{display:flex;align-items:center;gap:9px;padding:14px 14px 12px 18px;border-bottom:1px solid var(--line);flex:none}
#gem-panel .gem-head b{font-size:15.5px;flex:1}
#gem-panel .gem-x{border:0;background:none;color:var(--mut);font-size:24px;line-height:1;width:34px;height:34px;border-radius:8px;cursor:pointer}
#gem-panel .gem-x:hover{background:var(--soft);color:var(--fg)}
#gem-panel .gem-body{flex:1;overflow-y:auto;padding:16px 18px 8px;overscroll-behavior:contain}
#gem-panel .gem-q{margin:0 0 14px;padding:10px 12px;border-left:3px solid var(--acc);background:var(--soft);border-radius:0 10px 10px 0;
  font-size:13.5px;color:var(--mut);max-height:7.5em;overflow:hidden;position:relative;white-space:pre-wrap}
#gem-panel .gem-q.user{border-left-color:var(--mut);max-height:none}
#gem-panel .gem-q.md{white-space:normal}
#gem-panel .gem-q.md p{margin:0 0 4px}
#gem-panel .gem-q .katex-display{margin:4px 0}
#gem-panel .gem-a{margin:0 0 18px;overflow-wrap:break-word}
#gem-panel .gem-a h1,#gem-panel .gem-a h2,#gem-panel .gem-a h3,#gem-panel .gem-a h4{font-size:15.5px;margin:16px 0 6px;line-height:1.35}
#gem-panel .gem-a p{margin:0 0 10px}
#gem-panel .gem-a ul,#gem-panel .gem-a ol{margin:0 0 10px;padding-left:22px}
#gem-panel .gem-a li{margin:3px 0}
#gem-panel .gem-a code{background:var(--soft);padding:1px 5px;border-radius:5px;font-size:.9em}
#gem-panel .gem-a pre{background:var(--soft);padding:10px 12px;border-radius:8px;overflow-x:auto}
#gem-panel .gem-a pre code{background:none;padding:0}
#gem-panel .gem-a .katex-display{overflow-x:auto;overflow-y:hidden;padding:2px 0}
#gem-panel .gem-a table{border-collapse:collapse;margin:0 0 10px;font-size:14px}
#gem-panel .gem-a td,#gem-panel .gem-a th{border:1px solid var(--line);padding:4px 8px}
#gem-panel .gem-wait{color:var(--mut);font-size:14px}
#gem-panel .gem-wait::after{content:'';display:inline-block;width:1.2em;text-align:left;animation:gemdots 1.2s steps(4) infinite}
@keyframes gemdots{0%{content:''}25%{content:'.'}50%{content:'..'}75%{content:'...'}}
#gem-panel .gem-err{padding:12px 14px;border-radius:10px;background:var(--soft);font-size:14px;margin:0 0 14px}
#gem-panel .gem-err a,#gem-panel .gem-err button{color:var(--acc);font:inherit;font-weight:600;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}
#gem-panel .gem-foot{flex:none;border-top:1px solid var(--line);padding:10px 12px calc(10px + env(safe-area-inset-bottom))}
#gem-panel form{display:flex;gap:8px;align-items:flex-end}
#gem-panel textarea{flex:1;resize:none;border:1px solid var(--line);background:var(--soft);color:var(--fg);border-radius:12px;
  padding:9px 12px;font:inherit;font-size:14.5px;max-height:120px;min-height:40px;outline:none}
#gem-panel textarea:focus{border-color:var(--acc)}
#gem-panel .gem-send{border:0;background:var(--acc);color:#fff;border-radius:12px;height:40px;padding:0 14px;font:600 14px system-ui,sans-serif;cursor:pointer}
#gem-panel .gem-send:disabled{opacity:.45;cursor:default}
#gem-panel .gem-links{display:flex;justify-content:space-between;gap:10px;margin-top:7px;font-size:12px;color:var(--mut)}
#gem-panel .gem-links button{background:none;border:0;padding:0;color:var(--mut);font:inherit;text-decoration:underline;cursor:pointer}
@media (max-width:640px){
  #gem-panel{top:auto;width:100vw;height:86vh;border-left:0;border-top:1px solid var(--line);border-radius:16px 16px 0 0;
    box-shadow:0 -8px 30px rgba(0,0,0,.2);transform:translateY(105%)}
}
@media print{.gem-ask,#gem-toast,#gem-panel{display:none!important}}`;

  // un dégradé par icône : celui d'un élément caché (le bouton) ne s'affiche pas ailleurs
  const ICON = id => '<svg class="gem-ico" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#4f8cff"/><stop offset=".55" stop-color="#9b72f6"/><stop offset="1" stop-color="#e0669a"/></linearGradient></defs>' +
    '<path fill="url(#' + id + ')" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>';

  const toast = document.createElement('div');
  toast.id = 'gem-toast'; toast.setAttribute('role', 'status');
  const panel = document.createElement('aside');
  panel.id = 'gem-panel'; panel.setAttribute('aria-label', 'Explication de Gemini'); panel.setAttribute('aria-hidden', 'true');
  panel.innerHTML = `<div class="gem-head">${ICON('gem-g2')}<b>Explication</b><button type="button" class="gem-x" aria-label="Fermer">×</button></div>
    <div class="gem-body"></div>
    <div class="gem-foot"><form><textarea rows="1" placeholder="Une question sur l'explication ?" aria-label="Question de suite"></textarea>
      <button class="gem-send" type="submit">Envoyer</button></form>
      <div class="gem-links"><span>Gemini peut se tromper : vérifie avec ton cours.</span><button type="button" class="gem-open">Ouvrir dans Gemini</button></div></div>`;
  const body = panel.querySelector('.gem-body'), form = panel.querySelector('form'), ta = panel.querySelector('textarea'), send = panel.querySelector('.gem-send');

  let toastT = 0;
  let chat = [], busy = false, ctrl = null, firstPrompt = '';

  function say(t) {
    toast.textContent = t; toast.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 4200);
  }

  /* ---------- panneau ---------- */
  function isDark() {
    const t = document.documentElement.dataset.theme;
    if (t === 'dark') return true;
    if (t === 'light') return false;
    let n = document.body, c;
    while (n && (c = getComputedStyle(n).backgroundColor) && /rgba\(0, 0, 0, 0\)|transparent/.test(c)) n = n.parentElement;
    const m = (c || '').match(/\d+/g);
    if (!m) return matchMedia('(prefers-color-scheme: dark)').matches;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128;
  }
  function openPanel() {
    panel.classList.toggle('dark', isDark());
    panel.classList.add('on'); panel.setAttribute('aria-hidden', 'false');
  }
  function closePanel() {
    panel.classList.remove('on'); panel.setAttribute('aria-hidden', 'true');
    if (ctrl) ctrl.abort();
  }
  const scrollEnd = () => { body.scrollTop = body.scrollHeight; };
  function addBlock(cls, html) {
    const d = document.createElement('div'); d.className = cls; d.innerHTML = html; body.appendChild(d); scrollEnd(); return d;
  }

  async function ask(b) {
    const g = blockOf(b);
    if (!g.sel.replace(/\s/g, '')) return;
    firstPrompt = prompt(g);
    chat = [{ role: 'user', text: firstPrompt }];
    body.innerHTML = '';
    addBlock('gem-q', esc((g.kind === 'learn' ? 'Leçon' : g.solved ? 'Correction' : 'Exercice') + (g.title ? ' · ' + g.title : '')));
    openPanel();
    document.dispatchEvent(new CustomEvent('siteai', { detail: { block: b.closest(BLOCKS) } }));
    await run();
  }

  async function run() {
    if (busy) return;
    busy = true; send.disabled = true;
    const out = addBlock('gem-a', '<span class="gem-wait">Gemini réfléchit</span>');
    let text = '', last = 0;
    const paint = force => {
      const now = Date.now();
      if (!force && now - last < 90) return;
      last = now;
      const near = body.scrollHeight - body.scrollTop - body.clientHeight < 60;
      out.innerHTML = render(text);
      if (near) scrollEnd();
    };
    try {
      const token = window.SiteAccount && SiteAccount.accessToken ? await SiteAccount.accessToken() : null;
      if (!token) throw Object.assign(new Error('login'), { code: 'login' });
      const C = window.QCM_CONFIG || {};
      ctrl = new AbortController();
      const r = await fetch(C.supabaseUrl + '/functions/v1/explain', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + token },
        body: JSON.stringify({ messages: chat, page: location.pathname })
      });
      if (!r.ok || !r.body) {
        const j = await r.json().catch(() => ({}));
        throw Object.assign(new Error(j.error || 'Erreur ' + r.status), { code: j.code || (r.status === 404 ? 'off' : r.status === 503 ? 'off' : '') });
      }
      await loadLibs().catch(() => {});
      const rd = r.body.getReader(), dec = new TextDecoder();
      for (;;) {
        const { value, done } = await rd.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        paint(false);
      }
      if (!text.trim()) throw new Error('Gemini n\'a rien répondu, réessaie.');
      paint(true);
      chat.push({ role: 'model', text });
    } catch (e) {
      // un début de réponse reste affiché et compte dans la discussion ; sinon la question reste en attente (Réessayer)
      if (text.trim()) { paint(true); chat.push({ role: 'model', text }); } else out.remove();
      if (e.name !== 'AbortError') {
        const why = e.code === 'login'
          ? `Connecte-toi au site pour demander une explication : <a href="${esc(accountRoot())}">aller à l'accueil</a>. Ou <button type="button" data-gem-open>ouvre-le dans Gemini</button>.`
          : e.code === 'off'
          ? `Les explications ne sont pas encore disponibles sur le site. <button type="button" data-gem-open>Ouvrir dans Gemini</button>`
          : esc(e.message || 'Erreur') + (e.code === 'quota' || text.trim() ? '' : ' <button type="button" data-gem-retry>Réessayer</button>');
        addBlock('gem-err', why);
      }
    } finally {
      busy = false; send.disabled = false; ctrl = null;
    }
  }

  function followUp(q) {
    q = q.trim();
    if (!q || busy || !chat.length) return;
    const last = chat[chat.length - 1];
    if (last.role === 'user') last.text += '\n\n' + q;     // la question d'avant n'a pas eu de réponse : on les envoie ensemble
    else chat.push({ role: 'user', text: q });
    addBlock('gem-q user', esc(q));
    ta.value = ''; ta.style.height = '';
    run();
  }

  function openGemini() {
    const p = firstPrompt;
    if (!p) return;
    // avec l'extension perso outils/gemini-extension, Gemini lit le prompt dans #prepa=… et l'envoie seul
    const ext = document.documentElement.dataset.prepaGemini === 'on';
    copy(p).then(ok => say(ext ? 'Question envoyée à Gemini.'
      : ok ? 'Prompt copié. Dans Gemini, colle-le (Ctrl+V, ou appui long > Coller) puis envoie.'
      : 'Copie impossible : réessaie.'));
    window.open(GEMINI + '#prepa=' + encodeURIComponent(p), '_blank', 'noopener');
  }

  function init() {
    document.head.appendChild(css);
    document.body.append(panel, toast);
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-gem-ask]');
      if (!b) return;
      e.preventDefault();
      if (ctrl) ctrl.abort();
      busy = false;
      ask(b);
    });
    panel.querySelector('.gem-x').addEventListener('click', closePanel);
    panel.querySelector('.gem-open').addEventListener('click', openGemini);
    body.addEventListener('click', e => {
      if (e.target.closest('[data-gem-open]')) openGemini();
      if (e.target.closest('[data-gem-retry]')) {
        e.target.closest('.gem-err').remove();
        if (chat.length && chat[chat.length - 1].role === 'user') run();
      }
    });
    form.addEventListener('submit', e => { e.preventDefault(); followUp(ta.value); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !touch) { e.preventDefault(); followUp(ta.value); } });
    ta.addEventListener('input', () => { ta.style.height = ''; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('on')) closePanel(); });
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);

  window.SiteGemini = { ask, close: closePanel, prompt: b => prompt(blockOf(b)) };
})();
