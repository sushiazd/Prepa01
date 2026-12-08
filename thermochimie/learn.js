/* =====================================================================
   Leçons « Comprendre » de thermochimie (CUPGE2, cours de M. Renaud). Une leçon par compétence du parcours
   (clé = id de SK dans index.html) : une prédiction « Devine d'abord », l'explication, une question sans enjeu.
   meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Premier et second principe =================== */
      hess: { title: 'La loi de Hess : produits moins réactifs', meth: '\\(\\Delta_rH° = \\sum \\nu_i\\,\\Delta_fH°(\\text{produits}) - \\sum \\nu_i\\,\\Delta_fH°(\\text{réactifs})\\), avec les coefficients stœchiométriques ; \\(\\Delta_fH° = 0\\) pour un corps simple dans son état de référence (O₂(g), C(graphite), métal solide).', steps: [
        S('On passe par les corps simples',
          'Que vaut l\'enthalpie standard de formation de O₂(g) ?', [Ch('réponse', [['0', '0'], ['n', 'une valeur négative'], ['p', 'une valeur positive']], '0')],
          `<p>L'enthalpie est une fonction d'état : pour aller des réactifs aux produits, on peut passer par un chemin fictif. On « défait » les réactifs en corps simples (\\(-\\Delta_fH°\\)) puis on « fabrique » les produits (\\(+\\Delta_fH°\\)) :</p>
           <p style="text-align:center">\\(\\Delta_rH° = \\sum_{\\text{produits}} \\nu_i\\,\\Delta_fH°_i - \\sum_{\\text{réactifs}} \\nu_i\\,\\Delta_fH°_i\\)</p>
           <p>Un corps simple dans son état de référence n'a rien à fabriquer : \\(\\Delta_fH° = 0\\). Les deux pièges : oublier de multiplier par les coefficients, et prendre l'eau gazeuse au lieu de l'eau liquide (les valeurs diffèrent).</p>`,
          'CH₄(g) + 2 O₂(g) → CO₂(g) + 2 H₂O(ℓ). \\(\\Delta_fH°\\) en kJ/mol : CH₄ −74,8 ; CO₂ −393,5 ; H₂O(ℓ) −285,8. Calculer \\(\\Delta_rH°\\).', [Nn('\\Delta_rH°', -890.3, 'kJ/mol')],
          '\\(-393{,}5 + 2(-285{,}8) - (-74{,}8) - 0 = -890{,}3\\) kJ/mol : la combustion est exothermique.')
      ] },
      entropie: { title: 'L\'entropie de réaction : compter les gaz', meth: '\\(\\Delta_rS° = \\sum \\nu_i S°(\\text{produits}) - \\sum \\nu_i S°(\\text{réactifs})\\) (entropies molaires absolues, jamais nulles) ; signe prévu par \\(\\Delta n_{gaz}\\) : plus de gaz, \\(\\Delta_rS° > 0\\).', steps: [
        S('Le désordre se lit sur les gaz',
          'CaCO₃(s) → CaO(s) + CO₂(g). Signe de \\(\\Delta_rS°\\) ?', [Ch('réponse', [['p', 'positif'], ['n', 'négatif'], ['0', 'nul']], 'p')],
          `<p>Un gaz a une entropie molaire bien plus grande qu'un solide ou un liquide (ses molécules ont beaucoup plus d'états accessibles). Le signe de \\(\\Delta_rS°\\) suit donc la variation de la quantité de gaz \\(\\Delta n_{gaz}\\) : une réaction qui libère un gaz a \\(\\Delta_rS° > 0\\).</p>
           <p>Pour la valeur, même formule que Hess mais avec les <b>entropies molaires absolues</b> \\(S°\\) : contrairement à \\(\\Delta_fH°\\), elles ne sont pas nulles pour les corps simples (troisième principe : seul le cristal parfait à 0 K a une entropie nulle). Unité : J·K⁻¹·mol⁻¹, attention au facteur 1000 avec les kJ.</p>`,
          'N₂(g) + 3 H₂(g) → 2 NH₃(g). Signe de \\(\\Delta_rS°\\) ?', [Ch('réponse', [['n', 'négatif'], ['p', 'positif']], 'n')],
          '4 moles de gaz donnent 2 moles de gaz : \\(\\Delta n_{gaz} = -2\\), le système s\'ordonne, \\(\\Delta_rS° < 0\\).')
      ] },
      kirch: { title: 'Kirchhoff : quand la température change', meth: '\\(\\frac{d\\Delta_rH°}{dT} = \\Delta_rC_p°\\), d\'où \\(\\Delta_rH°(T) = \\Delta_rH°(T_0) + \\Delta_rC_p°(T - T_0)\\) si \\(\\Delta_rC_p°\\) est constant ; de même \\(\\Delta_rS°(T) = \\Delta_rS°(T_0) + \\Delta_rC_p°\\ln(T/T_0)\\). Si la correction est faible : approximation d\'Ellingham.', steps: [
        S('Une pente égale à la capacité thermique',
          'Si \\(\\Delta_rC_p° = 0\\), comment varie \\(\\Delta_rH°\\) avec T ?', [Ch('réponse', [['c', 'il est constant'], ['l', 'il varie linéairement'], ['e', 'il double tous les 100 K']], 'c')],
          `<p>La loi de Kirchhoff dit que \\(\\Delta_rH°\\) varie avec T à la vitesse \\(\\Delta_rC_p° = \\sum \\nu_i C_{p,i}°\\) (produits moins réactifs). Avec \\(\\Delta_rC_p°\\) constant :</p>
           <p style="text-align:center">\\(\\Delta_rH°(T) = \\Delta_rH°(T_0) + \\Delta_rC_p°\\,(T - T_0)\\)</p>
           <p>Comme \\(\\Delta_rC_p°\\) se compte en J·K⁻¹·mol⁻¹ et \\(\\Delta_rH°\\) en kJ/mol, la correction est souvent petite : c'est ce qui justifie l'<b>approximation d'Ellingham</b> (\\(\\Delta_rH°\\) et \\(\\Delta_rS°\\) indépendants de T). Toujours convertir les J en kJ avant d'additionner.</p>`,
          '\\(\\Delta_rH°(298) = -100\\) kJ/mol, \\(\\Delta_rC_p° = 20\\) J·K⁻¹·mol⁻¹. \\(\\Delta_rH°(798\\ \\mathrm K)\\) ?', [Nn('\\Delta_rH°(798)', -90, 'kJ/mol')],
          '\\(-100 + 20 \\times 500 \\times 10^{-3} = -90\\) kJ/mol : une correction de 10 %, qu\'on ne peut plus négliger ici.')
      ] },
      gibbs: { title: 'L\'enthalpie libre : le juge de paix', meth: '\\(\\Delta_rG° = \\Delta_rH° - T\\Delta_rS°\\) (convertir \\(\\Delta_rS°\\) en kJ) ; la réaction est favorisée si \\(\\Delta_rG° < 0\\) ; température d\'inversion \\(T_i = \\Delta_rH°/\\Delta_rS°\\).', steps: [
        S('Énergie contre désordre',
          'Une réaction exothermique (\\(\\Delta_rH° < 0\\)) avec \\(\\Delta_rS° < 0\\) est favorisée :', [Ch('réponse', [['b', 'à basse température'], ['h', 'à haute température'], ['t', 'à toute température']], 'b')],
          `<p>\\(\\Delta_rG° = \\Delta_rH° - T\\Delta_rS°\\) arbitre entre deux tendances : libérer de l'énergie (\\(\\Delta_rH° < 0\\)) et augmenter le désordre (\\(\\Delta_rS° > 0\\)). Le terme entropique pèse d'autant plus que T est grand.</p>
           <ul><li>Si les deux termes ont des signes opposés dans \\(\\Delta_rG°\\), il existe une <b>température d'inversion</b> \\(T_i = \\Delta_rH°/\\Delta_rS°\\) où \\(\\Delta_rG°\\) change de signe.</li><li>Piège n° 1 : \\(\\Delta_rS°\\) est en J, \\(\\Delta_rH°\\) en kJ.</li></ul>`,
          '\\(\\Delta_rH° = -92\\) kJ/mol, \\(\\Delta_rS° = -198\\) J·K⁻¹·mol⁻¹. Température d\'inversion ?', [Nn('T_i', 464.6, 'K')],
          '\\(T_i = \\frac{-92\\,000}{-198} = 465\\) K. En dessous, \\(\\Delta_rG° < 0\\) : la synthèse est favorisée à basse température.')
      ] },
      mu: { title: 'Potentiel chimique et activité', meth: '\\(\\mu_i = \\mu_i° + RT\\ln a_i\\) ; activité : gaz \\(P_i/P°\\), soluté \\(c_i/c°\\), solide ou liquide pur et solvant \\(a = 1\\) ; \\(\\Delta_rG = \\Delta_rG° + RT\\ln Q\\).', steps: [
        S('Ce qui compte vraiment, c\'est l\'activité',
          'Quelle est l\'activité d\'un solide pur ?', [Ch('réponse', [['1', '1'], ['m', 'sa masse'], ['c', 'sa concentration']], '1')],
          `<p>Le potentiel chimique \\(\\mu_i\\) est l'enthalpie libre molaire partielle : ce qu'apporte une mole de i. Il s'écrit \\(\\mu_i = \\mu_i° + RT\\ln a_i\\), où l'activité \\(a_i\\) mesure l'« effet de concentration » :</p>
           <ul><li>gaz parfait : \\(a = P_i/P°\\) (pression partielle en bar) ;</li><li>soluté dilué : \\(a = c_i/c°\\) ;</li><li>solide pur, liquide pur, solvant : \\(a = 1\\).</li></ul>
           <p>On en déduit \\(\\Delta_rG = \\sum \\nu_i\\mu_i = \\Delta_rG° + RT\\ln Q\\), avec le quotient de réaction \\(Q = \\prod a_i^{\\nu_i}\\). La réaction avance tant que \\(\\Delta_rG < 0\\), c'est-à-dire \\(Q < K°\\).</p>`,
          'CaCO₃(s) ⇄ CaO(s) + CO₂(g), avec \\(P_{CO_2} = 0{,}5\\) bar. Quotient de réaction Q ?', [Nn('Q', 0.5, '')],
          'Les solides ont une activité 1 : \\(Q = P_{CO_2}/P° = 0{,}5\\).')
      ] },
      kval: { title: 'Constante d\'équilibre', meth: 'À l\'équilibre \\(\\Delta_rG = 0\\) : \\(K° = \\exp\\left(-\\frac{\\Delta_rG°}{RT}\\right)\\), avec \\(\\Delta_rG°\\) en J/mol ; van \'t Hoff : \\(\\frac{d\\ln K°}{dT} = \\frac{\\Delta_rH°}{RT^2}\\).', steps: [
        S('De ΔG° à K°',
          'Si \\(\\Delta_rG° < 0\\), la constante d\'équilibre est :', [Ch('réponse', [['g', 'supérieure à 1'], ['p', 'inférieure à 1'], ['n', 'négative']], 'g')],
          `<p>À l'équilibre, \\(\\Delta_rG = 0\\), donc \\(\\Delta_rG° + RT\\ln K° = 0\\) :</p>
           <p style="text-align:center">\\(K° = \\exp\\left(-\\dfrac{\\Delta_rG°}{RT}\\right)\\)</p>
           <p>Une réaction « favorable » (\\(\\Delta_rG° < 0\\)) a \\(K° > 1\\) ; \\(K°\\) est toujours positif. Piège : \\(\\Delta_rG°\\) doit être en <b>J/mol</b> puisque \\(R = 8{,}314\\) J·K⁻¹·mol⁻¹. La relation de van 't Hoff dit comment K varie avec T : il augmente avec T pour une réaction endothermique.</p>`,
          '\\(\\Delta_rG° = -10\\) kJ/mol à 298 K. Calculer \\(K°\\).', [Nn('K°', 56.6, '')],
          '\\(K° = \\exp\\left(\\frac{10\\,000}{8{,}314 \\times 298}\\right) = e^{4{,}04} \\approx 56{,}6\\).')
      ] },
      variance: { title: 'La variance : combien de choix libres ?', meth: '\\(v = (n - r) + 2 - \\varphi\\) (n constituants, r réactions indépendantes, φ phases ; retirer les relations particulières imposées) ; ou compter les paramètres intensifs et retirer les relations.', steps: [
        S('Compter les paramètres qu\'on peut fixer',
          'Pour l\'eau liquide en équilibre avec sa vapeur, combien de paramètres peut-on choisir librement ?', [Ch('réponse', [['1', '1 (T fixe alors P)'], ['2', '2 (T et P)'], ['0', 'aucun']], '1')],
          `<p>La variance est le nombre de paramètres intensifs (T, P, fractions molaires…) qu'on peut fixer librement sans faire disparaître une phase ni rompre l'équilibre. Règle de Gibbs :</p>
           <p style="text-align:center">\\(v = (n - r) + 2 - \\varphi\\)</p>
           <p>Chaque solide pur et chaque liquide pur non miscible forment <b>une phase à eux seuls</b> ; tous les gaz forment une seule phase. Si \\(v = 1\\), fixer T impose la pression d'équilibre : on ne peut pas choisir les deux.</p>`,
          'CaCO₃(s) ⇄ CaO(s) + CO₂(g). Variance ?', [Nn('v', 1, '')],
          'n = 3, r = 1, φ = 3 (deux solides, un gaz) : v = 3 − 1 + 2 − 3 = 1. À T fixée, la pression de CO₂ est imposée.')
      ] },
      lechat: { title: 'Déplacer un équilibre', meth: 'Hausse de T : déplacement dans le sens endothermique (van \'t Hoff) ; hausse de P : vers le côté qui a le moins de gaz ; on compare Q à K après la perturbation.', steps: [
        S('Le système modère la perturbation',
          'On chauffe un équilibre dont la réaction directe est exothermique. Il se déplace :', [Ch('réponse', [['i', 'dans le sens indirect (←)'], ['d', 'dans le sens direct (→)'], ['n', 'pas du tout']], 'i')],
          `<p>Lois de modération (Le Chatelier) : le système réagit en s'opposant à la perturbation.</p>
           <ul><li><b>Température</b> : chauffer favorise le sens qui absorbe de la chaleur (endothermique). C'est van 't Hoff : \\(K°\\) augmente avec T si \\(\\Delta_rH° > 0\\).</li><li><b>Pression</b> : comprimer favorise le côté qui a le moins de moles de gaz.</li><li>Ajouter un solide ne change rien (activité 1).</li></ul>
           <p>Pour justifier proprement : on écrit Q, on regarde comment il varie, on le compare à K°.</p>`,
          'N₂ + 3 H₂ ⇄ 2 NH₃ (tous gazeux). On augmente la pression totale à T constante. Déplacement ?', [Ch('réponse', [['d', 'sens direct (vers NH₃)'], ['i', 'sens indirect']], 'd')],
          'À droite, 2 moles de gaz contre 4 à gauche : comprimer favorise la formation de NH₃ (Q diminue quand P augmente).')
      ] },
      compo: { title: 'Composition à l\'équilibre', meth: 'tableau d\'avancement en mol, pressions partielles \\(P_i = \\frac{n_i}{n_{tot,gaz}}P\\), on écrit \\(K° = Q_{éq}\\) et on résout en ξ ; vérifier que ξ reste dans le bon intervalle.', steps: [
        S('Tableau d\'avancement + loi d\'action de masse',
          'Pour trouver l\'état d\'équilibre, on écrit :', [Ch('réponse', [['k', '\\(Q(\\xi_{éq}) = K°\\)'], ['g', '\\(\\Delta_rG° = 0\\)'], ['z', '\\(\\xi = 0\\)']], 'k')],
          `<p>Méthode en trois temps :</p>
           <ol><li>tableau d'avancement (quantités initiales, puis \\(n_i = n_{i,0} + \\nu_i\\xi\\)) ;</li><li>activités en fonction de ξ (pour les gaz : \\(P_i = \\frac{n_i}{n_{tot}}P\\), avec \\(n_{tot}\\) qui peut varier) ;</li><li>\\(Q(\\xi) = K°\\), on résout, et on garde la racine qui laisse toutes les quantités positives.</li></ol>
           <p>Si \\(\\Delta n_{gaz} = 0\\), la pression totale se simplifie.</p>`,
          'A(g) ⇄ B(g), \\(K° = 3\\), on part de 1 mol de A. Avancement à l\'équilibre ?', [Nn('\\xi_{éq}', 0.75, 'mol')],
          '\\(\\frac{\\xi}{1 - \\xi} = 3\\) donc \\(\\xi = 0{,}75\\) mol (ici la pression se simplifie).')
      ] },
      /* =================== Ellingham =================== */
      ellin: { title: 'Les droites d\'Ellingham', meth: 'réaction écrite pour 1 mol de O₂ : \\(\\Delta_rG°(T) = \\Delta_rH° - T\\Delta_rS°\\), droite de pente \\(-\\Delta_rS°\\) ; O₂ gazeux consommé : pente positive ; cassure de pente au changement d\'état.', steps: [
        S('Une droite par couple oxyde/métal',
          '2 Mg(s) + O₂(g) → 2 MgO(s). Pente de la droite \\(\\Delta_rG°(T)\\) ?', [Ch('réponse', [['p', 'positive'], ['n', 'négative'], ['0', 'nulle']], 'p')],
          `<p>Dans l'approximation d'Ellingham, \\(\\Delta_rG°(T) = \\Delta_rH° - T\\Delta_rS°\\) est une droite de pente \\(-\\Delta_rS°\\). Toutes les réactions sont écrites <b>pour une mole de O₂</b> pour pouvoir les comparer.</p>
           <p>Une oxydation consomme O₂ gazeux : \\(\\Delta_rS° < 0\\), la pente est positive. Exception célèbre : 2 C + O₂ → 2 CO crée du gaz, sa droite descend. Quand le métal ou l'oxyde change d'état (fusion, ébullition), la pente change.</p>`,
          '\\(\\Delta_rH° = -1200\\) kJ/mol, \\(\\Delta_rS° = -220\\) J·K⁻¹·mol⁻¹. \\(\\Delta_rG°\\) à 1000 K ?', [Nn('\\Delta_rG°', -980, 'kJ/mol')],
          '\\(-1200 - 1000 \\times (-0{,}220) = -980\\) kJ/mol.')
      ] },
      reduc: { title: 'Qui réduit qui ?', meth: 'à une température donnée, le réducteur du couple dont la droite est la plus basse réduit l\'oxyde du couple dont la droite est au-dessus ; température d\'intersection : \\(\\Delta_rH°_1 - T\\Delta_rS°_1 = \\Delta_rH°_2 - T\\Delta_rS°_2\\).', steps: [
        S('Le plus bas gagne',
          'À une température T, la droite du couple C/CO est en dessous de celle de Zn/ZnO. Alors :', [Ch('réponse', [['c', 'le carbone réduit ZnO'], ['z', 'le zinc réduit CO'], ['r', 'rien ne se passe']], 'c')],
          `<p>On soustrait les deux réactions (écrites pour 1 mol de O₂) : la réaction « réducteur du bas + oxyde du haut » a un \\(\\Delta_rG° = \\Delta_rG°_{bas} - \\Delta_rG°_{haut} < 0\\). Elle est donc favorisée.</p>
           <p>Autrement dit, les domaines de l'oxyde du haut et du réducteur du bas sont <b>disjoints</b> : ils ne peuvent pas coexister et réagissent. Au croisement des droites, les rôles s'inversent : c'est la température minimale d'une métallurgie (le carbone réduit beaucoup d'oxydes à haute température car sa droite descend).</p>`,
          '2 Zn + O₂ → 2 ZnO : \\(-696\\) kJ, \\(-201\\) J/K. 2 C + O₂ → 2 CO : \\(-221\\) kJ, \\(+179\\) J/K. Température de croisement ?', [Nn('T', 1250, 'K')],
          '\\(-696 + 0{,}201T = -221 - 0{,}179T\\) donc \\(0{,}380T = 475\\) et \\(T = 1250\\) K. Au-dessus, le carbone réduit ZnO.')
      ] },
      dismut: { title: 'La dismutation', meth: 'espèce B de degré intermédiaire entre A (réduit) et C (oxydé) : B se dismute en A + C quand la droite du couple B/C est en dessous de celle de A/B ; B n\'est stable que là où \\(\\Delta_rG°(B/C) > \\Delta_rG°(A/B)\\).', steps: [
        S('Un intermédiaire qui se dévore lui-même',
          'FeO est un oxyde de degré intermédiaire entre Fe et Fe₃O₄. « FeO se dismute » signifie :', [Ch('réponse', [['d', 'FeO → Fe + Fe₃O₄'], ['o', 'FeO s\'oxyde par O₂'], ['f', 'FeO fond']], 'd')],
          `<p>Une espèce de degré d'oxydation intermédiaire B peut réagir avec elle-même : une partie est réduite (A), l'autre oxydée (C). Avec les couples A/B et B/C écrits pour 1 mol de O₂, la dismutation est la différence (B/C) − (A/B) :</p>
           <p style="text-align:center">\\(\\Delta G°_{dism} = \\Delta_rG°(B/C) - \\Delta_rG°(A/B)\\)</p>
           <p>Elle a lieu quand la droite de B/C passe <b>sous</b> celle de A/B. Au croisement, B cesse d'être stable : pour le fer, FeO n'est stable qu'au-dessus d'environ 840 K. On trace alors le diagramme avec un seul couple A/C dans ce domaine.</p>`,
          'À une température T, \\(\\Delta_rG°(A/B) = -500\\) kJ/mol et \\(\\Delta_rG°(B/C) = -450\\) kJ/mol. B est-il stable ?', [Ch('réponse', [['o', 'oui'], ['n', 'non, il se dismute']], 'o')],
          '\\(\\Delta G°_{dism} = -450 - (-500) = +50\\) kJ/mol > 0 : la dismutation n\'est pas favorisée, B est stable (la droite B/C est au-dessus).')
      ] }
    };
    return L;
  };
})();
