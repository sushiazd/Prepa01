/* =====================================================================
   Onglet « À la rescousse » de Maths S1 (CC1 · A. Karfoul & M. Bauer).
   Tout le cours expliqué depuis zéro, en longueur et en détail :
   intuition en français courant, décodage de tous les symboles, schémas SVG,
   exemples entièrement rédigés pas à pas, modèles de rédaction pour le CC
   et pièges classiques.
   Exposé sous window.SITE_RESCOUSSE = { sections, bySkill }.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Schémas SVG propres (compatibles thème clair & sombre) ---------- */
  const SVG_VENN_OPS = `<svg class="rsvg" viewBox="0 0 640 165" role="img" aria-label="Diagrammes de Venn : union, intersection, différence, complémentaire">
    <style>
      .rsvg text{font-family:Inter,system-ui,sans-serif;fill:var(--ink)}
      .rsvg .lbl{font-size:12px;font-weight:700}
      .rsvg .sub{font-size:11px;fill:var(--ink-2)}
      .rsvg .box{fill:var(--sheet-2);stroke:var(--rule-strong);stroke-width:1.2;rx:8}
      .rsvg .c{fill:none;stroke:var(--ink-2);stroke-width:1.5}
      .rsvg .fillA{fill:var(--phys);fill-opacity:.28}
      .rsvg .fillB{fill:var(--ok);fill-opacity:.28}
    </style>
    <!-- 1. Union -->
    <g transform="translate(4,4)">
      <rect class="box" width="148" height="120"/>
      <circle cx="56" cy="60" r="36" class="fillA"/>
      <circle cx="92" cy="60" r="36" class="fillA"/>
      <circle cx="56" cy="60" r="36" class="c"/>
      <circle cx="92" cy="60" r="36" class="c"/>
      <text x="36" y="64" class="lbl">A</text><text x="104" y="64" class="lbl">B</text>
      <text x="74" y="142" text-anchor="middle" class="lbl">A ∪ B (A ou B)</text>
      <text x="74" y="156" text-anchor="middle" class="sub">tout ce qui est colorié</text>
    </g>
    <!-- 2. Intersection -->
    <g transform="translate(164,4)">
      <rect class="box" width="148" height="120"/>
      <defs><clipPath id="rClipA"><circle cx="56" cy="60" r="36"/></clipPath></defs>
      <circle cx="92" cy="60" r="36" class="fillA" clip-path="url(#rClipA)"/>
      <circle cx="56" cy="60" r="36" class="c"/>
      <circle cx="92" cy="60" r="36" class="c"/>
      <text x="36" y="64" class="lbl">A</text><text x="104" y="64" class="lbl">B</text>
      <text x="74" y="142" text-anchor="middle" class="lbl">A ∩ B (A et B)</text>
      <text x="74" y="156" text-anchor="middle" class="sub">seulement le milieu</text>
    </g>
    <!-- 3. Différence A \ B -->
    <g transform="translate(324,4)">
      <rect class="box" width="148" height="120"/>
      <defs><mask id="rMaskDiff"><rect width="148" height="120" fill="#fff"/><circle cx="92" cy="60" r="36" fill="#000"/></mask></defs>
      <circle cx="56" cy="60" r="36" class="fillA" mask="url(#rMaskDiff)"/>
      <circle cx="56" cy="60" r="36" class="c"/>
      <circle cx="92" cy="60" r="36" class="c"/>
      <text x="36" y="64" class="lbl">A</text><text x="104" y="64" class="lbl">B</text>
      <text x="74" y="142" text-anchor="middle" class="lbl">A \\ B (A sans B)</text>
      <text x="74" y="156" text-anchor="middle" class="sub">le croissant de A seul</text>
    </g>
    <!-- 4. Complémentaire -->
    <g transform="translate(484,4)">
      <defs><mask id="rMaskComp"><rect width="148" height="120" fill="#fff"/><circle cx="74" cy="60" r="34" fill="#000"/></mask></defs>
      <rect class="box" width="148" height="120"/>
      <rect width="148" height="120" rx="8" class="fillA" mask="url(#rMaskComp)"/>
      <rect class="box" style="fill:none" width="148" height="120"/>
      <circle cx="74" cy="60" r="34" class="c"/>
      <text x="74" y="64" text-anchor="middle" class="lbl">A</text>
      <text x="14" y="20" class="sub">E</text>
      <text x="74" y="142" text-anchor="middle" class="lbl">Ā = E \\ A (non A)</text>
      <text x="74" y="156" text-anchor="middle" class="sub">tout dehors de A</text>
    </g>
  </svg>`;

  const SVG_VENN_CC1 = `<svg class="rsvg" viewBox="0 0 420 170" role="img" aria-label="Diagramme de Venn du CC1 2025 : 6 uniquement A, 12 A et B, 11 uniquement B">
    <rect x="10" y="10" width="400" height="150" rx="12" fill="var(--sheet-2)" stroke="var(--rule-strong)" stroke-width="1.2"/>
    <text x="24" y="30" style="font-size:12px;fill:var(--muted);font-family:Inter,sans-serif">TD = 29 étudiants (tous dans A ∪ B)</text>
    <circle cx="165" cy="92" r="56" fill="var(--phys)" fill-opacity=".18" stroke="var(--phys)" stroke-width="2"/>
    <circle cx="255" cy="92" r="56" fill="var(--ok)" fill-opacity=".18" stroke="var(--ok)" stroke-width="2"/>
    <text x="98" y="54" text-anchor="end" style="font-size:13px;font-weight:700;fill:var(--phys);font-family:Inter,sans-serif">A (18)</text>
    <text x="322" y="54" text-anchor="start" style="font-size:13px;font-weight:700;fill:var(--ok);font-family:Inter,sans-serif">B (23)</text>
    <text x="142" y="94" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--ink);font-family:Inter,sans-serif">6</text>
    <text x="142" y="110" text-anchor="middle" style="font-size:10.5px;fill:var(--ink-2);font-family:Inter,sans-serif">A seul</text>
    <text x="210" y="94" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--ink);font-family:Inter,sans-serif">12</text>
    <text x="210" y="110" text-anchor="middle" style="font-size:10.5px;fill:var(--ink-2);font-family:Inter,sans-serif">A ∩ B</text>
    <text x="278" y="94" text-anchor="middle" style="font-size:20px;font-weight:800;fill:var(--ink);font-family:Inter,sans-serif">11</text>
    <text x="278" y="110" text-anchor="middle" style="font-size:10.5px;fill:var(--ink-2);font-family:Inter,sans-serif">B seul</text>
    <text x="366" y="148" text-anchor="end" style="font-size:11px;fill:var(--muted);font-family:Inter,sans-serif">dehors : 0</text>
  </svg>`;

  const SVG_INJ_SURJ = `<svg class="rsvg" viewBox="0 0 640 190" role="img" aria-label="Comparaison visuelle : injective, surjective, bijective, ni l'un ni l'autre">
    <defs>
      <marker id="rArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="var(--phys)"/>
      </marker>
      <marker id="rArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="var(--ok)"/>
      </marker>
    </defs>
    <!-- 1. Injective pas surjective -->
    <g transform="translate(8,8)">
      <rect width="146" height="174" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">Injective seule</text>
      <text x="73" y="36" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">≤ 1 flèche par arrivée</text>
      <ellipse cx="36" cy="100" rx="22" ry="44" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <ellipse cx="110" cy="100" rx="22" ry="48" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <circle cx="36" cy="78" r="3.5" fill="var(--ink)"/><circle cx="36" cy="100" r="3.5" fill="var(--ink)"/><circle cx="36" cy="122" r="3.5" fill="var(--ink)"/>
      <circle cx="110" cy="68" r="3.5" fill="var(--ink)"/><circle cx="110" cy="90" r="3.5" fill="var(--ink)"/><circle cx="110" cy="112" r="3.5" fill="var(--ink)"/><circle cx="110" cy="134" r="3.5" fill="var(--bad)"/>
      <line x1="41" y1="78" x2="103" y2="69" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="100" x2="103" y2="91" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="122" x2="103" y2="113" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <text x="73" y="164" text-anchor="middle" style="font:600 10.5px Inter,sans-serif;fill:var(--bad)">1 point oublié</text>
    </g>
    <!-- 2. Surjective pas injective -->
    <g transform="translate(166,8)">
      <rect width="146" height="174" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">Surjective seule</text>
      <text x="73" y="36" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">≥ 1 flèche par arrivée</text>
      <ellipse cx="36" cy="100" rx="22" ry="48" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <ellipse cx="110" cy="100" rx="22" ry="42" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <circle cx="36" cy="70" r="3.5" fill="var(--ink)"/><circle cx="36" cy="92" r="3.5" fill="var(--ink)"/><circle cx="36" cy="114" r="3.5" fill="var(--ink)"/><circle cx="36" cy="134" r="3.5" fill="var(--ink)"/>
      <circle cx="110" cy="78" r="3.5" fill="var(--bad)"/><circle cx="110" cy="102" r="3.5" fill="var(--ink)"/><circle cx="110" cy="126" r="3.5" fill="var(--ink)"/>
      <line x1="41" y1="70" x2="103" y2="77" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="92" x2="103" y2="80" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="114" x2="103" y2="103" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="134" x2="103" y2="127" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <text x="73" y="164" text-anchor="middle" style="font:600 10.5px Inter,sans-serif;fill:var(--bad)">collision (2 → 1)</text>
    </g>
    <!-- 3. Bijective -->
    <g transform="translate(324,8)">
      <rect width="146" height="174" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-opacity=".45"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ok)">Bijective ✓</text>
      <text x="73" y="36" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">= 1 flèche par arrivée</text>
      <ellipse cx="36" cy="100" rx="22" ry="44" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <ellipse cx="110" cy="100" rx="22" ry="44" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <circle cx="36" cy="76" r="3.5" fill="var(--ink)"/><circle cx="36" cy="100" r="3.5" fill="var(--ink)"/><circle cx="36" cy="124" r="3.5" fill="var(--ink)"/>
      <circle cx="110" cy="76" r="3.5" fill="var(--ok)"/><circle cx="110" cy="100" r="3.5" fill="var(--ok)"/><circle cx="110" cy="124" r="3.5" fill="var(--ok)"/>
      <line x1="41" y1="76" x2="103" y2="100" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#rArrG)"/>
      <line x1="41" y1="100" x2="103" y2="76" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#rArrG)"/>
      <line x1="41" y1="124" x2="103" y2="124" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#rArrG)"/>
      <text x="73" y="164" text-anchor="middle" style="font:600 10.5px Inter,sans-serif;fill:var(--ok)">on peut inverser !</text>
    </g>
    <!-- 4. Ni l'un ni l'autre -->
    <g transform="translate(482,8)">
      <rect width="146" height="174" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">Ni l'un ni l'autre</text>
      <text x="73" y="36" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">collision + oubli</text>
      <ellipse cx="36" cy="100" rx="22" ry="44" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <ellipse cx="110" cy="100" rx="22" ry="44" fill="var(--sheet)" stroke="var(--rule-strong)"/>
      <circle cx="36" cy="76" r="3.5" fill="var(--ink)"/><circle cx="36" cy="100" r="3.5" fill="var(--ink)"/><circle cx="36" cy="124" r="3.5" fill="var(--ink)"/>
      <circle cx="110" cy="76" r="3.5" fill="var(--bad)"/><circle cx="110" cy="100" r="3.5" fill="var(--ink)"/><circle cx="110" cy="124" r="3.5" fill="var(--bad)"/>
      <line x1="41" y1="76" x2="103" y2="76" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="100" x2="103" y2="78" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <line x1="41" y1="124" x2="103" y2="100" stroke="var(--phys)" stroke-width="1.6" marker-end="url(#rArr)"/>
      <text x="73" y="164" text-anchor="middle" style="font:600 10.5px Inter,sans-serif;fill:var(--muted)">les 2 défauts</text>
    </g>
  </svg>`;

  const SVG_REL_PROPS = `<svg class="rsvg" viewBox="0 0 640 155" role="img" aria-label="Les 4 propriétés d'une relation vues en flèches : réflexive, symétrique, antisymétrique, transitive">
    <defs>
      <marker id="rArr2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="var(--phys)"/>
      </marker>
      <marker id="rArrOk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0,1 L9,5 L0,9 z" fill="var(--ok)"/>
      </marker>
    </defs>
    <!-- Réflexive -->
    <g transform="translate(8,8)">
      <rect width="146" height="140" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">1. Réflexive</text>
      <circle cx="48" cy="78" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="48" y="82" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">x</text>
      <path d="M38,66 C26,38 70,38 58,66" fill="none" stroke="var(--phys)" stroke-width="1.8" marker-end="url(#rArr2)"/>
      <circle cx="102" cy="78" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="102" y="82" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">y</text>
      <path d="M92,66 C80,38 124,38 112,66" fill="none" stroke="var(--phys)" stroke-width="1.8" marker-end="url(#rArr2)"/>
      <text x="73" y="114" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink-2)">Boucle sur CHAQUE</text>
      <text x="73" y="128" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--muted)">sommet (x R x)</text>
    </g>
    <!-- Symétrique -->
    <g transform="translate(166,8)">
      <rect width="146" height="140" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">2. Symétrique</text>
      <circle cx="38" cy="74" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="38" y="78" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">x</text>
      <circle cx="108" cy="74" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="108" y="78" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">y</text>
      <path d="M53,66 Q73,50 93,66" fill="none" stroke="var(--phys)" stroke-width="1.8" marker-end="url(#rArr2)"/>
      <path d="M93,82 Q73,98 53,82" fill="none" stroke="var(--ok)" stroke-width="1.8" marker-end="url(#rArrOk)"/>
      <text x="73" y="114" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink-2)">Si aller → alors</text>
      <text x="73" y="128" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--muted)">retour obligatoire ←</text>
    </g>
    <!-- Antisymétrique -->
    <g transform="translate(324,8)">
      <rect width="146" height="140" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">3. Antisymétrique</text>
      <circle cx="38" cy="74" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="38" y="78" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">x</text>
      <circle cx="108" cy="74" r="14" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="108" y="78" text-anchor="middle" style="font:700 13px serif;fill:var(--ink)">y</text>
      <path d="M53,66 Q73,50 93,66" fill="none" stroke="var(--phys)" stroke-width="1.8" marker-end="url(#rArr2)"/>
      <path d="M93,82 Q73,98 53,82" fill="none" stroke="var(--bad)" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="73" y="95" text-anchor="middle" style="font:800 14px Inter,sans-serif;fill:var(--bad)">✕</text>
      <text x="73" y="114" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink-2)">Jamais d'aller-retour</text>
      <text x="73" y="128" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--muted)">si x ≠ y (sens unique)</text>
    </g>
    <!-- Transitive -->
    <g transform="translate(482,8)">
      <rect width="146" height="140" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
      <text x="73" y="22" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">4. Transitive</text>
      <circle cx="30" cy="84" r="12" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="30" y="88" text-anchor="middle" style="font:700 12px serif;fill:var(--ink)">x</text>
      <circle cx="73" cy="48" r="12" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="73" y="52" text-anchor="middle" style="font:700 12px serif;fill:var(--ink)">y</text>
      <circle cx="116" cy="84" r="12" fill="var(--sheet)" stroke="var(--ink-2)" stroke-width="1.5"/>
      <text x="116" y="88" text-anchor="middle" style="font:700 12px serif;fill:var(--ink)">z</text>
      <line x1="40" y1="76" x2="62" y2="57" stroke="var(--phys)" stroke-width="1.7" marker-end="url(#rArr2)"/>
      <line x1="84" y1="57" x2="106" y2="76" stroke="var(--phys)" stroke-width="1.7" marker-end="url(#rArr2)"/>
      <line x1="44" y1="84" x2="101" y2="84" stroke="var(--ok)" stroke-width="2" marker-end="url(#rArrOk)"/>
      <text x="73" y="114" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink-2)">Raccourci direct</text>
      <text x="73" y="128" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--muted)">x → y → z donne x → z</text>
    </g>
  </svg>`;

  const SVG_BORNES = `<svg class="rsvg" viewBox="0 0 560 132" role="img" aria-label="Droite réelle montrant l'intervalle [1, 5[ : min=inf=1, sup=5, pas de max">
    <rect x="4" y="4" width="552" height="124" rx="10" fill="var(--sheet-2)" stroke="var(--rule)"/>
    <!-- minorants / majorants zones -->
    <rect x="24" y="56" width="136" height="14" rx="4" fill="var(--muted)" fill-opacity=".18"/>
    <rect x="380" y="56" width="156" height="14" rx="4" fill="var(--muted)" fill-opacity=".18"/>
    <text x="92" y="48" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--muted)">Minorants (≤ 1)</text>
    <text x="458" y="48" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--muted)">Majorants (≥ 5)</text>
    <!-- axe -->
    <line x1="20" y1="63" x2="538" y2="63" stroke="var(--ink-2)" stroke-width="1.5"/>
    <!-- intervalle [1, 5[ -->
    <line x1="160" y1="63" x2="380" y2="63" stroke="var(--phys)" stroke-width="5"/>
    <text x="270" y="47" text-anchor="middle" style="font:700 13px Inter,sans-serif;fill:var(--phys)">A = [ 1 ; 5 [</text>
    <!-- borne 1 (incluse) -->
    <circle cx="160" cy="63" r="7" fill="var(--ok)" stroke="var(--sheet)" stroke-width="2"/>
    <text x="160" y="90" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ok)">1 ∈ A (dedans !)</text>
    <text x="160" y="106" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink)">min A = inf A = 1</text>
    <!-- borne 5 (exclue) -->
    <circle cx="380" cy="63" r="7" fill="var(--sheet)" stroke="var(--bad)" stroke-width="2.5"/>
    <text x="380" y="90" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--bad)">5 ∉ A (dehors !)</text>
    <text x="380" y="106" text-anchor="middle" style="font:600 11px Inter,sans-serif;fill:var(--ink)">sup A = 5 · PAS de max</text>
  </svg>`;

  const SVG_DENOM_TREE = `<svg class="rsvg" viewBox="0 0 640 235" role="img" aria-label="Arbre de décision du dénombrement : ordre puis répétition">
    <!-- Racines -->
    <rect x="215" y="10" width="210" height="36" rx="10" fill="var(--phys)" />
    <text x="320" y="33" text-anchor="middle" style="font:700 13px Inter,sans-serif;fill:#fff">1. L'ORDRE compte-t-il ?</text>
    <!-- Branches niveau 1 -->
    <line x1="270" y1="46" x2="165" y2="84" stroke="var(--ink-2)" stroke-width="1.8"/>
    <line x1="370" y1="46" x2="475" y2="84" stroke="var(--ink-2)" stroke-width="1.8"/>
    <text x="195" y="68" style="font:700 11.5px Inter,sans-serif;fill:var(--ok)">OUI (podium, mot, code)</text>
    <text x="405" y="68" style="font:700 11.5px Inter,sans-serif;fill:var(--warn)">NON (comité, poignée)</text>
    <!-- Nœuds niveau 2 -->
    <rect x="75" y="84" width="180" height="32" rx="8" fill="var(--sheet-2)" stroke="var(--rule-strong)"/>
    <text x="165" y="104" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">2. Répétition possible ?</text>
    <rect x="385" y="84" width="180" height="32" rx="8" fill="var(--sheet-2)" stroke="var(--rule-strong)"/>
    <text x="475" y="104" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ink)">2. Répétition possible ?</text>
    <!-- Branches niveau 2 -->
    <line x1="125" y1="116" x2="82" y2="152" stroke="var(--ink-2)" stroke-width="1.6"/>
    <line x1="205" y1="116" x2="245" y2="152" stroke="var(--ink-2)" stroke-width="1.6"/>
    <line x1="435" y1="116" x2="395" y2="152" stroke="var(--ink-2)" stroke-width="1.6"/>
    <line x1="515" y1="116" x2="558" y2="152" stroke="var(--ink-2)" stroke-width="1.6"/>
    <text x="80" y="138" style="font:700 11px Inter,sans-serif;fill:var(--ok)">OUI</text>
    <text x="234" y="138" style="font:700 11px Inter,sans-serif;fill:var(--bad)">NON</text>
    <text x="392" y="138" style="font:700 11px Inter,sans-serif;fill:var(--bad)">NON</text>
    <text x="546" y="138" style="font:700 11px Inter,sans-serif;fill:var(--ok)">OUI</text>
    <!-- Feuilles -->
    <g transform="translate(8,152)">
      <rect width="148" height="74" rx="10" fill="var(--phys-soft)" stroke="var(--phys)" stroke-opacity=".45"/>
      <text x="74" y="21" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--phys)">k-uplets (remise)</text>
      <text x="74" y="44" text-anchor="middle" style="font:800 17px serif;fill:var(--ink)">nᵏ</text>
      <text x="74" y="62" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">ex. code PIN 10⁴</text>
    </g>
    <g transform="translate(168,152)">
      <rect width="152" height="74" rx="10" fill="var(--ok-soft)" stroke="var(--ok)" stroke-opacity=".45"/>
      <text x="76" y="21" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--ok)">Arrangements</text>
      <text x="76" y="43" text-anchor="middle" style="font:800 15px serif;fill:var(--ink)">Aₙᵏ = n! / (n−k)!</text>
      <text x="76" y="62" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">si k = n → n! (perm.)</text>
    </g>
    <g transform="translate(332,152)">
      <rect width="148" height="74" rx="10" fill="var(--warn-soft)" stroke="var(--warn)" stroke-opacity=".45"/>
      <text x="74" y="21" text-anchor="middle" style="font:700 12px Inter,sans-serif;fill:var(--warn)">Combinaisons</text>
      <text x="74" y="43" text-anchor="middle" style="font:800 15px serif;fill:var(--ink)">Cₙᵏ = n! / (k!(n−k)!)</text>
      <text x="74" y="62" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">ex. comité, tirage sim.</text>
    </g>
    <g transform="translate(492,152)">
      <rect width="140" height="74" rx="10" fill="var(--sheet-2)" stroke="var(--rule-strong)"/>
      <text x="70" y="21" text-anchor="middle" style="font:700 11.5px Inter,sans-serif;fill:var(--ink)">Étoiles &amp; barres</text>
      <text x="70" y="43" text-anchor="middle" style="font:800 14.5px serif;fill:var(--ink)">C(n+k−1, k)</text>
      <text x="70" y="62" text-anchor="middle" style="font:500 10.5px Inter,sans-serif;fill:var(--ink-2)">ex. x₁+x₂+x₃ = m</text>
    </g>
  </svg>`;

  const SECTIONS = [
    /* =====================================================================
       0. DICTIONNAIRE DES SYMBOLES
       ===================================================================== */
    {
      id: 'symboles',
      num: '0',
      title: 'Dictionnaire des symboles bizarres',
      sub: 'Avant de commencer : traduire chaque hiéroglyphe du cours en français normal.',
      prof: 'Prérequis',
      skills: [],
      html: `
        <p class="rlead">En Maths S1, le plus gros blocage au début, ce ne sont pas les idées : ce sont les <b>symboles</b>. Dès qu'on les lit en français à voix haute, 80 % du mystère disparaît.</p>

        <h3>Table de traduction directe</h3>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Symbole</th><th>Comment le lire à voix haute</th><th>Exemple concret</th></tr>
          <tr><td>\\(\\overline{P}\\) (ou \\(\\neg P\\))</td><td><b>non</b> \\(P\\) (le contraire de \\(P\\))</td><td>Si \\(P\\) = « il pleut », \\(\\overline{P}\\) = « il ne pleut pas ».</td></tr>
          <tr><td>\\(\\wedge\\)</td><td><b>et</b> (les deux à la fois)</td><td>\\(A\\wedge B\\) : « grand <b>et</b> mince ».</td></tr>
          <tr><td>\\(\\vee\\)</td><td><b>ou</b> (l'un, l'autre, ou les deux)</td><td>\\(A\\vee B\\) : « anglais <b>ou</b> espagnol (ou les deux) ».</td></tr>
          <tr><td>\\(\\Rightarrow\\)</td><td><b>implique</b> / « si …, alors … »</td><td>\\(x = 2 \\Rightarrow x^2 = 4\\) : « si \\(x=2\\), alors \\(x^2=4\\) ».</td></tr>
          <tr><td>\\(\\Leftrightarrow\\)</td><td><b>équivaut à</b> / « si et seulement si » (ssi)</td><td>\\(x^2 = 0 \\Leftrightarrow x = 0\\) : vrai dans les deux sens.</td></tr>
          <tr><td>\\(\\forall\\)</td><td><b>pour tout</b> / « quel que soit » (un A à l'envers = <i>All</i>)</td><td>\\(\\forall x\\in\\mathbb R,\\ x^2\\ge 0\\) : « pour tout réel \\(x\\), \\(x^2\\ge 0\\) ».</td></tr>
          <tr><td>\\(\\exists\\)</td><td><b>il existe au moins un</b> (un E à l'envers = <i>Exists</i>)</td><td>\\(\\exists x\\in\\mathbb R,\\ x^2 = 4\\) : « il existe un réel dont le carré vaut 4 ».</td></tr>
          <tr><td>\\(\\exists!\\)</td><td><b>il existe un unique</b> (un et un seul)</td><td>\\(\\exists! x\\in\\mathbb R,\\ 2x = 6\\) (c'est \\(x=3\\), et aucun autre).</td></tr>
          <tr><td>\\(\\in\\) et \\(\\notin\\)</td><td><b>appartient à</b> / n'appartient pas à</td><td>\\(3\\in\\{1,2,3\\}\\) : 3 est un <b>élément</b> de l'ensemble.</td></tr>
          <tr><td>\\(\\subseteq\\) et \\(\\subsetneq\\)</td><td><b>est inclus dans</b> (sous-ensemble) / strictement inclus</td><td>\\(\\{1,2\\}\\subseteq\\{1,2,3\\}\\). \\(\\subsetneq\\) veut dire « inclus mais pas égal ».</td></tr>
          <tr><td>\\(\\varnothing\\) ou \\(\\{\\}\\)</td><td><b>l'ensemble vide</b> (un sac qui ne contient rien)</td><td>\\(\\{x\\in\\mathbb R \\mid x^2 = -1\\} = \\varnothing\\).</td></tr>
          <tr><td>\\(\\cup\\) et \\(\\cap\\)</td><td><b>union</b> (dans l'un OU l'autre) / <b>intersection</b> (dans les deux)</td><td>\\(\\{1,2\\}\\cup\\{2,3\\}=\\{1,2,3\\}\\), \\(\\{1,2\\}\\cap\\{2,3\\}=\\{2\\}\\).</td></tr>
          <tr><td>\\(A\\setminus B\\)</td><td><b>A privé de B</b> (dans A, mais PAS dans B)</td><td>\\(\\{1,2,3\\}\\setminus\\{2,4\\} = \\{1,3\\}\\).</td></tr>
          <tr><td>\\(A\\,\\Delta\\,B\\)</td><td><b>différence symétrique</b> (dans un seul des deux)</td><td>\\(\\{1,2\\}\\,\\Delta\\,\\{2,3\\} = \\{1,3\\}\\).</td></tr>
          <tr><td>\\(\\mathcal P(E)\\)</td><td><b>l'ensemble des parties</b> de \\(E\\) (tous les sous-ensembles)</td><td>Si \\(E=\\{a,b\\}\\), \\(\\mathcal P(E)=\\{\\varnothing,\\{a\\},\\{b\\},\\{a,b\\}\\}\\).</td></tr>
          <tr><td>\\(|E|\\) ou \\(\\mathrm{Card}(E)\\)</td><td><b>cardinal</b> = nombre d'éléments (si \\(E\\) est fini)</td><td>\\(|\\{a,b,c\\}| = 3\\).</td></tr>
          <tr><td>\\(E\\times F\\)</td><td><b>produit cartésien</b> = tous les couples ordonnés \\((x,y)\\)</td><td>\\(\\{1,2\\}\\times\\{a,b\\}=\\{(1,a),(1,b),(2,a),(2,b)\\}\\).</td></tr>
          <tr><td>\\(g\\circ f\\)</td><td><b>g rond f</b> : on applique \\(f\\) d'abord, puis \\(g\\)</td><td>\\((g\\circ f)(x) = g(f(x))\\).</td></tr>
          <tr><td>\\(n!\\)</td><td><b>factorielle n</b> = \\(n\\times(n-1)\\times\\dots\\times 2\\times 1\\)</td><td>\\(4! = 4\\times3\\times2\\times1 = 24\\), et par convention \\(0! = 1\\).</td></tr>
          <tr><td>\\(A_n^k\\) et \\(\\binom nk\\)</td><td><b>arrangements</b> (ordre compte) / <b>combinaisons</b> (ordre ne compte pas)</td><td>\\(A_5^2 = 5\\times4 = 20\\), \\(\\binom 52 = \\frac{5\\times4}{2} = 10\\).</td></tr>
        </table></div>

        <h3>Les 5 grands ensembles de nombres (à connaître dans l'ordre)</h3>
        <div class="rbox info">
          \\[\\mathbb N \\subsetneq \\mathbb Z \\subsetneq \\mathbb Q \\subsetneq \\mathbb R \\subsetneq \\mathbb C\\]
          <ul>
            <li>\\(\\mathbb N = \\{0, 1, 2, 3, \\dots\\}\\) : les <b>entiers naturels</b> (positifs ou nuls). Note : \\(\\mathbb N^* = \\{1, 2, 3, \\dots\\}\\) (sans le 0).</li>
            <li>\\(\\mathbb Z = \\{\\dots, -2, -1, 0, 1, 2, \\dots\\}\\) : les <b>entiers relatifs</b>. Pourquoi \\(\\mathbb N \\subsetneq \\mathbb Z\\) ? Car \\(-1\\in\\mathbb Z\\) mais \\(-1\\notin\\mathbb N\\).</li>
            <li>\\(\\mathbb Q = \\{\\frac pq \\mid p\\in\\mathbb Z,\\ q\\in\\mathbb N^*\\}\\) : les <b>rationnels</b> (les fractions, décimales finies ou périodiques). Pourquoi \\(\\mathbb Z \\subsetneq \\mathbb Q\\) ? Car \\(\\frac12\\in\\mathbb Q\\) mais \\(\\frac12\\notin\\mathbb Z\\).</li>
            <li>\\(\\mathbb R\\) : tous les <b>réels</b> (toute la droite graduée). Pourquoi \\(\\mathbb Q \\subsetneq \\mathbb R\\) ? Car \\(\\sqrt2\\in\\mathbb R\\) (ou \\(\\pi\\)) mais \\(\\sqrt2\\notin\\mathbb Q\\).</li>
            <li>\\(\\mathbb C = \\{a + ib \\mid a, b\\in\\mathbb R\\}\\) avec \\(i^2 = -1\\) : les <b>complexes</b>. Pourquoi \\(\\mathbb R \\subsetneq \\mathbb C\\) ? Car \\(i\\in\\mathbb C\\) mais \\(i\\notin\\mathbb R\\).</li>
          </ul>
        </div>

        <h3>Le petit vocabulaire du cours de M. Karfoul</h3>
        <ul>
          <li><b>Axiome</b> : vérité de départ admise sans démonstration (les règles du jeu).</li>
          <li><b>Définition</b> : on donne un nom précis à un objet ou une propriété.</li>
          <li><b>Proposition (assertion)</b> : une phrase mathématique qui est soit <b>vraie</b>, soit <b>fausse</b> (jamais les deux, jamais « peut-être »).</li>
          <li><b>Théorème</b> : une proposition importante qu'on a démontrée vraie.</li>
          <li><b>Lemme</b> : un petit théorème préparatoire qui sert d'outil pour démontrer un gros théorème juste après.</li>
          <li><b>Corollaire</b> : une conséquence directe et quasi immédiate d'un théorème.</li>
          <li><b>Conjecture</b> : un énoncé qu'on <i>pense</i> vrai, mais que personne n'a encore réussi à démontrer (ni à réfuter).</li>
        </ul>
      `
    },

    /* =====================================================================
       1. LOGIQUE PROPOSITIONNELLE
       ===================================================================== */
    {
      id: 'logique',
      num: '1',
      title: 'Calcul propositionnel, tables & satisfiabilité',
      sub: 'Comprendre l\'implication une bonne fois pour toutes, réussir les tables, De Morgan et les questions SANS table de vérité.',
      prof: 'A. Karfoul',
      skills: ['conn', 'equiv'],
      html: `
        <p class="rlead">En calcul propositionnel, on manipule des phrases élémentaires (\\(P, Q, R\\)) qui ne peuvent prendre que deux valeurs : <b>1 (Vrai)</b> ou <b>0 (Faux)</b>. On les assemble avec 5 connecteurs.</p>

        <h3>1.1 Les 5 connecteurs expliqués simplement</h3>
        <ol class="rsteps">
          <li><b>La négation \\(\\overline{P}\\) (« non \\(P\\) »)</b> : inverse la valeur. Si \\(P = 1\\), alors \\(\\overline{P} = 0\\) ; si \\(P = 0\\), alors \\(\\overline{P} = 1\\).</li>
          <li><b>La conjonction \\(P \\wedge Q\\) (« \\(P\\) et \\(Q\\) »)</b> : vraie <b>uniquement</b> si \\(P\\) et \\(Q\\) sont vrais <b>tous les deux</b> (\\(1\\wedge 1 = 1\\), tout le reste vaut 0).</li>
          <li><b>La disjonction \\(P \\vee Q\\) (« \\(P\\) ou \\(Q\\) »)</b> : le « ou » mathématique est <b>inclusif</b> ! Il est vrai dès qu'au moins un des deux est vrai (y compris quand les deux sont vrais !). Il n'est faux que si les deux sont faux (\\(0\\vee 0 = 0\\)).</li>
          <li><b>L'implication \\(P \\Rightarrow Q\\) (« si \\(P\\), alors \\(Q\\) ») — LE PIÈGE CLASSIQUE :</b>
            <div class="rbox key">
              <h5>L'astuce de la promesse</h5>
              Imagine qu'un prof te promet : <i>« Si tu as plus de 10 au CC (\\(P\\)), je te paie un kebab (\\(Q\\)). »</i><br>
              Quand le prof a-t-il <b>menti</b> (promesse fausse = 0) ?
              <ul>
                <li>Tu as eu 14 (\\(P=1\\)) et il te paie le kebab (\\(Q=1\\)) → promesse tenue : <b>1</b>.</li>
                <li>Tu as eu 14 (\\(P=1\\)) et il ne te paie PAS le kebab (\\(Q=0\\)) → <b>TRAHISON !</b> C'est le <b>SEUL cas faux : 0</b>.</li>
                <li>Tu as eu 6 (\\(P=0\\)) et il ne te paie pas (\\(Q=0\\)) → il n'a pas menti : <b>1</b>.</li>
                <li>Tu as eu 6 (\\(P=0\\)) et il te paie quand même par gentillesse (\\(Q=1\\)) → il n'a toujours pas menti : <b>1</b>.</li>
              </ul>
              <b>À graver dans le marbre :</b> \\(P \\Rightarrow Q\\) est <b>fausse UNIQUEMENT quand \\(P = 1\\) et \\(Q = 0\\)</b>. Dès que l'hypothèse \\(P\\) est fausse, l'implication est automatiquement <b>vraie</b> (ex. « si \\(1+1=3\\), alors je suis le président » est VRAIE en logique !).
            </div>
          </li>
          <li><b>L'équivalence \\(P \\Leftrightarrow Q\\) (« \\(P\\) si et seulement si \\(Q\\) »)</b> : vraie quand \\(P\\) et \\(Q\\) ont la <b>même valeur de vérité</b> (soit tous les deux 1, soit tous les deux 0). C'est exactement \\((P\\Rightarrow Q) \\wedge (Q\\Rightarrow P)\\).</li>
        </ol>

        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>\\(P\\)</th><th>\\(Q\\)</th><th>\\(\\overline{P}\\)</th><th>\\(P\\wedge Q\\)</th><th>\\(P\\vee Q\\)</th><th>\\(P\\Rightarrow Q\\)</th><th>\\(P\\Leftrightarrow Q\\)</th></tr>
          <tr><td>0</td><td>0</td><td>1</td><td>0</td><td>0</td><td><b>1</b></td><td><b>1</b></td></tr>
          <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>1</td><td><b>1</b></td><td>0</td></tr>
          <tr><td>1</td><td>0</td><td>0</td><td>0</td><td>1</td><td class="rbad"><b>0</b></td><td>0</td></tr>
          <tr><td>1</td><td>1</td><td>0</td><td><b>1</b></td><td>1</td><td><b>1</b></td><td><b>1</b></td></tr>
        </table></div>

        <h3>1.2 Priorités et méthode pour faire une table de vérité sans erreur</h3>
        <p>Quand il n'y a pas toutes les parenthèses, les connecteurs s'appliquent dans cet ordre (du plus fort au plus faible) :</p>
        <p class="rformula">\\(\\overline{\\phantom{P}} \\quad > \\quad \\wedge \\quad > \\quad \\vee \\quad > \\quad \\Rightarrow \\quad > \\quad \\Leftrightarrow\\)</p>
        <p>Par exemple, \\(\\overline{P} \\vee Q \\wedge \\overline{R}\\) signifie \\(\\overline{P} \\vee (Q \\wedge \\overline{R})\\). En cas de doute sur ta copie, <b>mets des parenthèses</b> !</p>

        <div class="rbox ex-box">
          <h5>Exemple pas à pas : table de vérité de \\(F = (P \\Rightarrow Q) \\wedge \\overline{Q}\\)</h5>
          <p><b>Étape 1 :</b> Compte les variables : ici 2 (\\(P\\) et \\(Q\\)), donc \\(2^2 = 4\\) lignes (avec 3 variables \\(P, Q, R\\), il y a \\(2^3 = 8\\) lignes : pour ne rien rater, la 1re colonne fait <code>0 0 0 0 1 1 1 1</code>, la 2e fait <code>0 0 1 1 0 0 1 1</code>, la 3e fait <code>0 1 0 1 0 1 0 1</code>).</p>
          <p><b>Étape 2 :</b> Découpe \\(F\\) en sous-formules de l'intérieur vers l'extérieur : d'abord \\(P\\Rightarrow Q\\), puis \\(\\overline{Q}\\), puis le « et » des deux.</p>
          <div class="rtbl-wrap"><table class="t rtbl">
            <tr><th>\\(P\\)</th><th>\\(Q\\)</th><th>\\(P\\Rightarrow Q\\)</th><th>\\(\\overline{Q}\\)</th><th>\\(F = (P\\Rightarrow Q)\\wedge\\overline{Q}\\)</th></tr>
            <tr><td>0</td><td>0</td><td>1</td><td>1</td><td>\\(1\\wedge 1 = \\mathbf{1}\\)</td></tr>
            <tr><td>0</td><td>1</td><td>1</td><td>0</td><td>\\(1\\wedge 0 = \\mathbf{0}\\)</td></tr>
            <tr><td>1</td><td>0</td><td>0</td><td>1</td><td>\\(0\\wedge 1 = \\mathbf{0}\\)</td></tr>
            <tr><td>1</td><td>1</td><td>1</td><td>0</td><td>\\(1\\wedge 0 = \\mathbf{0}\\)</td></tr>
          </table></div>
          <p>Résultat : colonne <code>1000</code>. Elle contient des 1 et des 0 → \\(F\\) est <b>neutre</b> (satisfaisable et falsifiable).</p>
        </div>

        <h3>1.3 Les lois d'équivalence indispensables (et leur sens)</h3>
        <p>Deux formules \\(A\\) et \\(B\\) sont <b>logiquement équivalentes</b> (noté \\(A \\equiv B\\)) si elles ont exactement la même colonne dans leur table de vérité (les mêmes <b>modèles</b> : \\(\\mathrm{mod}(A) = \\mathrm{mod}(B)\\)).</p>
        <ul>
          <li><b>Double négation</b> : \\(\\overline{\\overline{P}} \\equiv P\\).</li>
          <li><b>Lois de De Morgan (la négation échange \\(\\wedge\\) et \\(\\vee\\))</b> :
            \\[\\overline{P \\wedge Q} \\equiv \\overline{P} \\vee \\overline{Q} \\qquad \\text{et} \\qquad \\overline{P \\vee Q} \\equiv \\overline{P} \\wedge \\overline{Q}\\]
            <i>Image mentale (M. Bauer) :</i> Un témoin ment en disant « le voleur était grand <b>et</b> mince ». Qu'est-ce qu'on sait vraiment ? Pas qu'il était petit et gros ! Seulement qu'il était « pas grand <b>ou</b> pas mince » (peut-être grand et gros, ou petit et mince, ou ni l'un ni l'autre).</li>
          <li><b>Transformer une implication en OU</b> (outil n°1 pour calculer sans table !) :
            \\[P \\Rightarrow Q \\;\\equiv\\; \\overline{P} \\vee Q\\]
            <i>Pourquoi ?</i> « S'il pleut, le sol est mouillé » = « soit il ne pleut pas, soit le sol est mouillé ».</li>
          <li><b>Nier une implication (PIÈGE N°1 DU CC !)</b> :
            \\[\\overline{P \\Rightarrow Q} \\;\\equiv\\; P \\wedge \\overline{Q}\\]
            <i>Pourquoi ?</i> D'après De Morgan sur \\(\\overline{P} \\vee Q\\) : \\(\\overline{\\overline{P} \\vee Q} \\equiv P \\wedge \\overline{Q}\\). C'est exactement la ligne où la promesse est trahie ! <b>La négation d'une implication n'est JAMAIS une implication.</b></li>
          <li><b>Distributivité</b> (comme \\(a(b+c) = ab+ac\\), mais dans les 2 sens !) :
            \\[P \\wedge (Q \\vee R) \\equiv (P \\wedge Q) \\vee (P \\wedge R) \\qquad ; \\qquad P \\vee (Q \\wedge R) \\equiv (P \\vee Q) \\wedge (P \\vee R)\\]</li>
        </ul>

        <div class="rbox warn">
          <h5>Contraposée ≠ Réciproque ≠ Inverse (ne les mélange plus !)</h5>
          <p>Prenons \\(P \\Rightarrow Q\\) : <i>« S'il pleut, alors le sol est mouillé. »</i></p>
          <div class="rtbl-wrap"><table class="t rtbl">
            <tr><th>Nom</th><th>Formule</th><th>Traduction</th><th>Équivalente à \\(P\\Rightarrow Q\\) ?</th></tr>
            <tr><td>Implication</td><td>\\(P \\Rightarrow Q\\)</td><td>S'il pleut, le sol est mouillé.</td><td>—</td></tr>
            <tr><td><b>Contraposée</b></td><td>\\(\\overline{Q} \\Rightarrow \\overline{P}\\)</td><td>Si le sol est sec, il ne pleut pas.</td><td class="rok"><b>OUI, toujours !</b></td></tr>
            <tr><td>Réciproque</td><td>\\(Q \\Rightarrow P\\)</td><td>Si le sol est mouillé, il pleut.</td><td class="rbad"><b>NON</b> (arroseur !)</td></tr>
            <tr><td>Inverse</td><td>\\(\\overline{P} \\Rightarrow \\overline{Q}\\)</td><td>S'il ne pleut pas, le sol est sec.</td><td class="rbad"><b>NON</b> (arroseur !)</td></tr>
          </table></div>
        </div>

        <h3>1.4 Satisfaisable, falsifiable, valide, contradictoire (EXO 1 DU CC1 2025 !)</h3>
        <p>Une <b>valuation</b> \\(\\nu\\) est un choix de 0 ou 1 pour chaque variable (une ligne de la table). Si \\(F\\) vaut 1 pour \\(\\nu\\), on dit que \\(\\nu\\) est un <b>modèle</b> de \\(F\\) (noté \\(\\nu \\models F\\)). Voici les 4 mots du cours de M. Karfoul :</p>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Mot</th><th>Définition simple (dans la table)</th><th>Son contraire exact</th></tr>
          <tr><td><b>Satisfaisable</b></td><td>Il existe <b>au moins un 1</b> dans la colonne</td><td>Contradictoire</td></tr>
          <tr><td><b>Falsifiable</b></td><td>Il existe <b>au moins un 0</b> dans la colonne</td><td>Valide</td></tr>
          <tr><td><b>Valide</b> (ou <b>tautologie</b>, \\(\\models F\\))</td><td>Il n'y a <b>QUE des 1</b> (vraie pour <i>toutes</i> les valuations)</td><td>Falsifiable</td></tr>
          <tr><td><b>Contradictoire</b> (ou <b>antilogie</b>)</td><td>Il n'y a <b>QUE des 0</b> (fausse pour <i>toutes</i> les valuations)</td><td>Satisfaisable</td></tr>
        </table></div>
        <p class="fine">Attention : une formule « normale » (neutre), comme \\(A\\vee B\\), est à la fois <b>satisfaisable ET falsifiable</b> (donc ni valide, ni contradictoire). Seules les tautologies sont valides (et donc satisfaisables mais pas falsifiables), et seules les antilogies sont contradictoires (et donc falsifiables mais pas satisfaisables).</p>

        <div class="rbox ex-box">
          <h5>Méthode SANS table de vérité — Exemple exact du CC1 2025</h5>
          <p><b>Question :</b> Sans table de vérité, étudier \\(F = ((A \\wedge B) \\Rightarrow C) \\Rightarrow (A \\Rightarrow C)\\).</p>
          <p><b>1) Peut-elle être FAUSSE (0) ?</b> C'est une grosse implication \\(\\text{Gauche} \\Rightarrow \\text{Droite}\\). Une implication n'est fausse que si <b>Gauche = 1</b> et <b>Droite = 0</b> :</p>
          <ul>
            <li>On veut Droite = \\(A \\Rightarrow C = 0\\) → cela impose <b>\\(A = 1\\)</b> et <b>\\(C = 0\\)</b>.</li>
            <li>On veut Gauche = \\((A \\wedge B) \\Rightarrow C = 1\\). Comme \\(C = 0\\), il faut que \\(A \\wedge B = 0\\). Puisque \\(A = 1\\), cela impose <b>\\(B = 0\\)</b>.</li>
            <li>Vérification avec \\((A, B, C) = (1, 0, 0)\\) : Gauche \\(= (0\\Rightarrow 0) = 1\\), Droite \\(= (1\\Rightarrow 0) = 0\\), donc \\(F = (1\\Rightarrow 0) = 0\\) !</li>
          </ul>
          <p>→ On a trouvé une valuation qui rend \\(F\\) fausse : \\(F\\) est <b>falsifiable</b>, donc <b>non valide</b>.</p>
          <p><b>2) Peut-elle être VRAIE (1) ?</b> Prenons simplement \\(C = 1\\) (par exemple \\((1, 1, 1)\\)) : alors \\(A \\Rightarrow C\\) vaut 1, donc \\(F = (\\dots \\Rightarrow 1) = 1\\).</p>
          <p>→ \\(F\\) est <b>satisfaisable</b>, donc <b>non contradictoire</b>.</p>
        </div>

        <div class="rbox ex-box">
          <h5>Montrer une équivalence SANS table de vérité</h5>
          <p><b>Exemple :</b> Montrer \\(P \\Rightarrow (Q \\Rightarrow R) \\;\\equiv\\; (P \\wedge Q) \\Rightarrow R\\).</p>
          <ol>
            <li>On remplace chaque \\(\\Rightarrow\\) grâce à \\(X\\Rightarrow Y \\equiv \\overline{X}\\vee Y\\) :<br>
            \\(P \\Rightarrow (Q \\Rightarrow R) \\equiv \\overline{P} \\vee (\\overline{Q} \\vee R)\\).</li>
            <li>Le « ou » est associatif : \\(\\equiv (\\overline{P} \\vee \\overline{Q}) \\vee R\\).</li>
            <li>De Morgan à l'envers (\\(\\overline{P}\\vee\\overline{Q} \\equiv \\overline{P\\wedge Q}\\)) : \\(\\equiv \\overline{P \\wedge Q} \\vee R\\).</li>
            <li>On repasse en implication : \\(\\equiv (P \\wedge Q) \\Rightarrow R\\). Terminé !</li>
          </ol>
        </div>
      `
    },

    /* =====================================================================
       2. QUANTIFICATEURS
       ===================================================================== */
    {
      id: 'quant',
      num: '2',
      title: 'Quantificateurs : traduire, ordonner et nier',
      sub: 'Savoir lire et écrire ∀, ∃, ∃!, comprendre pourquoi l\'ordre change tout, et nier mécaniquement sans jamais se tromper.',
      prof: 'A. Karfoul',
      skills: ['quant'],
      html: `
        <p class="rlead">Un <b>prédicat</b> comme « \\(x > 5\\) » n'est ni vrai ni faux tout seul (on ne sait pas qui est \\(x\\)). Dès qu'on met un quantificateur devant, cela devient une <b>proposition</b> (vraie ou fausse).</p>

        <h3>2.1 Les 3 quantificateurs et la portée</h3>
        <ul>
          <li>\\(\\forall x \\in E,\\ P(x)\\) : « <b>Pour tout</b> élément \\(x\\) de \\(E\\), \\(P(x)\\) est vraie. » (Un seul contre-exemple la rend fausse.)</li>
          <li>\\(\\exists x \\in E,\\ P(x)\\) : « <b>Il existe au moins un</b> \\(x\\) de \\(E\\) tel que \\(P(x)\\) soit vraie. » (Il peut y en avoir 1, 2 ou une infinité ! Pour le prouver, il suffit d'en exhiber un.)</li>
          <li>\\(\\exists! x \\in E,\\ P(x)\\) : « <b>Il existe un et un seul</b> \\(x\\) de \\(E\\) tel que \\(P(x)\\) soit vraie. »</li>
        </ul>
        <p class="fine">Note du CM2 : une expression comme \\(8x^2 + 2\\) n'est <b>ni un prédicat, ni une proposition</b> (elle vaut un nombre, pas « vrai » ou « faux »).</p>

        <h3>2.2 Pourquoi l'ordre des quantificateurs change TOUT</h3>
        <div class="rbox key">
          <h5>Règle d'or : qui dépend de qui ?</h5>
          <ul>
            <li><b>Même famille → on peut échanger :</b> \\(\\forall x, \\forall y\\) c'est pareil que \\(\\forall y, \\forall x\\). Pareil pour \\(\\exists x, \\exists y\\) et \\(\\exists y, \\exists x\\).</li>
            <li><b>Familles différentes → ON N'ÉCHANGE JAMAIS !</b> La variable écrite <i>après</i> a le droit de dépendre de celle écrite <i>avant</i> :
              <ul>
                <li>\\(\\forall x,\\ \\exists y\\) : on te donne un \\(x\\), et <b>pour ce \\(x\\)-là</b> tu choisis un \\(y\\) adapté (\\(y\\) dépend de \\(x\\)).</li>
                <li>\\(\\exists y,\\ \\forall x\\) : tu dois choisir <b>un seul \\(y\\) fixe d'abord</b>, qui doit marcher pour <b>tous</b> les \\(x\\) ! C'est beaucoup plus exigeant.</li>
              </ul>
            </li>
          </ul>
        </div>

        <div class="rbox ex-box">
          <h5>Exemple de la colonie de vacances (CM2 de M. Karfoul)</h5>
          <p>Soient \\(\\mathbb E\\) les enfants et \\(\\mathbb D\\) les desserts :</p>
          <ol>
            <li>\\(\\forall e\\in\\mathbb E,\\ \\exists d\\in\\mathbb D,\\ e\\text{ aime }d\\) → « Chaque enfant aime au moins un dessert » (chacun le sien : Léo aime la glace, Mia aime le flan).</li>
            <li>\\(\\exists d\\in\\mathbb D,\\ \\forall e\\in\\mathbb E,\\ e\\text{ aime }d\\) → « Il existe <b>un même</b> dessert que tous les enfants aiment » (ex. tout le monde adore le gâteau au chocolat).</li>
            <li>\\(\\exists e\\in\\mathbb E,\\ \\forall d\\in\\mathbb D,\\ e\\text{ aime }d\\) → « Il existe un enfant gourmand qui aime tous les desserts ».</li>
            <li>En maths : \\(\\forall x\\in\\mathbb R,\\ \\exists y\\in\\mathbb R,\\ y > x\\) est <b>VRAIE</b> (tu prends \\(y = x + 1\\), qui dépend de \\(x\\)). Mais \\(\\exists y\\in\\mathbb R,\\ \\forall x\\in\\mathbb R,\\ y > x\\) est <b>FAUSSE</b> (aucun nombre réel fixe \\(y\\) n'est plus grand que tous les autres, pas même que \\(y+1\\) !).</li>
          </ol>
        </div>

        <h3>2.3 Distributivité des quantificateurs (le piège caché du CM2)</h3>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Formule</th><th>Équivalence ?</th><th>Pourquoi (avec un exemple évident)</th></tr>
          <tr><td>\\(\\forall x,\\ (P(x)\\wedge Q(x))\\)</td><td class="rok"><b>\\(\\Leftrightarrow\\)</b> \\((\\forall x, P(x)) \\wedge (\\forall x, Q(x))\\)</td><td>\\(\\forall\\) se distribue sur <b>ET</b>.</td></tr>
          <tr><td>\\(\\forall x,\\ (P(x)\\vee Q(x))\\)</td><td class="rbad"><b>PAS \\(\\Rightarrow\\)</b> (seulement \\(\\Leftarrow\\))</td><td>Tout entier est pair <b>ou</b> impair (VRAI), mais il est FAUX que « tous sont pairs ou tous sont impairs » !</td></tr>
          <tr><td>\\(\\exists x,\\ (P(x)\\vee Q(x))\\)</td><td class="rok"><b>\\(\\Leftrightarrow\\)</b> \\((\\exists x, P(x)) \\vee (\\exists x, Q(x))\\)</td><td>\\(\\exists\\) se distribue sur <b>OU</b>.</td></tr>
          <tr><td>\\(\\exists x,\\ (P(x)\\wedge Q(x))\\)</td><td class="rbad"><b>PAS \\(\\Leftarrow\\)</b> (seulement \\(\\Rightarrow\\))</td><td>Il existe un entier pair ET il existe un entier impair (VRAI), mais il n'existe PAS d'entier à la fois pair et impair !</td></tr>
        </table></div>

        <h3>2.4 La recette mécanique en 4 étapes pour NIER une phrase quantifiée</h3>
        <div class="rbox key">
          <h5>Recette infaillible (applique-la de gauche à droite)</h5>
          <ol>
            <li>Chaque \\(\\forall\\) devient \\(\\exists\\), chaque \\(\\exists\\) devient \\(\\forall\\) — <b>sans changer l'ordre des variables</b> !</li>
            <li><b>Ne touche JAMAIS aux ensembles</b> : « \\(\\in \\mathbb R\\) » reste « \\(\\in \\mathbb R\\) », « \\(\\varepsilon > 0\\) » reste « \\(\\varepsilon > 0\\) » (ce sont des domaines, pas la propriété !).</li>
            <li>Nie la propriété finale :
              <ul>
                <li>\\(=\\) devient \\(\\neq\\) (et inversement)</li>
                <li>\\(\\le\\) devient \\(>\\) · \\(<\\) devient \\(\\ge\\) (<b>attention au strict / large !</b>)</li>
                <li>\\(A \\wedge B\\) devient \\(\\overline{A} \\vee \\overline{B}\\) · \\(A \\vee B\\) devient \\(\\overline{A} \\wedge \\overline{B}\\)</li>
                <li>\\(A \\Rightarrow B\\) devient \\(A \\wedge \\overline{B}\\) (<b>PIÈGE : jamais \\(\\Rightarrow\\) !</b>)</li>
              </ul>
            </li>
            <li><b>Contrôle en français</b> : si ta phrase de départ dit « tous les élèves ont la moyenne », sa négation doit dire « au moins un élève n'a pas la moyenne » (et PAS « aucun élève n'a la moyenne » !).</li>
          </ol>
        </div>

        <h3>2.5 Les 8 phrases classiques du CC : traduction + négation</h3>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Phrase en français (\\(f:\\mathbb R\\to\\mathbb R\\))</th><th>Avec quantificateurs</th><th>Sa négation exacte</th></tr>
          <tr><td>\\(f\\) est la fonction nulle</td><td>\\(\\forall x\\in\\mathbb R,\\ f(x) = 0\\)</td><td>\\(\\exists x\\in\\mathbb R,\\ f(x) \\neq 0\\)</td></tr>
          <tr><td>\\(f\\) ne s'annule jamais <i>(CC1 2025)</i></td><td>\\(\\forall x\\in\\mathbb R,\\ f(x) \\neq 0\\)</td><td>\\(\\exists x\\in\\mathbb R,\\ f(x) = 0\\)</td></tr>
          <tr><td>\\(f\\) admet un max en \\(a\\) <i>(CC1 2025)</i></td><td>\\(\\forall x\\in\\mathbb R,\\ f(x) \\le f(a)\\)</td><td>\\(\\exists x\\in\\mathbb R,\\ f(x) > f(a)\\)</td></tr>
          <tr><td>\\(f\\) est majorée sur \\(\\mathbb R\\)</td><td>\\(\\exists M\\in\\mathbb R,\\ \\forall x\\in\\mathbb R,\\ f(x)\\le M\\)</td><td>\\(\\forall M\\in\\mathbb R,\\ \\exists x\\in\\mathbb R,\\ f(x) > M\\)</td></tr>
          <tr><td>\\(f\\) est constante sur \\(\\mathbb R\\)</td><td>\\(\\forall x, y\\in\\mathbb R,\\ f(x) = f(y)\\)</td><td>\\(\\exists x, y\\in\\mathbb R,\\ f(x) \\neq f(y)\\)</td></tr>
          <tr><td>\\(f\\) est croissante sur \\(\\mathbb R\\)</td><td>\\(\\forall x, y\\in\\mathbb R,\\ (x\\le y \\Rightarrow f(x)\\le f(y))\\)</td><td>\\(\\exists x, y\\in\\mathbb R,\\ (x\\le y \\wedge f(x) > f(y))\\)</td></tr>
          <tr><td>\\(f\\) est injective</td><td>\\(\\forall x, y\\in\\mathbb R,\\ (f(x)=f(y) \\Rightarrow x=y)\\)</td><td>\\(\\exists x, y\\in\\mathbb R,\\ (f(x)=f(y) \\wedge x\\neq y)\\)</td></tr>
          <tr><td>\\(f\\) est surjective (de \\(\\mathbb R\\) sur \\(\\mathbb R\\))</td><td>\\(\\forall y\\in\\mathbb R,\\ \\exists x\\in\\mathbb R,\\ f(x) = y\\)</td><td>\\(\\exists y\\in\\mathbb R,\\ \\forall x\\in\\mathbb R,\\ f(x) \\neq y\\)</td></tr>
        </table></div>
        <p class="fine"><b>Bonus — Nier \\(\\exists! x\\in E,\\ P(x)\\) :</b> dire qu'il n'y a <i>pas</i> un unique \\(x\\) veut dire qu'il y en a soit <b>zéro</b>, soit <b>au moins deux distincts</b> : \\((\\forall x\\in E,\\ \\overline{P(x)}) \\;\\vee\\; (\\exists x, y\\in E,\\ x\\neq y \\wedge P(x) \\wedge P(y))\\).</p>
      `
    },

    /* =====================================================================
       3. RAISONNEMENTS & CN/CS
       ===================================================================== */
    {
      id: 'raison',
      num: '3',
      title: 'Raisonnements, CN / CS & modèles de rédaction',
      sub: 'Savoir quelle méthode choisir devant un énoncé et exactement quelles phrases écrire sur la copie.',
      prof: 'A. Karfoul',
      skills: ['raison'],
      html: `
        <p class="rlead">Au CC, on ne juge pas seulement ton résultat : on juge ta <b>méthode</b> et ta <b>rédaction</b>. Voici comment ne plus confondre CN/CS et comment rédiger les 6 grands types de démonstrations.</p>

        <h3>3.1 Condition nécessaire (CN) vs Condition suffisante (CS)</h3>
        <div class="rbox key">
          <h5>Le truc infaillible : la flèche va toujours de S vers N</h5>
          <p class="rformula">\\(\\underbrace{A}_{\\text{Suffisante (S)}} \\;\\Longrightarrow\\; \\underbrace{B}_{\\text{Nécessaire (N)}}\\)</p>
          <ul>
            <li><b>« \\(A\\) est une condition suffisante pour \\(B\\) »</b> : il <b>suffit</b> d'avoir \\(A\\) pour être sûr d'avoir \\(B\\).<br><i>Ex : Être parisien \\(\\Rightarrow\\) être français.</i> Être parisien <b>suffit</b> pour être français.</li>
            <li><b>« \\(B\\) est une condition nécessaire pour \\(A\\) »</b> : il <b>faut obligatoirement</b> avoir \\(B\\) pour pouvoir avoir \\(A\\).<br><i>Ex :</i> Être français est <b>nécessaire</b> pour être parisien (mais pas suffisant : un Rennais est français sans être parisien !).</li>
            <li><b>« Condition nécessaire et suffisante (CNS) »</b> : quand ça marche dans les <b>deux sens</b> (\\(A \\Leftrightarrow B\\)).<br><i>Ex :</i> \\(n\\) pair \\(\\Leftrightarrow\\) \\(n^2\\) pair.</li>
          </ul>
        </div>

        <h4>Inférences valides vs pièges logiques</h4>
        <ul>
          <li><b>Modus ponens (VALIDE ✓)</b> : on sait \\(P\\Rightarrow Q\\) et \\(P\\), on conclut \\(Q\\).</li>
          <li><b>Modus tollens (VALIDE ✓)</b> : on sait \\(P\\Rightarrow Q\\) et \\(\\overline{Q}\\), on conclut \\(\\overline{P}\\) (c'est la contraposée !).</li>
          <li><b>Transitivité (VALIDE ✓)</b> : on sait \\(P\\Rightarrow Q\\) et \\(Q\\Rightarrow R\\), on conclut \\(P\\Rightarrow R\\).</li>
          <li><b>Affirmation du conséquent (FAUX ✕)</b> : savoir \\(P\\Rightarrow Q\\) et \\(Q\\) NE prouve PAS \\(P\\) (le sol est mouillé ≠ il pleut).</li>
          <li><b>Négation de l'antécédent (FAUX ✕)</b> : savoir \\(P\\Rightarrow Q\\) et \\(\\overline{P}\\) NE prouve PAS \\(\\overline{Q}\\) (il ne pleut pas ≠ le sol est sec).</li>
        </ul>

        <h3>3.2 Les 6 types de raisonnements (modèles prêts à rédiger)</h3>

        <div class="rbox ex-box">
          <h5>1. Raisonnement direct — pour montrer \\(P \\Rightarrow Q\\)</h5>
          <p><b>Squelette :</b> « Supposons \\(P\\) vraie. [calculs / déductions…] Donc \\(Q\\) est vraie. »</p>
          <p><b>Exemple (CM3) :</b> Montrer que \\((a\\in\\mathbb Q \\text{ et } b\\in\\mathbb Q) \\Rightarrow a+b\\in\\mathbb Q\\).<br>
          <i>Rédaction :</i> Supposons \\(a, b\\in\\mathbb Q\\). Alors il existe \\(p_1, p_2\\in\\mathbb Z\\) et \\(q_1, q_2\\in\\mathbb N^*\\) tels que \\(a = \\frac{p_1}{q_1}\\) et \\(b = \\frac{p_2}{q_2}\\). Donc \\(a + b = \\frac{p_1 q_2 + p_2 q_1}{q_1 q_2}\\). Or \\(p_1 q_2 + p_2 q_1 \\in \\mathbb Z\\) et \\(q_1 q_2 \\in \\mathbb N^*\\), donc \\(a + b \\in \\mathbb Q\\).</p>
        </div>

        <div class="rbox ex-box">
          <h5>2. Raisonnement par contraposée — quand \\(P\\) est pénible mais \\(\\overline{Q}\\) est facile</h5>
          <p><b>Idée :</b> Au lieu de montrer \\(P\\Rightarrow Q\\), on montre \\(\\overline{Q}\\Rightarrow\\overline{P}\\) (qui dit exactement la même chose !).</p>
          <p><b>Exemple :</b> Montrer que \\(\\forall n\\in\\mathbb Z,\\ n^2\\text{ pair} \\Rightarrow n\\text{ pair}\\).<br>
          <i>Pourquoi pas en direct ?</i> Partir de \\(n^2 = 2k\\) donne \\(n = \\sqrt{2k}\\), on est coincé !<br>
          <i>Rédaction par contraposée :</i> Montrons la contraposée : « \\(n\\text{ impair} \\Rightarrow n^2\\text{ impair}\\) ». Supposons \\(n\\) impair. Alors il existe \\(k\\in\\mathbb Z\\) tel que \\(n = 2k+1\\). D'où \\(n^2 = (2k+1)^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1\\). Comme \\(2k^2+2k\\in\\mathbb Z\\), \\(n^2\\) est impair. Par contraposée, si \\(n^2\\) est pair alors \\(n\\) est pair.</p>
        </div>

        <div class="rbox ex-box">
          <h5>3. Raisonnement par l'absurde — LE GRAND CLASSIQUE (EXO 3 DU CC1 2025 !)</h5>
          <p><b>Idée :</b> Pour montrer qu'un énoncé \\(\\mathcal P\\) est vrai, on suppose <b>le contraire \\(\\overline{\\mathcal P}\\)</b>, et on arrive à une <b>contradiction</b> (quelque chose d'impossible, comme \\(0 = 1\\) ou \\(xy = 0\\) alors qu'on a supposé \\(xy \\neq 0\\)).</p>
          <p><b>ATTENTION si \\(\\mathcal P\\) est une implication \\(A \\Rightarrow B\\) :</b> sa négation est <b>\\(A \\wedge \\overline{B}\\)</b> ! On suppose donc <b>l'hypothèse \\(A\\) vraie ET la conclusion \\(B\\) fausse</b>.</p>
          <p><b>Exemple exact du CC1 2025 :</b> Montrer par l'absurde \\(xy\\neq 0 \\Rightarrow (x\\neq 0 \\text{ et } y\\neq 0)\\).<br>
          <i>Rédaction parfaite :</i> Supposons par l'absurde que \\(xy\\neq 0\\) et que la négation de « \\(x\\neq 0\\) et \\(y\\neq 0\\) » soit vraie, c'est-à-dire <b>\\(x = 0\\) ou \\(y = 0\\)</b> (loi de De Morgan !).<br>
          – Si \\(x = 0\\), alors \\(xy = 0\\cdot y = 0\\).<br>
          – Si \\(y = 0\\), alors \\(xy = x\\cdot 0 = 0\\).<br>
          Dans les deux cas, \\(xy = 0\\), ce qui <b>contredit</b> l'hypothèse \\(xy \\neq 0\\). L'hypothèse de départ est donc absurde : si \\(xy\\neq 0\\), alors \\(x\\neq 0\\) et \\(y\\neq 0\\).</p>
          <p><b>Autre classique :</b> \\(\\sqrt2 \\notin \\mathbb Q\\). On suppose \\(\\sqrt2 = \\frac pq\\) <b>irréductible</b> (\\(p, q\\) pas tous deux pairs). Alors \\(p^2 = 2q^2\\) → \\(p^2\\) pair → \\(p\\) pair → \\(p = 2k\\) → \\(4k^2 = 2q^2\\) → \\(q^2 = 2k^2\\) → \\(q\\) pair aussi ! Contradiction avec « fraction irréductible ».</p>
        </div>

        <div class="rbox ex-box">
          <h5>4. Disjonction des cas — couper le problème en morceaux</h5>
          <p><b>Quand ?</b> Dès qu'il y a une valeur absolue (\\(|x-1|\\) selon \\(x\\ge 1\\) ou \\(x < 1\\)), ou une parité (\\(n\\) pair ou \\(n\\) impair).</p>
          <p><b>Exemple :</b> Montrer que \\(\\forall n\\in\\mathbb N,\\ n(n+1)\\) est pair.<br>
          <i>Cas 1 :</i> \\(n\\) est pair, \\(n = 2k\\) → \\(n(n+1) = 2k(2k+1)\\), pair.<br>
          <i>Cas 2 :</i> \\(n\\) est impair, \\(n = 2k+1\\) → \\(n+1 = 2k+2 = 2(k+1)\\) est pair, donc \\(n(n+1) = 2(2k+1)(k+1)\\), pair.<br>
          Tous les entiers sont soit pairs soit impairs : c'est donc vrai pour tout \\(n\\in\\mathbb N\\).</p>
        </div>

        <div class="rbox ex-box">
          <h5>5. Contre-exemple — uniquement pour prouver qu'un « \\(\\forall\\) » est FAUX</h5>
          <p><b>Exemple :</b> « Pour tout \\(x\\in\\mathbb R,\\ x^2 > x\\) » est-elle vraie ?<br>
          <i>Rédaction :</i> Non. Pour \\(x = 0\\) (ou \\(x = \\frac12\\)), \\(x^2 = 0\\) n'est pas strictement supérieur à \\(0\\). C'est un contre-exemple : l'assertion est fausse.<br>
          <i>Piège :</i> Un exemple ne prouve <b>jamais</b> qu'un « \\(\\forall\\) » est vrai, il prouve seulement qu'un « \\(\\exists\\) » est vrai ou qu'un « \\(\\forall\\) » est faux.</p>
        </div>

        <div class="rbox ex-box">
          <h5>6. Récurrence — pour une propriété \\(P(n)\\) qui dépend d'un entier \\(n\\)</h5>
          <p><b>Image mentale :</b> Une file infinie de dominos. Pour que tous tombent, il faut exactement 2 choses : (1) pousser le premier domino (<b>initialisation</b>), et (2) être sûr que chaque domino fait tomber le suivant (<b>hérédité</b>).</p>
          <p><b>Exemple (CM3) :</b> Montrer que \\(\\forall n\\in\\mathbb N^*,\\ \\sum_{k=1}^n k = \\frac{n(n+1)}{2}\\).</p>
          <ol>
            <li><b>Initialisation (\\(n = 1\\)) :</b> À gauche \\(\\sum_{k=1}^1 k = 1\\). À droite \\(\\frac{1\\times 2}{2} = 1\\). Égalité vraie → \\(P(1)\\) est vraie.</li>
            <li><b>Hérédité :</b> Soit \\(n\\ge 1\\) <i>fixé</i>. On suppose \\(P(n)\\) vraie (hypothèse de récurrence : \\(\\sum_{k=1}^n k = \\frac{n(n+1)}{2}\\)). Montrons \\(P(n+1)\\) :
            \\[\\sum_{k=1}^{n+1} k = \\underbrace{\\sum_{k=1}^n k}_{\\text{HR}} + (n+1) = \\frac{n(n+1)}{2} + (n+1) = (n+1)\\left(\\frac{n}{2} + 1\\right) = \\frac{(n+1)(n+2)}{2}.\\]
            C'est exactement \\(P(n+1)\\) !</li>
            <li><b>Conclusion :</b> Par principe de récurrence, \\(P(n)\\) est vraie pour tout \\(n\\in\\mathbb N^*\\).</li>
          </ol>
        </div>
      `
    },

    /* =====================================================================
       4. ENSEMBLES
       ===================================================================== */
    {
      id: 'ensembles',
      num: '4',
      title: 'Ensembles, diagrammes de Venn, crible, parties & produit cartésien',
      sub: 'Ne plus confondre ∈ et ⊆, maîtriser le crible à 2 et 3 ensembles, P(E), partitions et E × F.',
      prof: 'M. Bauer',
      skills: ['ops', 'crible', 'parties'],
      html: `
        <p class="rlead">Un ensemble, c'est un « sac » d'objets appelés <b>éléments</b>. Dans un sac, ni l'ordre ni les doublons ne comptent : \\(\\{a, b, b\\} = \\{b, a\\} = \\{a, b\\}\\).</p>

        <h3>4.1 Deux façons d'écrire un ensemble & le piège \\(\\in\\) vs \\(\\subseteq\\)</h3>
        <ul>
          <li><b>En extension</b> (on liste tout) : \\(A = \\{-1, 1\\}\\).</li>
          <li><b>En compréhension</b> (on donne une règle) : \\(A = \\{x\\in\\mathbb R \\mid x^2 = 1\\}\\).</li>
        </ul>

        <div class="rbox warn">
          <h5>Le piège n°1 de M. Bauer : \\(\\in\\) (appartient) ≠ \\(\\subseteq\\) (est inclus)</h5>
          <ul>
            <li>\\(x \\in E\\) : \\(x\\) est <b>un élément</b> du sac \\(E\\). Pour le voir, enlève la première et la dernière accolade de \\(E\\) et regarde si \\(x\\) est dans la liste.</li>
            <li>\\(A \\subseteq E\\) : \\(A\\) est un <b>sous-ensemble</b> de \\(E\\) (chaque élément de \\(A\\) est dans \\(E\\)).</li>
            <li><b>L'exemple tordu du cours :</b> Soit \\(E = \\{a,\\ \\{a, b\\}\\}\\). Ses éléments sont <b>2 choses</b> : \\(a\\) et \\(\\{a, b\\}\\). Donc \\(|E| = 2\\) !
              <ul>
                <li>\\(a \\in E\\) (VRAI) · \\(\\{a\\} \\subseteq E\\) (VRAI) · \\(\\{a\\} \\in E\\) (FAUX)</li>
                <li>\\(\\{a, b\\} \\in E\\) (VRAI, c'est le 2e objet de la liste !) · \\(\\{\\{a, b\\}\\} \\subseteq E\\) (VRAI)</li>
                <li>\\(b \\in E\\) (FAUX : \\(b\\) est dans le petit sac, pas directement dans \\(E\\) !)</li>
              </ul>
            </li>
            <li><b>\\(\\varnothing\\) vs \\(\\{\\varnothing\\}\\) :</b> \\(\\varnothing\\) est un sac vide (0 élément). \\(\\{\\varnothing\\}\\) est un sac qui contient 1 sac vide (1 élément !). On a <b>toujours</b> \\(\\varnothing \\subseteq E\\) et \\(E \\subseteq E\\).</li>
          </ul>
        </div>
        <p><b>Comment montrer que deux ensembles sont égaux (\\(E = F\\)) ?</b> Par <b>double inclusion</b> : on montre d'abord \\(E \\subseteq F\\) (soit \\(x\\in E\\), montrons \\(x\\in F\\)), puis \\(F \\subseteq E\\).</p>

        <h3>4.2 Les opérations sur les ensembles (en dessin !)</h3>
        ${SVG_VENN_OPS}
        <ul>
          <li><b>Union</b> \\(A\\cup B\\) : éléments dans \\(A\\) <b>ou</b> dans \\(B\\) (ou les deux).</li>
          <li><b>Intersection</b> \\(A\\cap B\\) : éléments dans \\(A\\) <b>et</b> dans \\(B\\). Si \\(A\\cap B = \\varnothing\\), on dit que \\(A\\) et \\(B\\) sont <b>disjoints</b>.</li>
          <li><b>Différence</b> \\(A\\setminus B = A\\cap\\overline{B}\\) : dans \\(A\\), mais pas dans \\(B\\).</li>
          <li><b>Différence symétrique</b> \\(A\\,\\Delta\\,B = (A\\setminus B)\\cup(B\\setminus A)\\) : dans un seul des deux (le « ou exclusif »).</li>
          <li><b>Complémentaire</b> \\(\\overline{A} = \\mathcal C_E(A) = E\\setminus A\\) : tout ce qui est dans \\(E\\) en dehors de \\(A\\).</li>
          <li><b>De Morgan</b> (exactement comme en logique !) : \\(\\overline{A\\cup B} = \\overline{A}\\cap\\overline{B}\\) et \\(\\overline{A\\cap B} = \\overline{A}\\cup\\overline{B}\\).</li>
        </ul>

        <h3>4.3 La formule du crible (ne jamais compter deux fois !)</h3>
        <p>Si on additionne \\(|A| + |B|\\), tous les gens qui sont au milieu (\\(A\\cap B\\)) ont été comptés <b>deux fois</b>. On les retire une fois :</p>
        <p class="rformula">\\(|A\\cup B| = |A| + |B| - |A\\cap B|\\)</p>
        <p>Et pour <b>trois</b> ensembles, on ajoute les 3, on retire les 3 intersections 2 à 2, puis on <b>rajoute</b> le centre (car il avait été ajouté 3 fois et retiré 3 fois = 0 fois !) :</p>
        <p class="rformula">\\(|A\\cup B\\cup C| = |A| + |B| + |C| - |A\\cap B| - |A\\cap C| - |B\\cap C| + |A\\cap B\\cap C|\\)</p>

        <div class="rbox ex-box">
          <h5>Exemple complet : Exercice 6 du CC1 2025</h5>
          <p>Un TD a <b>29 étudiants</b>. Chacun prend <b>au moins un</b> des modules A et B (donc personne dehors : \\(|A\\cup B| = 29\\)). On sait que \\(|A| = 18\\) et \\(|A\\cap B| = 12\\).</p>
          <ol>
            <li><b>Combien ont pris B ?</b> On énonce le crible : \\(|A\\cup B| = |A| + |B| - |A\\cap B|\\). Donc \\(29 = 18 + |B| - 12 \\implies |B| = 29 - 18 + 12 = \\mathbf{23}\\).</li>
            <li><b>Uniquement A :</b> \\(|A\\setminus B| = |A| - |A\\cap B| = 18 - 12 = \\mathbf{6}\\).</li>
            <li><b>Uniquement B :</b> \\(|B\\setminus A| = |B| - |A\\cap B| = 23 - 12 = \\mathbf{11}\\).</li>
            <li><b>Diagramme de Venn (rempli depuis le centre !) :</b></li>
          </ol>
          ${SVG_VENN_CC1}
          <p>Vérification : \\(6 + 12 = 18 = |A|\\), \\(12 + 11 = 23 = |B|\\), et \\(6 + 12 + 11 = 29 = |A\\cup B|\\). Impossible de se tromper !</p>
        </div>

        <p class="fine"><b>Astuce pour 3 ensembles (TD 1.5, 800 employés) :</b> Si on demande « combien n'ont <i>aucune</i> propriété ? », c'est \\(\\text{Total} - |A\\cup B\\cup C|\\). Si on demande « exactement 2 », pour chaque paire on enlève le triple : \\((|A\\cap B| - |A\\cap B\\cap C|) + (|A\\cap C| - |A\\cap B\\cap C|) + (|B\\cap C| - |A\\cap B\\cap C|)\\).</p>

        <h3>4.4 Partitions, Produit cartésien et Ensemble des parties \\(\\mathcal P(E)\\)</h3>
        <ul>
          <li><b>Partition de \\(E\\) :</b> découper \\(E\\) comme un gâteau en morceaux \\(\\{E_1, \\dots, E_n\\}\\) tels que :
            <ol><li>Aucun morceau n'est vide (\\(E_i \\neq \\varnothing\\)) ;</li><li>Les morceaux ne se chevauchent pas (\\(E_i \\cap E_j = \\varnothing\\) pour \\(i\\neq j\\)) ;</li><li>Mis ensemble, ils refont tout \\(E\\) (\\(E_1\\cup\\dots\\cup E_n = E\\)).</li></ol>
            Alors \\(|E| = |E_1| + \\dots + |E_n|\\). Exemple : \\(\\{\\text{pairs}, \\text{impairs}\\}\\) est une partition de \\(\\mathbb N\\).</li>
          <li><b>Produit cartésien \\(E \\times F\\) :</b> ensemble de tous les <b>couples ordonnés</b> \\((x, y)\\) avec \\(x\\in E\\) et \\(y\\in F\\).
            <ul>
              <li>L'ordre compte : \\((1, 2) \\neq (2, 1)\\), donc en général \\(E\\times F \\neq F\\times E\\) !</li>
              <li>Cardinal : \\(|E\\times F| = |E| \\times |F|\\) et \\(|E^n| = |E|^n\\).<br><i>Ex. Digicode (TD 1.12) :</i> 3 chiffres (0 à 9) puis 2 lettres parmi A,B,C,D = \\(\\{0,\\dots,9\\}^3 \\times \\{A,B,C,D\\}^2\\), donc \\(10^3 \\times 4^2 = 16\\,000\\) codes.</li>
            </ul>
          </li>
          <li><b>Ensemble des parties \\(\\mathcal P(E)\\) :</b> le sac qui contient <b>tous les sous-ensembles</b> de \\(E\\) (y compris \\(\\varnothing\\) et \\(E\\) entier !).
            <ul>
              <li><b>Formule magique :</b> si \\(|E| = n\\), alors \\(|\\mathcal P(E)| = 2^n\\).</li>
              <li><i>Pourquoi \\(2^n\\) ?</i> Pour fabriquer une partie, tu passes devant chaque élément de \\(E\\) et tu dis « OUI (dedans) » ou « NON (dehors) » : 2 choix par élément, donc \\(2\\times 2\\times\\dots\\times 2 = 2^n\\) !</li>
              <li><i>Exemple :</i> \\(E = \\{a, b, c\\}\\) (\\(n=3\\)) → \\(2^3 = 8\\) parties : \\(\\mathcal P(E) = \\{\\varnothing,\\ \\{a\\},\\ \\{b\\},\\ \\{c\\},\\ \\{a,b\\},\\ \\{a,c\\},\\ \\{b,c\\},\\ \\{a,b,c\\}\\}\\).</li>
              <li><i>CC1 2025 :</i> \\(E = \\{a, b, c, d, e\\}\\) (5 éléments) → \\(|\\mathcal P(E)| = 2^5 = 32\\).</li>
            </ul>
          </li>
        </ul>
      `
    },

    /* =====================================================================
       5. APPLICATIONS
       ===================================================================== */
    {
      id: 'applications',
      num: '5',
      title: 'Applications, images, bijections & ensembles dénombrables',
      sub: 'Distinction f⁻¹(B) vs réciproque, injectif/surjectif/bijectif en un clin d\'œil, et pourquoi ℕ, ℤ, ℚ ont le même cardinal.',
      prof: 'M. Bauer',
      skills: ['image', 'inj', 'compo'],
      html: `
        <p class="rlead">Une application \\(f : E \\to F\\) associe à <b>chaque</b> élément \\(x\\) du départ \\(E\\) <b>un et un seul</b> élément \\(f(x)\\) de l'arrivée \\(F\\). Une flèche par point au départ — jamais 0, jamais 2 !</p>

        <h3>5.1 Vocabulaire essentiel</h3>
        <ul>
          <li>\\(E\\) = <b>ensemble de départ</b> (domaine) ; \\(F\\) = <b>ensemble d'arrivée</b> (codomaine).</li>
          <li>Si \\(y = f(x)\\) : \\(y\\) est <b>l'image</b> de \\(x\\) (elle est unique), et \\(x\\) est <b>un antécédent</b> de \\(y\\) (un \\(y\\) peut avoir 0, 1 ou plusieurs antécédents !).</li>
          <li><b>Attention :</b> le <b>graphe</b> est l'ensemble de couples \\(\\Gamma = \\{(x, f(x)) \\mid x\\in E\\} \\subseteq E\\times F\\) ; la courbe dessinée est sa <i>représentation graphique</i>.</li>
        </ul>

        <h3>5.2 Image directe \\(f(A)\\) vs Image réciproque \\(f^{-1}(B)\\)</h3>
        <div class="rbox key">
          <h5>Les deux sens de lecture sur un graphique</h5>
          <ul>
            <li><b>Image directe \\(f(A) = \\{f(x) \\mid x\\in A\\}\\)</b> : tu fixes une zone \\(A\\) sur l'axe horizontal (\\(x\\)), et tu regardes quelles hauteurs (\\(y\\)) la courbe atteint.</li>
            <li><b>Image réciproque \\(f^{-1}(B) = \\{x\\in E \\mid f(x)\\in B\\}\\)</b> : tu fixes une zone \\(B\\) sur l'axe vertical (\\(y\\)), et tu cherches <b>TOUS</b> les \\(x\\) horizontaux qui atterrissent dans \\(B\\).</li>
          </ul>
          <p><b>PIÈGE N°1 :</b> \\(f^{-1}(B)\\) est un <b>ensemble</b> qui existe <b>TOUJOURS</b>, même si \\(f\\) n'est pas bijective ! Ne le confonds pas avec la <i>fonction réciproque</i>.</p>
        </div>

        <div class="rbox ex-box">
          <h5>Exemples pièges avec \\(f : \\mathbb R \\to \\mathbb R,\\ x \\mapsto x^2\\)</h5>
          <ul>
            <li><b>\\(f([-1, 2]) = [0, 4]\\)</b> — et surtout <b>PAS</b> \\([1, 4]\\) ! Pourquoi ? Parce qu'entre \\(-1\\) et \\(2\\), \\(x\\) passe par \\(0\\), où \\(x^2\\) descend jusqu'à \\(0\\) ! Il faut regarder le min et le max sur tout l'intervalle, pas juste les deux bords.</li>
            <li><b>\\(f^{-1}(\\{4\\}) = \\{-2, 2\\}\\)</b> : les deux solutions de \\(x^2 = 4\\).</li>
            <li><b>\\(f^{-1}(\\{-1\\}) = \\varnothing\\)</b> : aucun réel n'a un carré égal à \\(-1\\).</li>
            <li><b>\\(f^{-1}([1, 4]) = [-2, -1] \\cup [1, 2]\\)</b> : on cherche \\(1\\le x^2\\le 4\\), attention aux deux branches (positive et négative) !</li>
            <li><b>\\(f(2) = 4\\) vs \\(f(\\{2\\}) = \\{4\\}\\)</b> : l'image d'un élément est un élément ; l'image d'un ensemble est un ensemble.</li>
          </ul>
        </div>

        <h3>5.3 Injective, Surjective, Bijective : tout voir en 10 secondes</h3>
        ${SVG_INJ_SURJ}
        <p>La question unique à te poser : <b>« Combien d'antécédents (flèches reçues) a chaque \\(y \\in F\\) ? »</b></p>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Propriété</th><th>Nombre d'antécédents par \\(y\\in F\\)</th><th>Formule officielle</th><th>Comment le PROUVER sur ta copie</th><th>Comment le RÉFUTER</th></tr>
          <tr><td><b>Injective</b></td><td><b>Au plus 1</b> (\\(\\le 1\\))</td><td>\\(f(x)=f(x') \\Rightarrow x=x'\\)</td><td>« Soient \\(x, x'\\in E\\) tels que \\(f(x)=f(x')\\). [calcul] Donc \\(x = x'\\). »</td><td>Trouver \\(x\\neq x'\\) avec \\(f(x)=f(x')\\) (ex. \\(f(-1)=f(1)\\)).</td></tr>
          <tr><td><b>Surjective</b></td><td><b>Au moins 1</b> (\\(\\ge 1\\))</td><td>\\(\\forall y\\in F,\\ \\exists x\\in E,\\ f(x)=y\\)</td><td>« Soit \\(y\\in F\\). On résout \\(f(x)=y\\) → on trouve un \\(x\\in E\\). »</td><td>Trouver un \\(y\\in F\\) sans solution (ex. \\(y=-1\\) pour \\(x^2\\)).</td></tr>
          <tr><td><b>Bijective</b></td><td><b>Exactement 1</b> (\\(= 1\\))</td><td>\\(\\forall y\\in F,\\ \\exists! x\\in E,\\ f(x)=y\\)</td><td>Montrer injective + surjective, <b>OU</b> exhiber \\(g\\) avec \\(g\\circ f = \\mathrm{Id}_E\\) et \\(f\\circ g = \\mathrm{Id}_F\\).</td><td>Montrer non injective ou non surjective.</td></tr>
        </table></div>

        <div class="rbox warn">
          <h5>PIÈGE MORTEL : les ensembles \\(E\\) et \\(F\\) changent tout !</h5>
          <p>Regarde la <b>même</b> formule \\(x \\mapsto x^2\\) selon \\(E\\) et \\(F\\) :</p>
          <ul>
            <li>\\(\\mathbb R \\to \\mathbb R\\) : <b>ni injective</b> (\\((-1)^2=1^2\\)), <b>ni surjective</b> (\\(-1\\) non atteint).</li>
            <li>\\(\\mathbb R \\to \\mathbb R_+\\) : <b>surjective</b> (tout \\(y\\ge 0\\) vaut \\((\\sqrt y)^2\\)), pas injective.</li>
            <li>\\(\\mathbb R_+ \\to \\mathbb R\\) : <b>injective</b> (sur \\(\\mathbb R_+\\), \\(x^2=x'^2\\Rightarrow x=x'\\)), pas surjective.</li>
            <li>\\(\\mathbb R_+ \\to \\mathbb R_+\\) : <b>BIJECTIVE !</b> Sa réciproque est \\(x \\mapsto \\sqrt{x}\\). (C'est pour ça que \\(\\sqrt{x^2} = x\\) ne vaut que pour \\(x \\ge 0\\), sinon \\(\\sqrt{(-1)^2} = 1 \\neq -1\\) !)</li>
          </ul>
          <p><b>Astuce analyse (Th. 2.23) :</b> Si \\(f\\) est continue et strictement monotone (strictement croissante ou décroissante) sur un intervalle \\(I\\), alors elle est bijective de \\(I\\) sur \\(f(I)\\).</p>
        </div>

        <h3>5.4 Composition \\(g \\circ f\\) et fonction réciproque \\(f^{-1}\\)</h3>
        <ul>
          <li><b>On lit de droite à gauche :</b> \\((g \\circ f)(x) = g(f(x))\\). On applique d'abord \\(f\\) à \\(x\\), puis \\(g\\) au résultat. En général \\(g \\circ f \\neq f \\circ g\\) !</li>
          <li><b>Réciproque d'une composée :</b> \\((g \\circ f)^{-1} = f^{-1} \\circ g^{-1}\\) (l'ordre s'inverse ! Comme chaussettes puis chaussures : pour défaire, on retire d'abord les chaussures, puis les chaussettes).</li>
          <li><b>Comment trouver la formule de \\(f^{-1}\\) en 3 étapes :</b>
            <div class="rbox ex-box">
              <h5>Exemple : \\(f : \\mathbb R\\setminus\\{1\\} \\to \\mathbb R\\setminus\\{2\\},\\ x \\mapsto \\dfrac{2x}{x - 1}\\)</h5>
              <ol>
                <li>Pose \\(y = f(x)\\), donc \\(y = \\dfrac{2x}{x - 1}\\).</li>
                <li>Isole \\(x\\) en fonction de \\(y\\) : \\(y(x - 1) = 2x \\iff yx - y = 2x \\iff x(y - 2) = y \\iff x = \\dfrac{y}{y - 2}\\) (possible car \\(y \\neq 2\\)).</li>
                <li>Conclus : \\(f^{-1}(y) = \\dfrac{y}{y - 2}\\) (ou en renommant la variable : \\(f^{-1}(x) = \\dfrac{x}{x - 2}\\)). Vérification rapide : \\(f(2) = 4\\) et \\(f^{-1}(4) = \\frac42 = 2\\) ✓.</li>
              </ol>
            </div>
          </li>
        </ul>

        <h3>5.5 Compter les applications entre ensembles finis (EXO 5 DU CC1 2025 !)</h3>
        <p>Si \\(|E| = n\\) (départ) et \\(|F| = m\\) (arrivée) :</p>
        <ul>
          <li><b>Nombre d'applications \\(E \\to F\\) :</b> \\(m^n\\) (chacun des \\(n\\) éléments de \\(E\\) choisit son image parmi \\(m\\) possibilités). Attention à l'ordre : c'est <b>\\(\\text{Arrivée}^{\\text{Départ}}\\)</b> !</li>
          <li><b>Injection possible ?</b> Seulement si \\(n \\le m\\) (principe des tiroirs : impossible de caser 4 pigeons dans 3 trous sans collision). Nombre d'injections : \\(A_m^n = m(m-1)\\cdots(m-n+1) = \\dfrac{m!}{(m-n)!}\\).</li>
          <li><b>Surjection possible ?</b> Seulement si \\(n \\ge m\\) (pour couvrir les \\(m\\) éléments de \\(F\\), il faut au moins \\(m\\) flèches).</li>
          <li><b>Bijection possible ?</b> Seulement si \\(n = m\\). Nombre de bijections de \\(E\\) dans \\(E\\) : \\(n!\\).</li>
        </ul>

        <h3>5.6 Cardinaux infinis et dénombrabilité (EXOS 5 & 7 DU CC1 2025 !)</h3>
        <div class="rbox info">
          <h5>Pourquoi « infini » a plusieurs tailles !</h5>
          <p>Pour les ensembles infinis, on ne peut pas compter « 1, 2, 3… » jusqu'au bout. Donc par définition, <b>deux ensembles \\(A\\) et \\(B\\) ont le même cardinal s'il existe une bijection entre \\(A\\) et \\(B\\)</b>.</p>
          <p>Un ensemble est dit <b>dénombrable</b> s'il a le même cardinal que \\(\\mathbb N\\) — autrement dit, si on peut <b>écrire tous ses éléments en une liste numérotée</b> \\(e_0, e_1, e_2, \\dots\\).</p>
          <ul>
            <li><b>\\(\\mathbb N\\) et les entiers pairs \\(E = \\{0, 2, 4, \\dots\\}\\) ont le MÊME cardinal (Exo 7 CC1 2025) !</b><br>
            Preuve : \\(f : \\mathbb N \\to E,\\ n \\mapsto 2n\\). Injective : \\(2n = 2m \\Rightarrow n = m\\). Surjective : tout \\(y\\in E\\) s'écrit \\(y = 2k = f(k)\\) avec \\(k\\in\\mathbb N\\). Donc \\(f\\) est bijective → même cardinal, bien que \\(E \\subsetneq \\mathbb N\\) ! (Impossible pour des ensembles finis !)</li>
            <li><b>\\(\\mathbb N^*\\) est dénombrable :</b> bijection \\(n \\mapsto n+1\\) (Hôtel infini de Hilbert : chaque client passe dans la chambre suivante pour libérer la chambre 0 !).</li>
            <li><b>\\(\\mathbb Z\\) est dénombrable :</b> on peut tous les lister en alternant : \\(0, 1, -1, 2, -2, 3, -3, \\dots\\)</li>
            <li><b>\\(\\mathbb Q\\) est dénombrable :</b> on range les fractions dans un tableau \\(p/q\\) et on les parcourt en diagonale (serpentin).</li>
            <li><b>\\(\\mathbb R\\) N'EST PAS dénombrable !</b> (Argument diagonal de Cantor : aucune liste ne peut contenir tous les réels, on peut toujours fabriquer un réel qui diffère du \\(n\\)-ième nombre à la \\(n\\)-ième décimale.)</li>
          </ul>
          <p><b>À retenir par cœur pour les questions de cours :</b> \\(\\mathbb N, \\mathbb N^*, \\mathbb Z, \\mathbb Q\\) → <b>OUI (dénombrables)</b> · \\(\\mathbb R\\) → <b>NON</b>.</p>
        </div>
      `
    },

    /* =====================================================================
       6. RELATIONS
       ===================================================================== */
    {
      id: 'relations',
      num: '6',
      title: 'Relations d\'équivalence, classes, relations d\'ordre & bornes',
      sub: 'Voir les 4 propriétés sur un graphe, rédiger une preuve d\'équivalence, trouver les classes et ne plus jamais confondre max et sup.',
      prof: 'M. Bauer',
      skills: ['rel', 'classes', 'ordre'],
      html: `
        <p class="rlead">Une <b>relation binaire</b> \\(\\mathcal R\\) sur \\(E\\), c'est simplement une règle qui dit, pour deux éléments \\(x\\) et \\(y\\) de \\(E\\), s'ils sont reliés (\\(x\\mathcal R y\\)) ou non. On peut la représenter par son <b>graphe</b> \\(\\Gamma = \\{(x,y)\\in E\\times E \\mid x\\mathcal R y\\}\\) (des couples ou des flèches).</p>

        <h3>6.1 Les 4 propriétés vues en flèches (et leurs pièges)</h3>
        ${SVG_REL_PROPS}
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Propriété</th><th>Définition officielle</th><th>En français simple</th><th>Dans le tableau / graphe</th></tr>
          <tr><td><b>Réflexive (R)</b></td><td>\\(\\forall x\\in E,\\ x\\mathcal R x\\)</td><td>Chacun est relié à lui-même</td><td>Une boucle sur <b>chaque</b> sommet (toute la diagonale)</td></tr>
          <tr><td><b>Symétrique (S)</b></td><td>\\(\\forall x, y,\\ x\\mathcal R y \\Rightarrow y\\mathcal R x\\)</td><td>Si \\(x\\to y\\), alors \\(y\\to x\\)</td><td>Toutes les flèches sont à double sens</td></tr>
          <tr><td><b>Antisymétrique (A)</b></td><td>\\(\\forall x, y,\\ (x\\mathcal R y \\wedge y\\mathcal R x) \\Rightarrow x = y\\)</td><td>Pas d'aller-retour entre 2 éléments différents</td><td><b>Jamais</b> de double flèche entre \\(x\\neq y\\)</td></tr>
          <tr><td><b>Transitive (T)</b></td><td>\\(\\forall x, y, z,\\ (x\\mathcal R y \\wedge y\\mathcal R z) \\Rightarrow x\\mathcal R z\\)</td><td>Chaîne \\(x\\to y\\to z\\) donne le raccourci \\(x\\to z\\)</td><td>Tout chemin de longueur 2 a sa flèche directe</td></tr>
        </table></div>

        <div class="rbox warn">
          <h5>2 énormes pièges à éviter</h5>
          <ul>
            <li><b>Antisymétrique n'est PAS le contraire de symétrique !</b> L'égalité « \\(=\\) » est à la fois symétrique ET antisymétrique (il n'y a aucune flèche entre deux éléments différents). Inversement, une relation avec un aller-retour \\(1\\leftrightarrow 2\\) et un sens unique \\(2\\to 3\\) n'est ni symétrique, ni antisymétrique !</li>
            <li><b>« Être perpendiculaire » (\\(\\perp\\)) n'est PAS transitive !</b> Si \\(D_1 \\perp D_2\\) et \\(D_2 \\perp D_3\\), alors \\(D_1\\) et \\(D_3\\) sont <b>parallèles</b>, pas perpendiculaires ! (Et pas réflexive non plus.) En revanche « être parallèle » (\\(\\parallel\\)) EST une relation d'équivalence.</li>
          </ul>
        </div>

        <h3>6.2 Relation d'équivalence (R + S + T) et classes d'équivalence</h3>
        <p>Une relation d'équivalence = <b>Réflexive + Symétrique + Transitive</b>. Pense à : <i>« avoir la même caractéristique »</i> (même âge, même reste modulo \\(n\\), même distance au centre, même direction, même image \\(f(x) = f(y)\\)).</p>
        <ul>
          <li><b>Classe d'équivalence de \\(x\\)</b> : \\(C(x) = \\overline{x} = \\{y\\in E \\mid x\\mathcal R y\\}\\) (le groupe de tous ceux qui sont dans le même « sac » que \\(x\\)).</li>
          <li><b>Théorème fondamental :</b> Les classes d'équivalence forment une <b>partition</b> de \\(E\\) ! Deux classes sont soit <b>identiques</b> (si \\(x\\mathcal R y\\), alors \\(C(x) = C(y)\\)), soit <b>disjointes</b>.</li>
          <li><b>Système de représentants :</b> un ensemble qui contient <b>exactement un</b> élément de chaque classe (le « chef de groupe » de chaque sac).</li>
          <li><b>Ensemble quotient \\(E / \\mathcal R\\) :</b> l'ensemble des classes (ex. \\(\\mathbb Z / 5\\mathbb Z = \\{\\overline{0}, \\overline{1}, \\overline{2}, \\overline{3}, \\overline{4}\\}\\)).</li>
        </ul>

        <div class="rbox ex-box">
          <h5>Modèles de rédaction des 3 grands exercices types du CC</h5>
          <p><b>Type A — Rotations de centre \\(O\\) (Exo 8 du CC1 2025) :</b> \\(N\\mathcal R M \\iff \\exists\\theta\\in\\mathbb R,\\ M = r_\\theta(N)\\).</p>
          <ul>
            <li><b>Réflexive :</b> Pour tout \\(N\\), \\(N = r_0(N)\\) (rotation d'angle 0), donc \\(N\\mathcal R N\\).</li>
            <li><b>Symétrique :</b> Si \\(N\\mathcal R M\\), il existe \\(\\theta\\) tel que \\(M = r_\\theta(N)\\), donc \\(N = r_{-\\theta}(M)\\), d'où \\(M\\mathcal R N\\).</li>
            <li><b>Transitive :</b> Si \\(M = r_\\theta(N)\\) et \\(P = r_{\\theta'}(M)\\), alors \\(P = r_{\\theta'}(r_\\theta(N)) = r_{\\theta+\\theta'}(N)\\), donc \\(N\\mathcal R P\\).</li>
            <li><b>Classe de \\(N\\) :</b> Une rotation de centre \\(O\\) conserve la distance \\(OM = ON\\), et tout point à distance \\(ON\\) s'obtient par rotation. Donc \\(C(N)\\) est le <b>cercle de centre \\(O\\) passant par \\(N\\)</b> (et \\(\\{O\\}\\) si \\(N = O\\)).</li>
          </ul>
          <p><b>Type B — Congruence modulo \\(n\\) (TD 3.8) :</b> \\(a \\equiv b\\ [5] \\iff \\exists k\\in\\mathbb Z,\\ b - a = 5k\\).</p>
          <ul>
            <li><b>R :</b> \\(a - a = 0 = 5\\times 0\\). · <b>S :</b> si \\(b - a = 5k\\), alors \\(a - b = 5(-k)\\). · <b>T :</b> si \\(b-a=5k\\) et \\(c-b=5k'\\), alors \\(c-a = (c-b)+(b-a) = 5(k+k')\\).</li>
            <li>Il y a <b>5 classes</b> (les 5 restes possibles dans la division par 5) ; système de représentants : \\(\\{0, 1, 2, 3, 4\\}\\).</li>
          </ul>
          <p><b>Type C — Relation « même image » \\(x\\mathcal R y \\iff f(x)=f(y)\\) (TD 3.9, 3.10) :</b> R, S, T découlent immédiatement des propriétés de l'égalité \\(=\\) ! Et la classe de \\(x\\) est \\(C(x) = f^{-1}(\\{f(x)\\})\\). (Astuce TD 3.10 : \\(\\sin^2 x + \\cos^2 y = 1 \\iff \\sin^2 x = 1 - \\cos^2 y = \\sin^2 y\\) → c'est \\(f(x)=f(y)\\) avec \\(f(x)=\\sin^2 x\\) !)</p>
          <p><b>Type D — Points alignés avec \\(O\\) sur \\(\\mathcal P\\setminus\\{O\\}\\) (TD 3.7) :</b> Classes = droites passant par \\(O\\) <i>privées de \\(O\\)</i>. Pourquoi a-t-on enlevé \\(O\\) ? Parce que si on garde \\(O\\), alors \\(N\\mathcal R O\\) et \\(O\\mathcal R M\\) pour <b>n'importe quels</b> points \\(N, M\\), même non alignés → la transitivité casse !</p>
        </div>

        <p class="fine"><b>Compléter un graphe en relation d'équivalence (TD 3.4 & 3.5) :</b> (1) Ajoute toutes les boucles \\((x, x)\\). (2) Dès que \\(x\\to y\\), ajoute \\(y\\to x\\). (3) Chaque groupe de sommets connectés entre eux forme une classe : relie tous les éléments d'un même groupe entre eux dans tous les sens !</p>

        <h3>6.3 Relation d'ordre (R + Antisymétrique + T) : total ou partiel</h3>
        <ul>
          <li><b>Ordre = Réflexive + Antisymétrique + Transitive</b> (noté \\(\\preceq\\)). Attention : l'inégalité stricte \\(<\\) n'est <b>pas</b> un ordre (elle n'est pas réflexive : on n'a pas \\(x < x\\) !).</li>
          <li><b>Ordre total :</b> pour <b>tous</b> \\(x, y\\in E\\), soit \\(x\\preceq y\\), soit \\(y\\preceq x\\) (tout le monde est comparable). Ex : \\(\\le\\) sur \\(\\mathbb R\\), ordre lexicographique sur \\(\\mathbb N^2\\).</li>
          <li><b>Ordre partiel :</b> il existe au moins deux éléments <b>incomparables</b>. Exemples clés :
            <ul>
              <li><b>Divisibilité « \\(n\\mid m\\) » sur \\(\\mathbb N^*\\)</b> : 2 ne divise pas 3 et 3 ne divise pas 2 → partiel !</li>
              <li><b>Inclusion « \\(A\\subseteq B\\) » sur \\(\\mathcal P(E)\\)</b> (si \\(|E|\\ge 2\\)) : \\(\\{a\\}\\) et \\(\\{b\\}\\) ne sont pas inclus l'un dans l'autre → partiel !</li>
            </ul>
          </li>
        </ul>

        <h3>6.4 Min, Max, Minorant, Majorant, Inf, Sup (EXO 5 DU CC1 2025 !)</h3>
        ${SVG_BORNES}
        <div class="rbox key">
          <h5>Comment ne plus JAMAIS les confondre</h5>
          <ul>
            <li><b>Majorant</b> de \\(A\\) : un élément \\(M\\in E\\) plus grand ou égal à tous les éléments de \\(A\\) (il y en a souvent une infinité ; pour \\([1, 5[\\), 5, 6, 100 sont des majorants).</li>
            <li><b>Borne supérieure \\(\\sup A\\)</b> : le <b>plus petit des majorants</b> (le plafond collé au plus près de \\(A\\)). Elle n'a <b>PAS besoin d'appartenir à \\(A\\)</b> !</li>
            <li><b>Maximum \\(\\max A\\)</b> (plus grand élément) : c'est \\(\\sup A\\) <b>SI ET SEULEMENT SI il appartient à \\(A\\)</b> !</li>
            <li>Même logique en bas : <b>minorant</b> → le plus grand des minorants = <b>borne inférieure \\(\\inf A\\)</b> → c'est un <b>minimum \\(\\min A\\)</b> ssi il appartient à \\(A\\).</li>
          </ul>
        </div>

        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Ensemble \\(A\\)</th><th>\\(\\min A\\)</th><th>\\(\\inf A\\)</th><th>\\(\\sup A\\)</th><th>\\(\\max A\\)</th><th>Pourquoi</th></tr>
          <tr><td>\\([1, 5[\\) <i>(CC1 2025)</i></td><td><b>1</b></td><td><b>1</b></td><td><b>5</b></td><td><i>n'existe pas</i></td><td>\\(1\\in A\\) mais \\(5\\notin A\\) !</td></tr>
          <tr><td>\\(]1, 5]\\)</td><td><i>n'existe pas</i></td><td><b>1</b></td><td><b>5</b></td><td><b>5</b></td><td>\\(1\\notin A\\) mais \\(5\\in A\\).</td></tr>
          <tr><td>\\([1, +\\infty[\\)</td><td><b>1</b></td><td><b>1</b></td><td><i>n'existe pas</i></td><td><i>n'existe pas</i></td><td>Non majoré.</td></tr>
          <tr><td>\\(\\{\\frac1n,\\ n\\in\\mathbb N^*\\}\\)</td><td><i>n'existe pas</i></td><td><b>0</b></td><td><b>1</b></td><td><b>1</b></td><td>\\(1 = \\frac11\\in A\\) ; \\(\\frac1n\\to 0\\) mais jamais 0.</td></tr>
          <tr><td>\\(\\{4, 6\\}\\) pour « divise »</td><td><i>n'existe pas</i></td><td><b>2</b> (PGCD)</td><td><b>12</b> (PPCM)</td><td><i>n'existe pas</i></td><td>Majorants = multiples communs (12, 24…) ; minorants = diviseurs communs (1, 2).</td></tr>
        </table></div>
      `
    },

    /* =====================================================================
       7. DÉNOMBREMENT
       ===================================================================== */
    {
      id: 'denombrement',
      num: '7',
      title: 'Dénombrement : l\'arbre de décision & toutes les astuces',
      sub: 'Savoir instantanément quelle formule choisir, comprendre pourquoi elle marche, et calculer vite sans calculatrice.',
      prof: 'A. Karfoul',
      skills: ['perm', 'arr', 'binom'],
      html: `
        <p class="rlead">En dénombrement, il n'y a pas 50 formules à deviner : il y a <b>1 principe de base</b> et <b>2 questions</b> à te poser systématiquement devant chaque énoncé.</p>

        <h3>7.1 Le réflexe de base : multiplier (ET) vs additionner (OU)</h3>
        <ul>
          <li><b>Principe multiplicatif (étapes à la suite = ET) :</b> tu fais un choix 1 (\\(n_1\\) façons), PUIS un choix 2 (\\(n_2\\) façons)… → tu <b>multiplies</b> : \\(n_1 \\times n_2 \\times \\dots\\)<br>
          <i>Exemple (CM Karfoul) :</i> Plaque de 2 lettres distinctes suivies de 3 chiffres dont le 1er \\(\\neq 0\\) : \\(26 \\times 25 \\times 9 \\times 10 \\times 10 = 585\\,000\\).</li>
          <li><b>Principe additif (cas incompatibles = OU) :</b> soit le cas 1, soit le cas 2 (sans chevauchement) → tu <b>additionnes</b>.<br>
          <i>Exemple :</i> Deux boules de même couleur = (deux noires) OU (deux rouges) = \\(\\binom n2 + \\binom m2\\).</li>
        </ul>

        <h3>7.2 L'arbre de décision en 2 questions (à dessiner au brouillon !)</h3>
        ${SVG_DENOM_TREE}

        <div class="rbox key">
          <h5>Comprendre POURQUOI chaque formule est vraie (pour ne plus jamais les oublier)</h5>
          <ol>
            <li><b>Ordre OUI + Répétition OUI → \\(n^k\\)</b> : pour chacune des \\(k\\) places, on a toujours les \\(n\\) choix → \\(n\\times n\\times\\dots\\times n = n^k\\).<br>
            <i>Ex. CC1 2025 (4.2) :</i> 4 billets numérotés, 19 clients, plusieurs billets par client → chaque billet choisit son client : \\(19^4\\).</li>
            <li><b>Ordre OUI + Répétition NON → Arrangements \\(A_n^k = \\dfrac{n!}{(n-k)!}\\)</b> : \\(n\\) choix pour le 1er, \\(n-1\\) pour le 2e, …, jusqu'à \\(k\\) facteurs ! Si \\(k = n\\), on range tout le monde : <b>permutations \\(n!\\)</b>.<br>
            <i>Ex. CC1 2025 (4.1) :</i> 4 billets numérotés, 19 clients, au plus 1 par client → \\(A_{19}^4 = 19\\times 18\\times 17\\times 16\\).</li>
            <li><b>Ordre NON + Répétition NON → Combinaisons \\(\\binom nk = C_n^k = \\dfrac{n!}{k!(n-k)!} = \\dfrac{A_n^k}{k!}\\)</b> : pourquoi diviser par \\(k!\\) ? Parce que dans \\(A_n^k\\), un même comité \\(\\{A, B, C\\}\\) a été compté \\(3! = 6\\) fois dans tous les ordres (ABC, ACB, BAC…). En divisant par \\(k!\\), on efface l'ordre !</li>
            <li><b>Ordre NON + Répétition OUI → « Étoiles et barres » \\(\\binom{n+k-1}{k}\\)</b> (ou \\(\\binom{m+p-1}{p-1}\\)) :<br>
            <i>Ex. TD 8 :</i> Combien de triplets d'entiers naturels \\((x_1, x_2, x_3)\\) vérifient \\(x_1 + x_2 + x_3 = 5\\) ?<br>
            Imagine <b>5 étoiles</b> ★ ★ ★ ★ ★ à séparer en 3 tas avec <b>2 barres</b> | | (ex. <code>★★|★|★★</code> = \\((2, 1, 2)\\) ; <code>|||★★★★★</code> = \\((0, 0, 5)\\)). On a \\(5 + 2 = 7\\) positions, on choisit où placer les 2 barres : \\(\\binom{7}{2} = 21\\) ! En général pour \\(p\\) variables de somme \\(m\\) : \\(\\binom{m+p-1}{p-1}\\).</li>
          </ol>
        </div>

        <h3>7.3 Les 6 situations classiques qui tombent tout le temps</h3>
        <div class="rtbl-wrap"><table class="t rtbl">
          <tr><th>Situation dans l'énoncé</th><th>Réflexe immédiat</th><th>Exemple détaillé</th></tr>
          <tr><td><b>Anagrammes</b> avec lettres répétées</td><td>\\(\\dfrac{n!}{n_1!\\,n_2!\\cdots}\\) (on divise par les permutations des lettres identiques)</td><td><b>ANANAS</b> (6 lettres : 3 A, 2 N) → \\(\\dfrac{6!}{3!\\,2!} = \\dfrac{720}{6\\times 2} = 60\\).</td></tr>
          <tr><td><b>Partitions ordonnées</b> (CM Karfoul)</td><td>Partager \\(n\\) objets distincts en groupes nommés de tailles \\(n_1, \\dots, n_r\\) → \\(\\dfrac{n!}{n_1!\\cdots n_r!}\\)</td><td>9 jouets pour 4 enfants (3 au plus jeune, 2 aux 3 autres) → \\(\\dfrac{9!}{3!\\,2!\\,2!\\,2!} = 7\\,560\\).</td></tr>
          <tr><td><b>« Au moins un … »</b></td><td><b>Passer par le complémentaire !</b> Total \\(-\\) Aucun</td><td>Codes de 3 chiffres avec au moins un 7 : \\(10^3 - 9^3 = 1000 - 729 = 271\\).</td></tr>
          <tr><td><b>« Exactement \\(j\\) de type A »</b></td><td>Choisir \\(j\\) dans A <b>et</b> les \\(k-j\\) autres dans B : \\(\\binom{|A|}{j}\\times\\binom{|B|}{k-j}\\)</td><td>Comité de 5 parmi 8 filles et 12 garçons avec exactement 2 filles : \\(\\binom 82\\binom{12}3\\).</td></tr>
          <tr><td><b>« A et B côte à côte »</b></td><td><b>Coller A et B en un seul bloc</b> (\\(n-1\\) objets), puis \\(\\times 2\\) (AB ou BA)</td><td>6 personnes en rang avec Alice et Bob collés : \\(2\\times 5! = 240\\). Séparés : \\(6! - 240 = 480\\).</td></tr>
          <tr><td><b>« Autour d'une table ronde »</b></td><td>Fixer 1 personne (sinon on compte \\(n\\) rotations identiques) → \\((n-1)!\\)</td><td>6 personnes autour d'une table ronde : \\(5! = 120\\).</td></tr>
        </table></div>

        <h3>7.4 Coefficients binomiaux & calcul SANS calculatrice</h3>
        <ul>
          <li><b>Factorielles utiles à connaître :</b> \\(0!=1,\\ 1!=1,\\ 2!=2,\\ 3!=6,\\ 4!=24,\\ 5!=120,\\ 6!=720\\).</li>
          <li><b>Simplifier AVANT de multiplier :</b> ne calcule jamais \\(10!\\) pour faire \\(\\binom{10}{3}\\) ! Écris directement :
          \\[\\binom{10}{3} = \\frac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = 10 \\times 3 \\times 4 = 120.\\]</li>
          <li><b>Symétrie :</b> \\(\\binom nk = \\binom n{n-k}\\) (choisir les 8 qu'on garde = choisir les 2 qu'on laisse → \\(\\binom{10}{8} = \\binom{10}{2} = \\frac{10\\times 9}{2} = 45\\)).</li>
          <li><b>Formule de Pascal :</b> \\(\\binom nk + \\binom n{k+1} = \\binom{n+1}{k+1}\\). Chaque nombre du triangle de Pascal est la somme des deux au-dessus (tu peux le refaire en 10 s au brouillon jusqu'à \\(n=6\\) : <code>1</code> / <code>1 1</code> / <code>1 2 1</code> / <code>1 3 3 1</code> / <code>1 4 6 4 1</code> / <code>1 5 10 10 5 1</code>).</li>
          <li><b>Somme d'une ligne :</b> \\(\\sum_{k=0}^n \\binom nk = 2^n\\) (c'est le nombre total de parties d'un ensemble à \\(n\\) éléments, ou \\((1+1)^n\\) par le binôme de Newton).</li>
        </ul>
      `
    },

    /* =====================================================================
       8. KIT DE SURVIE POUR LE CC
       ===================================================================== */
    {
      id: 'cc',
      num: '8',
      title: 'Kit de survie pour le CC1 (méthode & points faciles)',
      sub: 'Comment gérer ta copie demain : le barème, les phrases qui rapportent tous les points et les 10 pièges à checker.',
      prof: 'CC1',
      skills: [],
      html: `
        <p class="rlead">Le CC1 de Maths S1 dure <b>1 h 30, sans document ni calculatrice</b>, avec deux parties (A. Karfoul : logique, quantificateurs, raisonnements, dénombrement ; M. Bauer : ensembles, crible, applications, relations).</p>

        <h3>8.1 Comment réviser efficacement ce soir</h3>
        <ol class="rsteps">
          <li><b>Lis uniquement les sections ci-dessus qui te posent problème</b> (pas besoin de tout apprendre par cœur : comprends le principe + fais 1 ou 2 exos du Parcours sur chaque notion floue).</li>
          <li><b>Fais le vrai CC1 du 13 novembre 2025</b> dans l'onglet <b>Sujet blanc</b> (il dure 1 h et reprend presque exactement le format de demain !).</li>
          <li><b>Relis les 10 phrases-types ci-dessous</b> : au CC, la moitié des points vient de la justification, pas seulement du nombre final.</li>
        </ol>

        <h3>8.2 Les phrases-types qui rapportent 100 % des points de rédaction</h3>
        <div class="rbox key">
          <h5>Modèles à recopier mentalement sur ta copie</h5>
          <ul>
            <li><b>Logique sans table :</b> « Une implication n'est fausse que si sa prémisse est vraie et sa conclusion fausse. Donc… »</li>
            <li><b>Raisonnement par l'absurde (sur \\(A\\Rightarrow B\\)) :</b> « Supposons par l'absurde \\(A\\) et \\(\\overline{B}\\). […] Contradiction avec \\(A\\). Donc \\(A\\Rightarrow B\\). »</li>
            <li><b>Crible :</b> Toujours écrire la formule en entier <i>avant</i> les chiffres : « D'après la formule du crible, \\(\\mathrm{Card}(A\\cup B) = \\mathrm{Card}\\,A + \\mathrm{Card}\\,B - \\mathrm{Card}(A\\cap B)\\). »</li>
            <li><b>Injective :</b> « Soient \\(x, x'\\in E\\) tels que \\(f(x) = f(x')\\). Montrons que \\(x = x'\\). »</li>
            <li><b>Surjective :</b> « Soit \\(y\\in F\\). Cherchons \\(x\\in E\\) tel que \\(f(x) = y\\). »</li>
            <li><b>Bijection → cardinal :</b> « \\(f\\) est injective et surjective, donc bijective. Par conséquent, \\(E\\) et \\(F\\) ont le même cardinal. »</li>
            <li><b>Relation d'équivalence :</b> 3 puces propres : <b>Réflexivité</b> (\\(\\forall x,\\ x\\mathcal R x\\)), <b>Symétrie</b> (si \\(x\\mathcal R y\\) alors \\(y\\mathcal R x\\)), <b>Transitivité</b> (si \\(x\\mathcal R y\\) et \\(y\\mathcal R z\\) alors \\(x\\mathcal R z\\)).</li>
            <li><b>Dénombrement :</b> Toujours une phrase avant le calcul : « L'ordre compte / ne compte pas, et les répétitions sont autorisées / interdites : il s'agit donc d'arrangements / de combinaisons / de \\(k\\)-uplets… »</li>
          </ul>
        </div>

        <h3>8.3 Checklist anti-pièges avant de rendre ta copie</h3>
        <div class="rbox warn">
          <h5>Les 10 erreurs les plus fréquentes</h5>
          <ol>
            <li>Nier \\(A\\Rightarrow B\\) en mettant encore une flèche → <b>FAUX !</b> C'est \\(A\\wedge\\overline{B}\\).</li>
            <li>Nier \\(\\le\\) en écrivant \\(\\ge\\) → <b>FAUX !</b> C'est \\(>\\) (strict !).</li>
            <li>Changer « \\(\\in\\mathbb R\\) » en « \\(\\notin\\mathbb R\\) » quand on nie un quantificateur → <b>FAUX !</b> On ne touche jamais aux ensembles.</li>
            <li>Échanger \\(\\forall x,\\exists y\\) en \\(\\exists y,\\forall x\\) → <b>FAUX !</b></li>
            <li>Croire que \\(\\mathbb Z\\) ou \\(\\mathbb Q\\) est « plus grand » que \\(\\mathbb N\\) → <b>FAUX !</b> Ils sont tous dénombrables (seul \\(\\mathbb R\\) ne l'est pas).</li>
            <li>Confondre \\(m^n\\) et \\(n^m\\) pour les fonctions \\(E\\to F\\) → retiens <b>\\(\\text{Arrivée}^{\\text{Départ}}\\)</b>.</li>
            <li>Dire que \\([1, 5[\\) a pour maximum 5 → <b>FAUX !</b> \\(5\\notin [1, 5[\\), donc \\(\\sup = 5\\) mais <b>pas de maximum</b>.</li>
            <li>Dire que « perpendiculaire » est transitive ou que « \\(<\\) » est un ordre → <b>FAUX</b> pour les deux !</li>
            <li>Oublier que \\(f([-1, 2]) = [0, 4]\\) pour \\(x^2\\) (passer par le minimum 0 !).</li>
            <li>Oublier \\(\\times 2\\) dans les problèmes « côte à côte » (AB ou BA).</li>
          </ol>
        </div>

        <div class="row" style="margin-top:16px">
          <button type="button" class="btn btn-primary btn-lg" data-tab="path">Aller au Parcours →</button>
          <button type="button" class="btn btn-lg" data-tab="blanc">Faire le vrai CC1 de 2025</button>
        </div>
      `
    }
  ];

  // Associe chaque id de compétence SK à sa section Rescousse
  const bySkill = {};
  SECTIONS.forEach(s => (s.skills || []).forEach(k => { bySkill[k] = s.id; }));

  window.SITE_RESCOUSSE = { sections: SECTIONS, bySkill };
})();
