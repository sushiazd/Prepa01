// « Demander à Gemini » : explique un passage du site, avec la clé Gemini API de l'administrateur.
// - Réservé aux comptes connectés au site (jeton vérifié ici ; verify_jwt désactivé au déploiement).
// - Quotas : QUOTA_USER questions par compte sur 24 h glissantes, QUOTA_ALL pour tout le site (marge sous la
//   limite gratuite de l'API). Chaque question est notée dans public.ai_requests (lue par la page moi/).
// - La consigne « expliquer sans donner la réponse » est imposée ici (systemInstruction), pas par la page.
// - La réponse est renvoyée en flux (text/plain) au fur et à mesure qu'elle s'écrit.
// Secrets : GEMINI_API_KEY (obligatoire), GEMINI_MODEL (facultatif), QUOTA_USER / QUOTA_ALL (facultatifs).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const KEY = Deno.env.get('GEMINI_API_KEY') || '';
// modèles essayés dans l'ordre : si le premier est saturé (503 / 429) ou introuvable (404), on passe au suivant
const MODELS = (Deno.env.get('GEMINI_MODEL') || 'gemini-flash-latest,gemini-flash-lite-latest,gemini-2.5-flash')
  .split(',').map(s => s.trim()).filter(Boolean);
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
  const user = await userOf(req);
  if (!user) return json({ error: 'Connecte-toi au site pour demander une explication.', code: 'login' }, 401);

  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* corps invalide */ }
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

  const first = msgs.find(m => m.role === 'user')!.text;
  const { data: row } = await admin.from('ai_requests').insert({
    user_id: user.id, page, turn: msgs.filter(m => m.role === 'user').length,
    question: msgs[msgs.length - 1].text.slice(0, 600), passage: first.slice(0, 600), chars_in: total
  }).select('id').single();

  // Réflexion (« thinking ») réduite au minimum : c'est elle qui faisait attendre plusieurs secondes avant le premier mot.
  // Gemini 3 : thinkingLevel ; Gemini 2.5 : thinkingBudget 0. Si un modèle refuse le réglage (400), on le renvoie sans.
  const thinking = (model: string) => /gemini-2\.5/.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: 'minimal' };
  const payload = (model: string, think: boolean) => JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: msgs.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    generationConfig: { maxOutputTokens: 2048, temperature: 0.4, ...(think ? { thinkingConfig: thinking(model) } : {}) }
  });
  let r: Response | null = null, err = '';
  attempts: for (const model of MODELS) {
    let think = true;
    for (let k = 0; k < 3; k++) {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY }, body: payload(model, think)
      });
      if (r.ok && r.body) break attempts;
      err = await r.text().catch(() => '');
      console.error('Gemini', model, r.status, err.slice(0, 300));
      if (r.status === 400 && think) { think = false; continue; }   // réglage de réflexion non pris en charge
      // modèle inconnu (404) ou quota du modèle épuisé (429, ~20 par jour pour Flash en gratuit) : directement le suivant
      if (r.status === 404 || r.status === 429) break;
      if (r.status !== 503 && r.status !== 500) break attempts;   // clé invalide, requête refusée…
      if (k < 2) await new Promise(res => setTimeout(res, 800));
    }
  }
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
  return new Response(stream, { headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
});
