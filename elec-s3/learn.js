/* =====================================================================
   Leçons « Comprendre » d'électronique analogique S3 (ELECa : régime sinusoïdal, filtres, AOP). Une leçon
   par compétence du parcours (clé = id de SK dans index.html) : « Devine d'abord », l'explication, une
   question sans enjeu. meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Régime sinusoïdal =================== */
      cplx: { title: 'La notation complexe', meth: '\\(u(t) = U_m\\cos(\\omega t + \\varphi) \\leftrightarrow \\underline U = U_me^{j\\varphi}\\) ; module = amplitude, argument = phase ; dériver revient à multiplier par \\(j\\omega\\).', steps: [
        S('Un signal sinusoïdal = un nombre complexe',
          'En notation complexe, dériver par rapport au temps revient à :', [Ch('réponse', [['j', 'multiplier par \\(j\\omega\\)'], ['d', 'diviser par \\(j\\omega\\)'], ['c', 'prendre le conjugué']], 'j')],
          `<p>En régime sinusoïdal forcé, tous les signaux ont la même pulsation ω. Il ne reste que deux inconnues par signal : l'amplitude et la phase. On les range dans un complexe : \\(\\underline U = U_me^{j\\varphi}\\), et \\(u(t) = \\mathrm{Re}(\\underline Ue^{j\\omega t})\\).</p>
           <ul><li>\\(|\\underline U| = U_m\\) (amplitude), \\(\\arg\\underline U = \\varphi\\) (phase).</li><li>\\(\\frac{d}{dt}e^{j\\omega t} = j\\omega e^{j\\omega t}\\) : les équations différentielles deviennent des équations algébriques.</li><li>\\(\\arg(a + jb)\\) : attention au quadrant si \\(a < 0\\).</li></ul>`,
          'Amplitude du signal représenté par \\(\\underline U = 3 + 4j\\) ?', [Nn('U_m', 5, 'V')],
          '\\(|3 + 4j| = \\sqrt{9 + 16} = 5\\).')
      ] },
      imped: { title: 'Les impédances', meth: '\\(\\underline Z_R = R\\), \\(\\underline Z_L = jL\\omega\\), \\(\\underline Z_C = \\frac{1}{jC\\omega}\\) ; série : on additionne les Z ; parallèle : les admittances \\(1/\\underline Z\\). Basse fréquence : C ouvert, L fil ; haute fréquence : C fil, L ouvert.', steps: [
        S('La loi d\'Ohm généralisée',
          'À très haute fréquence, un condensateur se comporte comme :', [Ch('réponse', [['f', 'un fil (court-circuit)'], ['o', 'un interrupteur ouvert'], ['r', 'une résistance']], 'f')],
          `<p>En complexes, chaque dipôle linéaire vérifie \\(\\underline U = \\underline Z\\,\\underline I\\) :</p>
           <ul><li>résistance : \\(\\underline Z = R\\) ;</li><li>bobine : \\(\\underline Z = jL\\omega\\), nulle en continu (fil), infinie en haute fréquence ;</li><li>condensateur : \\(\\underline Z = \\frac{1}{jC\\omega}\\), infinie en continu (circuit ouvert), nulle en haute fréquence.</li></ul>
           <p>Ces comportements limites donnent en dix secondes la nature d'un filtre : on remplace chaque L et C par un fil ou un trou, à ω → 0 puis à ω → ∞.</p>`,
          '\\(|\\underline Z_C|\\) pour C = 1 µF à ω = 1000 rad/s, en Ω ?', [Nn('|\\underline Z_C|', 1000, 'Ω')],
          '\\(\\frac{1}{C\\omega} = \\frac{1}{10^{-6} \\times 10^3} = 1000\\ \\Omega\\).')
      ] },
      rps: { title: 'Le diviseur de tension en complexes', meth: 'diviseur de tension : \\(\\underline U_s = \\frac{\\underline Z_2}{\\underline Z_1 + \\underline Z_2}\\underline U_e\\) (même courant dans les deux, sortie à vide) ; \\(\\underline H = \\underline U_s/\\underline U_e\\).', steps: [
        S('Les lois de l\'électrocinétique, telles quelles',
          'Le diviseur de tension s\'applique quand :', [Ch('réponse', [['m', 'les deux impédances sont parcourues par le même courant (sortie à vide)'], ['t', 'toujours'], ['p', 'les impédances sont en parallèle']], 'm')],
          `<p>Toutes les lois (mailles, nœuds, diviseurs, Millman, Thévenin) restent vraies avec les impédances complexes. Le plus utile pour un filtre est le diviseur de tension :</p>
           <p style="text-align:center">\\(\\underline H = \\dfrac{\\underline U_s}{\\underline U_e} = \\dfrac{\\underline Z_2}{\\underline Z_1 + \\underline Z_2}\\)</p>
           <p>Exemple, le RC avec sortie sur C : \\(\\underline H = \\frac{1/(jC\\omega)}{R + 1/(jC\\omega)} = \\frac{1}{1 + jRC\\omega}\\). Pour simplifier, on multiplie haut et bas par \\(jC\\omega\\).</p>`,
          'Filtre RC (sortie sur C), à \\(\\omega = 1/(RC)\\). Valeur de \\(|\\underline H|\\) ?', [Nn('|\\underline H|', 0.7071, '')],
          '\\(\\underline H = \\frac{1}{1 + j}\\), \\(|\\underline H| = \\frac{1}{\\sqrt 2} \\approx 0{,}707\\) : c\'est la coupure à −3 dB.')
      ] },
      db: { title: 'Les décibels', meth: '\\(G_{dB} = 20\\log|\\underline H|\\) ; ×10 : +20 dB ; ×2 : +6 dB ; \\(1/\\sqrt2\\) : −3 dB ; les produits deviennent des sommes.', steps: [
        S('Une échelle qui additionne',
          'Un gain multiplié par 2 correspond à :', [Ch('réponse', [['6', '+6 dB'], ['2', '+2 dB'], ['20', '+20 dB']], '6')],
          `<p>\\(G_{dB} = 20\\log_{10}|\\underline H|\\). Le logarithme transforme les produits en sommes : deux filtres en cascade (sans interaction) ont des gains en dB qui s'ajoutent.</p>
           <ul><li>|H| = 1 : 0 dB ; |H| = 10 : +20 dB ; |H| = 0,1 : −20 dB ;</li><li>|H| = 2 : +6 dB ; \\(|H| = 1/\\sqrt2\\) : −3 dB (puissance divisée par 2).</li></ul>
           <p>Sur le diagramme de Bode, l'axe des fréquences est lui aussi logarithmique : une <b>décade</b> = fréquence ×10.</p>`,
          '|H| = 0,1. Gain en dB ?', [Nn('G_{dB}', -20, 'dB')],
          '\\(20\\log 0{,}1 = 20 \\times (-1) = -20\\) dB.')
      ] },
      ordre1: { title: 'Le filtre du premier ordre', meth: 'passe-bas : \\(\\underline H = \\frac{H_0}{1 + j\\omega/\\omega_c}\\) ; passe-haut : \\(\\frac{H_0\\,j\\omega/\\omega_c}{1 + j\\omega/\\omega_c}\\) ; à \\(\\omega_c\\) : −3 dB et ±45° ; RC : \\(\\omega_c = 1/(RC)\\), \\(f_c = \\omega_c/(2\\pi)\\).', steps: [
        S('Une seule pulsation caractéristique',
          'À la pulsation de coupure d\'un passe-bas du 1er ordre, la phase vaut :', [Ch('réponse', [['45', '−45°'], ['90', '−90°'], ['0', '0°']], '45')],
          `<p>Forme canonique du passe-bas : \\(\\underline H = \\dfrac{H_0}{1 + j\\omega/\\omega_c}\\).</p>
           <ul><li>\\(\\omega \\ll \\omega_c\\) : \\(\\underline H \\approx H_0\\) (le signal passe) ;</li><li>\\(\\omega = \\omega_c\\) : \\(|\\underline H| = H_0/\\sqrt2\\) (−3 dB), phase −45° ;</li><li>\\(\\omega \\gg \\omega_c\\) : \\(\\underline H \\approx H_0\\omega_c/(j\\omega)\\), le gain chute de 20 dB par décade, phase → −90°.</li></ul>
           <p>Piège : \\(\\omega_c\\) en rad/s, \\(f_c = \\omega_c/(2\\pi)\\) en Hz.</p>`,
          'Filtre RC, R = 1 kΩ, C = 1 µF. Fréquence de coupure, en Hz ?', [Nn('f_c', 159.2, 'Hz')],
          '\\(\\omega_c = \\frac{1}{RC} = 1000\\) rad/s, \\(f_c = \\frac{1000}{2\\pi} \\approx 159\\) Hz.')
      ] },
      asympt: { title: 'Tracer les asymptotes de Bode', meth: 'on garde le terme dominant du dénominateur dans chaque zone ; \\((j\\omega)^n\\) donne une pente de \\(20n\\) dB/décade ; les asymptotes se coupent à \\(\\omega_c\\).', steps: [
        S('Garder le terme qui domine',
          'Au-delà de sa coupure, un passe-bas du 2e ordre chute de :', [Ch('réponse', [['40', '40 dB par décade'], ['20', '20 dB par décade'], ['6', '6 dB par décade']], '40')],
          `<p>Pour tracer le diagramme asymptotique, on remplace \\(\\underline H\\) par son équivalent dans chaque zone :</p>
           <ul><li>\\(\\omega \\ll \\omega_c\\) : on garde les termes constants ;</li><li>\\(\\omega \\gg \\omega_c\\) : on garde la plus haute puissance de \\(j\\omega\\).</li></ul>
           <p>Un équivalent en \\((j\\omega)^n\\) est une droite de pente \\(20n\\) dB/décade, de phase \\(n \\times 90°\\). Premier ordre : ±20 dB/déc ; deuxième ordre : ±40 dB/déc.</p>`,
          'Passe-bas du 1er ordre, \\(H_0 = 1\\). Gain asymptotique à \\(\\omega = 100\\,\\omega_c\\), en dB ?', [Nn('G_{dB}', -40, 'dB')],
          'Deux décades au-delà de la coupure, à −20 dB/décade : −40 dB.')
      ] },
      /* =================== Deuxième ordre =================== */
      ordre2: { title: 'Le second ordre et sa forme canonique', meth: '\\(\\underline H = \\frac{H_0}{1 + 2jm\\frac{\\omega}{\\omega_0} + \\left(\\frac{j\\omega}{\\omega_0}\\right)^2}\\) ; on identifie \\(\\omega_0\\) avec le terme en \\(\\omega^2\\), puis m avec le terme en \\(j\\omega\\) ; RLC série : \\(\\omega_0 = 1/\\sqrt{LC}\\).', steps: [
        S('Identifier ω₀ et m',
          'Dans la forme canonique, quel coefficient fixe ω₀ ?', [Ch('réponse', [['2', 'celui de \\((j\\omega)^2\\)'], ['1', 'celui de \\(j\\omega\\)'], ['0', 'le terme constant']], '2')],
          `<p>Un circuit avec deux éléments réactifs (L et C, ou deux C) donne un dénominateur du second degré en \\(j\\omega\\). On le met sous la forme \\(1 + 2jm\\frac{\\omega}{\\omega_0} + \\frac{(j\\omega)^2}{\\omega_0^2}\\) :</p>
           <ul><li>le coefficient de \\((j\\omega)^2\\) donne \\(1/\\omega_0^2\\) ;</li><li>celui de \\(j\\omega\\) donne \\(2m/\\omega_0\\), d'où m (amortissement ; \\(Q = 1/(2m)\\)).</li></ul>
           <p>RLC série, sortie sur C : \\(\\underline H = \\frac{1}{1 + jRC\\omega + (j\\omega)^2LC}\\), donc \\(\\omega_0 = \\frac{1}{\\sqrt{LC}}\\) et \\(m = \\frac R2\\sqrt{\\frac CL}\\).</p>`,
          'RLC série, L = 0,1 H, C = 10 µF. \\(\\omega_0\\), en rad/s ?', [Nn('\\omega_0', 1000, '')],
          '\\(\\omega_0 = \\frac{1}{\\sqrt{0{,}1 \\times 10^{-5}}} = \\frac{1}{10^{-3}} = 1000\\) rad/s.')
      ] },
      reson: { title: 'La résonance', meth: 'passe-bas du 2e ordre : résonance si \\(m < 1/\\sqrt2\\), à \\(\\omega_r = \\omega_0\\sqrt{1 - 2m^2}\\) ; en \\(\\omega_0\\) : \\(|\\underline H| = H_0/(2m) = H_0Q\\), phase −90°.', steps: [
        S('Un pic si l\'amortissement est faible',
          'Un passe-bas du 2e ordre avec m = 0,5 présente-t-il une résonance ?', [Ch('réponse', [['o', 'oui'], ['n', 'non']], 'o')],
          `<p>En \\(\\omega = \\omega_0\\), le terme réel du dénominateur s'annule : \\(\\underline H = \\frac{H_0}{2jm}\\). Le gain vaut \\(H_0/(2m) = H_0Q\\) et la phase −90°, quel que soit m.</p>
           <p>Le gain passe par un maximum (résonance) seulement si \\(m < 1/\\sqrt2 \\approx 0{,}707\\), à \\(\\omega_r = \\omega_0\\sqrt{1 - 2m^2}\\), un peu avant \\(\\omega_0\\). Plus m est petit, plus le pic est haut et étroit.</p>`,
          'm = 0,1. Gain à \\(\\omega_0\\) (\\(H_0 = 1\\)) ?', [Nn('|\\underline H(\\omega_0)|', 5, '')],
          '\\(\\frac{1}{2m} = \\frac{1}{0{,}2} = 5\\), soit environ +14 dB.')
      ] },
      bande: { title: 'Le passe-bande', meth: '\\(\\underline H = \\frac{H_0}{1 + jQ\\left(\\frac{\\omega}{\\omega_0} - \\frac{\\omega_0}{\\omega}\\right)}\\) ; maximum \\(H_0\\) en \\(\\omega_0\\) ; bande passante à −3 dB : \\(\\Delta\\omega = \\omega_0/Q\\).', steps: [
        S('Laisser passer une seule zone',
          'Plus le facteur de qualité Q est grand, la bande passante est :', [Ch('réponse', [['e', 'plus étroite'], ['l', 'plus large']], 'e')],
          `<p>Un passe-bande coupe les basses et les hautes fréquences. Sa forme canonique : \\(\\underline H = \\dfrac{H_0}{1 + jQ\\left(\\frac{\\omega}{\\omega_0} - \\frac{\\omega_0}{\\omega}\\right)}\\).</p>
           <ul><li>En \\(\\omega_0\\), la parenthèse s'annule : gain maximal \\(H_0\\), phase nulle.</li><li>Les pulsations de coupure à −3 dB vérifient \\(Q\\left|\\frac{\\omega}{\\omega_0} - \\frac{\\omega_0}{\\omega}\\right| = 1\\) ; leur écart vaut \\(\\Delta\\omega = \\omega_0/Q\\).</li><li>Asymptotes : +20 dB/déc puis −20 dB/déc.</li></ul>`,
          '\\(\\omega_0 = 10^4\\) rad/s, Q = 5. Largeur de la bande passante, en rad/s ?', [Nn('\\Delta\\omega', 2000, '')],
          '\\(\\Delta\\omega = \\omega_0/Q = 10^4/5 = 2000\\) rad/s.')
      ] },
      /* =================== Filtres actifs =================== */
      aop: { title: 'L\'AOP idéal en régime linéaire', meth: 'AOP idéal : \\(i_+ = i_- = 0\\) ; régime linéaire (contre-réaction sur l\'entrée −) : \\(V_+ = V_-\\) ; on écrit Millman à l\'entrée −. Inverseur : \\(-R_2/R_1\\) ; non inverseur : \\(1 + R_2/R_1\\).', steps: [
        S('Deux règles suffisent',
          'Dans un AOP idéal, le courant qui entre dans les entrées + et − est :', [Ch('réponse', [['0', 'nul'], ['g', 'grand'], ['v', 'égal au courant de sortie']], '0')],
          `<p>L'AOP idéal a une impédance d'entrée infinie : \\(i_+ = i_- = 0\\). Avec une contre-réaction sur l'entrée −, il fonctionne en régime linéaire et impose \\(V_+ = V_-\\).</p>
           <p>Méthode : on exprime \\(V_+\\) (souvent un diviseur), on écrit Millman au nœud −, on pose l'égalité. Montages de base :</p>
           <ul><li>inverseur : \\(\\underline H = -\\frac{\\underline Z_2}{\\underline Z_1}\\) ;</li><li>non inverseur : \\(\\underline H = 1 + \\frac{\\underline Z_2}{\\underline Z_1}\\) ; suiveur : 1.</li></ul>
           <p>En remplaçant une résistance par un condensateur, on obtient un filtre actif.</p>`,
          'Montage inverseur, R₁ = 1 kΩ, R₂ = 10 kΩ. Gain ?', [Nn('H', -10, '')],
          '\\(-R_2/R_1 = -10\\) : amplifie par 10 en inversant le signe.')
      ] },
      sallen: { title: 'La cellule de Sallen-Key', meth: 'passe-bas à gain unité : \\(\\underline H = \\frac{1}{1 + 2jRC_2\\omega + (j\\omega)^2R^2C_1C_2}\\) ; \\(\\omega_0 = \\frac{1}{R\\sqrt{C_1C_2}}\\), \\(m = \\sqrt{C_2/C_1}\\) (\\(C_1\\) : condensateur de contre-réaction).', steps: [
        S('Un second ordre sans bobine',
          'Quel est l\'intérêt de la cellule de Sallen-Key ?', [Ch('réponse', [['b', 'un filtre du 2e ordre sans bobine, avec un AOP suiveur'], ['g', 'un gain très élevé'], ['o', 'un filtre du 1er ordre']], 'b')],
          `<p>Les bobines sont encombrantes et imparfaites. La cellule de Sallen-Key fabrique un second ordre avec deux résistances, deux condensateurs et un AOP monté en suiveur. Avec \\(R_1 = R_2 = R\\) :</p>
           <p style="text-align:center">\\(\\underline H = \\dfrac{1}{1 + 2jRC_2\\omega + (j\\omega)^2R^2C_1C_2}\\)</p>
           <p>Identification : \\(\\omega_0 = \\frac{1}{R\\sqrt{C_1C_2}}\\) et \\(m = \\sqrt{C_2/C_1}\\). Le rapport des condensateurs règle l'amortissement ; on met des cellules en cascade pour monter en ordre.</p>`,
          'Sallen-Key avec \\(C_1 = 4C_2\\). Coefficient d\'amortissement m ?', [Nn('m', 0.5, '')],
          '\\(m = \\sqrt{C_2/C_1} = \\sqrt{1/4} = 0{,}5\\).')
      ] },
      gabarit: { title: 'Gabarit et ordre de Butterworth', meth: 'gabarit passe-bas : \\(A \\le A_{max}\\) jusqu\'à \\(f_c\\), \\(A \\ge A_{min}\\) dès \\(f_a\\) ; Butterworth : \\(A(f) = 10\\log[1 + \\varepsilon^2(f/f_c)^{2n}]\\), \\(\\varepsilon^2 = 10^{A_{max}/10} - 1\\) ; ordre = plus petit entier n qui respecte \\(A(f_a) \\ge A_{min}\\).', steps: [
        S('Le cahier des charges d\'un filtre',
          'Pour un filtre plus sélectif (transition plus courte entre \\(f_c\\) et \\(f_a\\)), l\'ordre doit être :', [Ch('réponse', [['p', 'plus grand'], ['m', 'plus petit']], 'p')],
          `<p>Un gabarit fixe des zones interdites : dans la bande passante, l'affaiblissement ne doit pas dépasser \\(A_{max}\\) ; dans la bande atténuée, il doit dépasser \\(A_{min}\\). Entre les deux, la zone de transition.</p>
           <p>Un Butterworth d'ordre n chute de \\(20n\\) dB/décade loin de la coupure. On écrit \\(10\\log[1 + \\varepsilon^2(f_a/f_c)^{2n}] \\ge A_{min}\\), on isole n et on <b>arrondit à l'entier supérieur</b>. Ordre de grandeur : à −3 dB en \\(f_c\\) (\\(\\varepsilon = 1\\)), il faut environ \\(A_{min}/20\\) décades par ordre.</p>`,
          'Butterworth coupant à −3 dB en \\(f_c\\) (\\(\\varepsilon = 1\\)) ; on veut au moins 40 dB à \\(10f_c\\). Ordre minimal ?', [Nn('n', 2, '')],
          '\\(A(10f_c) = 10\\log(1 + 10^{2n})\\) : n = 1 donne 20 dB, n = 2 donne 40 dB. Ordre 2.')
      ] }
    };
    return L;
  };
})();
