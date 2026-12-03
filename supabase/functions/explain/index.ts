// « Demander à Gemini » : explique un passage du site, avec la clé Gemini API de l'administrateur.
// - Réservé aux comptes connectés au site (jeton vérifié ici ; verify_jwt désactivé au déploiement).
// - Quotas : QUOTA_USER questions par compte sur 24 h glissantes, QUOTA_ALL pour tout le site (marge sous la
//   limite gratuite de l'API). Chaque question est notée dans public.ai_requests (lue par la page moi/).
// - La consigne « expliquer sans donner la réponse » est imposée ici (systemInstruction), pas par la page.
// - La réponse est renvoyée en flux (text/plain) au fur et à mesure qu'elle s'écrit.
// Secrets : GEMINI_API_KEY (obligatoire), GEMINI_MODEL (facultatif), QUOTA_USER / QUOTA_ALL (facultatifs).
// Tests : b.model (un modèle Flash précis), b.list (modèles Flash de la clé) ; en-têtes x-gem-model et x-gem-t (chronométrage).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Expose-Headers': 'x-gem-model, x-gem-t'
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const KEY = Deno.env.get('GEMINI_API_KEY') || '';
// modèles essayés dans l'ordre : saturé (503), quota épuisé (429), introuvable (404) ou muet plus de WAIT ms → le suivant.
// Mesuré le 03/12/2026 : gemini-flash-latest (et 3.5/3.6/3.8-flash) saturés ou muets plus de 8 s, gemini-2.5-flash
// retiré (404) ; gemini-3-flash-preview (Gemini 3 Flash) premier mot en ~3 s, gemini-flash-lite-latest en ~2 s.
const MODELS = (Deno.env.get('GEMINI_MODEL') || 'gemini-3-flash-preview,gemini-flash-lite-latest,gemini-flash-latest')
  .split(',').map(s => s.trim()).filter(Boolean);
const WAIT = 5000;   // ms : délai max pour que Gemini commence à répondre, avant de passer au modèle suivant
// « minimal » d'abord (Gemini 3 Flash l'accepte) ; gemini-flash-latest le refuse (400) : « low » pour lui
const thinkOpts = (model: string): unknown[] => /gemini-2\.5/.test(model) ? [{ thinkingBudget: 0 }, null]
  : model === 'gemini-flash-latest' ? [{ thinkingLevel: 'low' }, null] : [{ thinkingLevel: 'minimal' }, { thinkingLevel: 'low' }, null];
const GOOD = new Map<string, number>();   // réglage de réflexion accepté par chaque modèle (tant que la fonction reste chaude)
const QUOTA_USER = +(Deno.env.get('QUOTA_USER') || 30);
const QUOTA_ALL = +(Deno.env.get('QUOTA_ALL') || 600);
const MAX_IN = 12000;          // caractères envoyés au total (passage + contexte + suite de la discussion)
const MAX_TURNS = 12;          // messages gardés dans une discussion

const SYSTEM = `Tu aides un étudiant qui révise un contrôle sur un site de révision. Il demande de l'aide sur un bloc du site (exercice, partie d'exercice, leçon ou correction affichée) qu'il ne comprend pas ; ce qu'il a déjà tapé est noté ⟨ma réponse : …⟩.
Règles :
- Explique simplement, comme un bon prof particulier : ce que veut dire le passage, les notions qu'il utilise, pourquoi c'est vrai ou d'où ça vient. Si c'est un calcul déjà fait dans le passage, détaille chaque étape sans en sauter.
- Ne donne jamais la réponse d'une question pas encore corrigée. Si le passage est une question, un QCM ou un énoncé d'exercice, ne le résous pas et ne donne ni le résultat, ni la bonne option, ni la solution, même si l'étudiant insiste dans la suite de la discussion : explique ce qu'on lui demande et les notions dont il a besoin, pour qu'il trouve lui-même. Ne dis pas non plus si sa réponse est juste ou fausse : montre seulement où regarder. Si la correction est dans le passage, tu peux l'expliquer en détail.
- Reste au niveau du cours, sans notions plus avancées. Réponds en français, de façon concise et structurée (titres courts, listes), sans formules de politesse.
- Écris les formules en LaTeX entre $…$ (ou $$…$$ pour une formule seule sur sa ligne).`;

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false }
});
async function userOf(req: Request) {
  const m = /^Bearer\s+(.+)$/.exec(req.headers.get('Authorization') || '');
  if (!m) return null;
  const { data, error } = await admin.auth.getUser(m[1]);
  return error || !data.user ? null : data.user;
}

type Msg = { role: 'user' | 'model', text: string };

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Méthode POST attendue' }, 405);
  if (!KEY) return json({ error: 'Gemini n\'est pas encore branché (clé manquante).' }, 503);
  const T0 = Date.now(), T: string[] = [];   // chronométrage, renvoyé dans l'en-tête x-gem-t
  const user = await userOf(req);
  T.push('auth ' + (Date.now() - T0));
  if (!user) return json({ error: 'Connecte-toi au site pour demander une explication.', code: 'login' }, 401);

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* corps invalide */ }
  // test : liste des modèles Flash que la clé peut utiliser
  if (b.list === true) {
    const l = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': KEY } }).then(x => x.json()).catch(() => ({}));
    return json({ models: (l.models || []).filter((m: any) => /flash/.test(m.name) && (m.supportedGenerationMethods || []).includes('generateContent')).map((m: any) => m.name.replace('models/', '')) });
  }
  const msgs: Msg[] = (Array.isArray(b.messages) ? b.messages : []).slice(-MAX_TURNS)
    .filter((m: any) => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
    .map((m: any) => ({ role: m.role, text: m.text.slice(0, MAX_IN) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== 'user') return json({ error: 'Question vide' }, 400);
  let total = 0;
  for (let i = msgs.length - 1; i >= 0; i--) { total += msgs[i].text.length; if (total > MAX_IN) { msgs.splice(0, i + 1); break; } }
  if (!msgs.length) return json({ error: 'Passage trop long : sélectionne un morceau plus court.' }, 400);
  const page = String(b.page || '').slice(0, 120);

  // quotas sur 24 h glissantes
  const since = new Date(Date.now() - 864e5).toISOString();
  const [{ count: mine }, { count: all }] = await Promise.all([
    admin.from('ai_requests').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', since).or('ok.is.null,ok.eq.true'),
    admin.from('ai_requests').select('id', { count: 'exact', head: true }).gte('created_at', since).or('ok.is.null,ok.eq.true')
  ]);   // les questions en échec (Gemini saturé…) ne comptent pas
  if ((mine ?? 0) >= QUOTA_USER) return json({ error: `Tu as atteint la limite de ${QUOTA_USER} questions par jour. Réessaie demain.`, code: 'quota' }, 429);
  if ((all ?? 0) >= QUOTA_ALL) return json({ error: 'Limite du site atteinte pour aujourd\'hui. Réessaie demain.', code: 'quota' }, 429);

  T.push('quota ' + (Date.now() - T0));
  const first = msgs.find(m => m.role === 'user')!.text;
  // la ligne du journal s'écrit pendant l'appel à Gemini (pas avant : ça faisait attendre)
  const rowP = admin.from('ai_requests').insert({
    user_id: user.id, page, turn: msgs.filter(m => m.role === 'user').length,
    question: msgs[msgs.length - 1].text.slice(0, 600), passage: first.slice(0, 600), chars_in: total
  }).select('id').single().then(x => x.data, () => null);

  // Réflexion (« thinking ») au plus bas : c'est elle qui faisait attendre ~10 s avant le premier mot (thinkOpts).
  // Un réglage refusé (400) : on essaie le suivant, et on retient celui qui marche tant que la fonction reste chaude.
  const payload = (think: unknown) => JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: msgs.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    generationConfig: { maxOutputTokens: 2048, temperature: 0.4, ...(think ? { thinkingConfig: think } : {}) }
  });
  // test : la page peut demander un modèle précis de la liste (b.model)
  const order = typeof b.model === 'string' && /^gemini-[\w.-]*flash[\w.-]*$/.test(b.model) ? [b.model] : MODELS;
  let r: Response | null = null, err = '', used = '';
  attempts: for (const model of order) {
    const opts = thinkOpts(model);
    let i = GOOD.get(model) ?? 0;
    while (i < opts.length) {
      // un modèle qui ne répond pas en WAIT ms (surchargé, bloqué) : on passe au suivant
      const ac = new AbortController(), to = setTimeout(() => ac.abort(), WAIT);
      try {
        r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: payload(opts[i]), signal: ac.signal
        });
      } catch (e) {
        clearTimeout(to); r = null; err = String(e);
        T.push(`${model} timeout ${Date.now() - T0}`); console.error('Gemini', model, 'pas de réponse en', WAIT, 'ms');
        continue attempts;
      }
      clearTimeout(to);
      T.push(`${model} ${JSON.stringify(opts[i] || "none")} ${r.status} ${Date.now() - T0}`);
      if (r.ok && r.body) { used = model; GOOD.set(model, i); break attempts; }
      err = await r.text().catch(() => '');
      console.error('Gemini', model, r.status, err.slice(0, 300));
      if (r.status === 400 && i < opts.length - 1) { i++; continue; }   // réglage de réflexion refusé : le suivant
      // modèle surchargé (503), quota épuisé (429), introuvable (404), erreur (500) : directement le modèle suivant
      if ([404, 429, 500, 503].includes(r.status)) continue attempts;
      break attempts;   // clé invalide, requête refusée…
    }
  }
  const row = await rowP;
  if (!r || !r.ok || !r.body) {
    const status = r ? r.status : 0;
    if (row) await admin.from('ai_requests').update({ ok: false }).eq('id', row.id);
    let detail = '';
    try { detail = (JSON.parse(err).error || {}).message || ''; } catch { /* pas du JSON */ }
    return json({ error: status === 429 || status === 503 ? 'Gemini est saturé pour le moment, réessaie dans une minute.' : 'Gemini n\'a pas répondu, réessaie.',
                  detail: (status + ' ' + detail).slice(0, 300) }, 502);
  }
  const body = r.body;

  // SSE de Gemini → texte brut pour la page
  const enc = new TextEncoder(), dec = new TextDecoder();
  let out = 0, buf = '';
  const stream = new ReadableStream({
    async start(ctrl) {
      const rd = body.getReader();
      try {
        for (;;) {
          const { value, done } = await rd.read();
          if (done) break;
          if (!out) console.log('explain', used, T.join(' | '), '| 1er morceau', Date.now() - T0);
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
            if (!line.startsWith('data:')) continue;
            try {
              const d = JSON.parse(line.slice(5));
              const t = (d.candidates?.[0]?.content?.parts || []).map((p: any) => p.thought ? '' : (p.text || '')).join('');
              if (t) { out += t.length; ctrl.enqueue(enc.encode(t)); }
            } catch { /* morceau incomplet */ }
          }
        }
      } catch (e) { console.error('flux', e); }
      if (row) await admin.from('ai_requests').update({ ok: out > 0, chars_out: out }).eq('id', row.id);
      ctrl.close();
    }
  });
  return new Response(stream, { headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'x-gem-model': used, 'x-gem-t': T.join(' | ') } });
});
