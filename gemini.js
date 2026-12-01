/* =====================================================================
   « Demander à Gemini » : sélectionner un passage du site fait apparaître un bouton. Un clic ouvre un panneau
   où Gemini explique le passage (sans donner la réponse), puis on peut poser des questions de suite.
   - La question part à la fonction Supabase « explain » (supabase/functions/explain), qui appelle l'API Gemini
     avec la clé de l'administrateur, vérifie la connexion au site, applique les quotas et note chaque question
     (table ai_requests, visible dans moi/).
   - Envoyé : la matière (titre de la page), le passage sélectionné, le contexte autour (le bloc de l'exercice ou
     de la leçon). Les formules KaTeX sont recopiées en LaTeX ($…$), pas en texte rendu.
   - Secours : « Ouvrir dans Gemini » copie le prompt et ouvre gemini.google.com (à coller soi-même).
   Usage : <script defer src="../gemini.js"></script> sur chaque page, après account.js.
   ===================================================================== */
(function () {
  'use strict';
  if (window.SiteGemini) return;
  const GEMINI = 'https://gemini.google.com/app';
  const MARKED = 'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js';
  const KATEX = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/';
  const MIN = 3, CTX = 1400;                // sélection minimale, taille max du contexte envoyé
  const touch = matchMedia('(pointer:coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- texte d'un nœud, formules en LaTeX ---------- */
  const BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|TR|TABLE|SECTION|ARTICLE|HEADER|FOOTER|PRE|BLOCKQUOTE|DETAILS|SUMMARY|FIGURE|FIGCAPTION|LABEL)$/;
  const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|CANVAS|VIDEO|AUDIO|IFRAME|INPUT|TEXTAREA|SELECT)$/;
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
        if (OURS.test(n.id) || SKIP.test(n.tagName)) return;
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

  /* ---------- sélection courante → { sel, ctx, rect } ---------- */
  function grab() {
    const s = getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    const r = s.getRangeAt(0).cloneRange();
    const el = n => (n.nodeType === 1 ? n : n.parentElement);
    const a = el(r.startContainer), b = el(r.endContainer);
    if (!a || !b || a.closest('input,textarea,[contenteditable=""],[contenteditable="true"],#gem-btn,#gem-panel')) return null;
    // une formule coupée en deux est reprise en entier
    const ka = a.closest('.katex-display') || a.closest('.katex'), kb = b.closest('.katex-display') || b.closest('.katex');
    if (ka) r.setStartBefore(ka);
    if (kb) r.setEndAfter(kb);
    const sel = toText(r.cloneContents(), false);
    if (sel.replace(/\s/g, '').length < MIN) return null;
    // contexte : on remonte jusqu'à un bloc assez long (l'exercice, la leçon…)
    let box = el(r.commonAncestorContainer);
    while (box.parentElement && box !== document.body && toText(box, true).length < 350) box = box.parentElement;
    let ctx = toText(box, true);
    if (ctx.length > CTX) {
      const i = Math.max(0, ctx.indexOf(sel.slice(0, 40)));
      const from = Math.max(0, Math.min(i - CTX / 2, ctx.length - CTX));
      ctx = (from > 0 ? '[…] ' : '') + ctx.slice(from, from + CTX).trim() + (from + CTX < ctx.length ? ' […]' : '');
    }
    if (ctx.replace(/\s/g, '') === sel.replace(/\s/g, '')) ctx = '';
    return { sel, ctx, rect: r.getBoundingClientRect() };
  }

  const subject = () => (document.title || '').split('·')[0].trim() || 'mes révisions';
  function prompt(g) {
    const parts = [`Je révise « ${subject()} » pour un contrôle et je ne comprends pas ce passage :`, `"""\n${g.sel}\n"""`];
    if (g.ctx) parts.push(`Le contexte où il se trouve (exercice, leçon ou correction) :\n"""\n${g.ctx}\n"""`);
    parts.push(
      `Explique-moi ce passage simplement, comme un bon prof particulier : ce qu'il veut dire, les notions qu'il utilise, ` +
      `et pourquoi c'est vrai ou d'où ça vient. Si c'est un calcul déjà fait, détaille chaque étape sans en sauter.\n` +
      `Important : ne me donne pas la réponse. Si le passage est une question ou un énoncé d'exercice, ne le résous pas, ` +
      `ne donne ni le résultat ni la solution : explique seulement ce qu'on me demande et les notions dont j'ai besoin, ` +
      `pour que je trouve moi-même.\n` +
      `Reste au niveau de mon cours, sans notions plus avancées. Écris les formules en LaTeX.`
    );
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
#gem-btn{position:fixed;z-index:2147483000;display:none;align-items:center;gap:7px;padding:7px 13px 7px 10px;border:0;border-radius:999px;
  background:#1f1f1f;color:#fff;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;cursor:pointer;
  box-shadow:0 4px 14px rgba(0,0,0,.25),0 0 0 1px rgba(255,255,255,.08);-webkit-user-select:none;user-select:none;
  transform:translateX(-50%);white-space:nowrap;transition:background .15s}
#gem-btn:hover{background:#333}
#gem-btn svg,#gem-panel .gem-ico{width:15px;height:15px;flex:none}
#gem-btn.on{display:inline-flex}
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
@media print{#gem-btn,#gem-toast,#gem-panel{display:none!important}}`;

  // un dégradé par icône : celui d'un élément caché (le bouton) ne s'affiche pas ailleurs
  const ICON = id => '<svg class="gem-ico" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#4f8cff"/><stop offset=".55" stop-color="#9b72f6"/><stop offset="1" stop-color="#e0669a"/></linearGradient></defs>' +
    '<path fill="url(#' + id + ')" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>';

  const btn = document.createElement('button');
  btn.id = 'gem-btn'; btn.type = 'button';
  btn.innerHTML = ICON('gem-g1') + '<span>Demander à Gemini</span>';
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

  let cur = null, down = false, timer = 0, toastT = 0;
  let chat = [], busy = false, ctrl = null, firstPrompt = '';

  /* ---------- bouton flottant ---------- */
  function place() {
    if (!cur) return;
    const r = cur.rect, vw = innerWidth, vh = innerHeight;
    const x = Math.min(vw - 90, Math.max(90, r.left + r.width / 2));
    // au toucher, sous la sélection (le menu natif du téléphone est au-dessus) ; à la souris, au-dessus
    let y = touch ? r.bottom + 12 : r.top - 44;
    if (y < 8) y = r.bottom + 10;
    if (y > vh - 44) y = Math.max(8, r.top - 44);
    btn.style.left = x + 'px'; btn.style.top = y + 'px';
  }
  function hide() { cur = null; btn.classList.remove('on'); }
  function check() {
    if (down) return;
    const g = grab();
    if (!g || (!g.rect.width && !g.rect.height)) return hide();
    cur = g; place(); btn.classList.add('on');
  }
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

  async function ask() {
    const g = cur || grab();
    if (!g) return;
    hide();
    firstPrompt = prompt(g);
    chat = [{ role: 'user', text: firstPrompt }];
    body.innerHTML = '';
    const quote = addBlock('gem-q', esc(g.sel));
    openPanel();
    loadLibs().then(() => { quote.innerHTML = render(g.sel); quote.classList.add('md'); }).catch(() => {});
    getSelection().removeAllRanges();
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
    const p = firstPrompt || (cur || grab()) && prompt(cur || grab());
    if (!p) return;
    // avec l'extension perso outils/gemini-extension, Gemini lit le prompt dans #prepa=… et l'envoie seul
    const ext = document.documentElement.dataset.prepaGemini === 'on';
    copy(p).then(ok => say(ext ? 'Question envoyée à Gemini.'
      : ok ? 'Prompt copié. Dans Gemini, colle-le (Ctrl+V, ou appui long > Coller) puis envoie.'
      : 'Copie impossible : sélectionne à nouveau le passage et réessaie.'));
    window.open(GEMINI + '#prepa=' + encodeURIComponent(p), '_blank', 'noopener');
  }

  function init() {
    document.head.appendChild(css);
    document.body.append(btn, panel, toast);
    // garder la sélection quand on appuie sur le bouton
    btn.addEventListener('pointerdown', e => e.preventDefault());
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); ask(); });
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
    document.addEventListener('pointerdown', e => { if (e.target !== btn && !btn.contains(e.target)) { down = e.pointerType === 'mouse'; } }, true);
    document.addEventListener('pointerup', () => { if (down) { down = false; clearTimeout(timer); timer = setTimeout(check, 10); } }, true);
    document.addEventListener('selectionchange', () => { clearTimeout(timer); timer = setTimeout(check, touch ? 350 : 180); });
    addEventListener('scroll', () => { if (cur) { const g = grab(); g ? (cur = g, place()) : hide(); } }, true);
    addEventListener('resize', () => cur && check());
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (panel.classList.contains('on')) closePanel(); hide(); } });
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);

  window.SiteGemini = { prompt: () => { const g = cur || grab(); return g && prompt(g); }, ask, close: closePanel };
})();
