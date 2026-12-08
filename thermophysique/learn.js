/* =====================================================================
   Leçons « Comprendre » de thermodynamique physique (CUPGE2, cours de M. Carles). Une leçon par compétence
   du parcours (clé = id de SK dans index.html) : « Devine d'abord », l'explication, une question sans enjeu.
   meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Systèmes et gaz parfaits =================== */
      gp: { title: 'Le gaz parfait, en unités SI', meth: '\\(PV = nRT\\) avec P en Pa, V en m³, T en K, \\(R = 8{,}314\\) J·K⁻¹·mol⁻¹ ; 1 bar = 10⁵ Pa, 1 L = 10⁻³ m³, T(K) = θ(°C) + 273,15.', steps: [
        S('Une seule équation, mais en SI',
          'Dans \\(PV = nRT\\), le volume s\'exprime en :', [Ch('réponse', [['m', 'm³'], ['l', 'litres'], ['c', 'cm³']], 'm')],
          `<p>L'équation d'état du gaz parfait relie les quatre grandeurs : \\(PV = nRT\\). Elle ne marche qu'en unités SI : pression en <b>pascals</b>, volume en <b>m³</b>, température en <b>kelvins</b>.</p>
           <ul><li>1 bar = 10⁵ Pa ; 1 L = 10⁻³ m³ ; 0 °C = 273,15 K.</li><li>Ordre de grandeur à retenir : une mole de gaz à 0 °C et 1 bar occupe environ 22,7 L.</li></ul>
           <p>Le modèle suppose des molécules ponctuelles sans interaction : valable aux faibles pressions.</p>`,
          '1 mol de gaz parfait à 300 K occupe 24,9 L. Sa pression, en Pa ?', [Nn('P', 100170, 'Pa')],
          '\\(P = \\frac{nRT}{V} = \\frac{8{,}314 \\times 300}{24{,}9\\times10^{-3}} \\approx 1{,}00\\times10^5\\) Pa, soit 1 bar.')
      ] },
      coef: { title: 'Coefficients thermoélastiques', meth: '\\(\\alpha = \\frac{1}{V}\\left(\\frac{\\partial V}{\\partial T}\\right)_P\\) (dilatation isobare), \\(\\chi_T = -\\frac{1}{V}\\left(\\frac{\\partial V}{\\partial P}\\right)_T\\) (compressibilité isotherme) ; pour un gaz parfait \\(\\alpha = 1/T\\), \\(\\chi_T = 1/P\\).', steps: [
        S('Comment le volume réagit',
          'Pourquoi un signe moins dans \\(\\chi_T\\) ?', [Ch('réponse', [['p', 'pour que \\(\\chi_T\\) soit positif : le volume diminue quand P augmente'], ['c', 'par convention sans raison'], ['n', '\\(\\chi_T\\) est toujours négatif']], 'p')],
          `<p>Ces coefficients mesurent la variation <b>relative</b> du volume :</p>
           <ul><li>\\(\\alpha = \\frac{1}{V}\\left(\\frac{\\partial V}{\\partial T}\\right)_P\\) : de combien le volume grossit par kelvin, à pression fixée ;</li><li>\\(\\chi_T = -\\frac{1}{V}\\left(\\frac{\\partial V}{\\partial P}\\right)_T\\) : de combien il diminue par pascal, à température fixée (le signe moins le rend positif).</li></ul>
           <p>Pour un gaz parfait, \\(V = nRT/P\\) : \\(\\left(\\frac{\\partial V}{\\partial T}\\right)_P = \\frac{nR}{P} = \\frac{V}{T}\\), donc \\(\\alpha = \\frac1T\\) ; de même \\(\\chi_T = \\frac1P\\). Un liquide ou un solide a des coefficients beaucoup plus petits.</p>`,
          'Coefficient de dilatation isobare d\'un gaz parfait à 300 K, en K⁻¹ ?', [Nn('\\alpha', 0.003333, '')],
          '\\(\\alpha = 1/T = 1/300 \\approx 3{,}33\\times10^{-3}\\ \\mathrm{K^{-1}}\\).')
      ] },
      trans: { title: 'Les transformations usuelles', meth: 'isotherme : PV = cte ; isobare : V/T = cte ; isochore : P/T = cte ; adiabatique réversible d\'un gaz parfait (Laplace) : \\(PV^\\gamma = \\) cte, \\(TV^{\\gamma - 1} = \\) cte.', steps: [
        S('Ce qui reste constant',
          'Une compression adiabatique réversible d\'un gaz parfait fait monter sa température ?', [Ch('réponse', [['o', 'oui'], ['n', 'non, T reste constante']], 'o')],
          `<p>Chaque transformation fixe une grandeur ; on en déduit les autres par \\(PV = nRT\\) :</p>
           <ul><li>isotherme (T fixe) : \\(PV = \\) cte ;</li><li>isobare (P fixe) : \\(V/T = \\) cte ;</li><li>isochore (V fixe) : \\(P/T = \\) cte ;</li><li>adiabatique <b>et</b> réversible, gaz parfait : lois de Laplace \\(PV^\\gamma = \\) cte, \\(TV^{\\gamma-1} = \\) cte, avec \\(\\gamma = C_p/C_v\\) (1,4 pour l'air).</li></ul>
           <p>Adiabatique ne veut pas dire isotherme : sans échange de chaleur, le travail reçu en compression chauffe le gaz.</p>`,
          'Compression adiabatique réversible qui divise le volume par 2, \\(\\gamma = 1{,}4\\). Rapport \\(P_2/P_1\\) ?', [Nn('P_2/P_1', 2.639, '')],
          '\\(P_2/P_1 = (V_1/V_2)^\\gamma = 2^{1{,}4} \\approx 2{,}64\\) : plus qu\'en isotherme (2).')
      ] },
      travail: { title: 'Le travail des forces de pression', meth: '\\(\\delta W = -P_{ext}\\,dV\\) ; réversible : \\(P_{ext} = P\\) ; isotherme réversible d\'un GP : \\(W = nRT\\ln\\frac{V_1}{V_2}\\) ; monobare : \\(W = -P_{ext}(V_2 - V_1)\\). W > 0 si le système reçoit (compression).', steps: [
        S('Comprimer, c\'est donner du travail',
          'Un gaz est comprimé. Le travail qu\'il reçoit est :', [Ch('réponse', [['p', 'positif'], ['n', 'négatif']], 'p')],
          `<p>Convention : W est le travail <b>reçu</b> par le système. \\(\\delta W = -P_{ext}\\,dV\\) : en compression \\(dV < 0\\), donc \\(W > 0\\).</p>
           <ul><li>Transformation brutale contre une pression extérieure constante (monobare) : \\(W = -P_{ext}(V_2 - V_1)\\).</li><li>Réversible : \\(P_{ext} = P\\) à chaque instant ; isotherme d'un gaz parfait : \\(W = -\\int nRT\\frac{dV}{V} = nRT\\ln\\frac{V_1}{V_2}\\).</li></ul>
           <p>Sur un diagramme (P, V), |W| est l'aire sous la courbe.</p>`,
          '1 mol de GP comprimée de façon isotherme réversible à 300 K, de \\(V_1\\) à \\(V_1/2\\). W, en J ?', [Nn('W', 1729, 'J')],
          '\\(W = nRT\\ln\\frac{V_1}{V_2} = 8{,}314 \\times 300 \\times \\ln 2 \\approx 1729\\) J, positif : le gaz reçoit du travail.')
      ] },
      premier: { title: 'Le premier principe', meth: '\\(\\Delta U = W + Q\\) (système fermé, au repos) ; gaz parfait : \\(\\Delta U = nC_{v,m}\\Delta T\\) quelle que soit la transformation ; à P constante : \\(Q = \\Delta H\\).', steps: [
        S('L\'énergie se conserve',
          'Un gaz parfait subit une détente isotherme. Sa variation d\'énergie interne vaut :', [Ch('réponse', [['0', '0'], ['w', 'W'], ['q', 'Q']], '0')],
          `<p>Le premier principe : l'énergie interne varie de ce que le système reçoit, en travail et en chaleur : \\(\\Delta U = W + Q\\).</p>
           <ul><li>Pour un gaz parfait, U ne dépend que de T (première loi de Joule) : \\(\\Delta U = nC_{v,m}\\Delta T\\). Isotherme : \\(\\Delta U = 0\\), donc \\(Q = -W\\).</li><li>Isochore : \\(W = 0\\), donc \\(Q = \\Delta U\\).</li><li>Isobare : \\(Q = \\Delta H = nC_{p,m}\\Delta T\\).</li></ul>
           <p>U est une fonction d'état ; W et Q dépendent du chemin.</p>`,
          'Un gaz reçoit 500 J de chaleur à volume constant. \\(\\Delta U\\), en J ?', [Nn('\\Delta U', 500, 'J')],
          'Volume constant : W = 0, donc \\(\\Delta U = Q = 500\\) J.')
      ] },
      calorim: { title: 'La calorimétrie', meth: 'enceinte calorifugée à pression constante : \\(\\sum \\Delta H_i = 0\\), soit \\(\\sum m_ic_i(T_f - T_i) = 0\\) ; le calorimètre compte comme une masse d\'eau équivalente.', steps: [
        S('La chaleur perdue par l\'un est gagnée par l\'autre',
          'On mélange autant d\'eau à 20 °C qu\'à 60 °C. Température finale ?', [Ch('réponse', [['40', '40 °C'], ['20', 'plus proche de 20 °C'], ['60', 'plus proche de 60 °C']], '40')],
          `<p>Dans une enceinte calorifugée à pression constante, \\(Q = \\Delta H = 0\\) pour l'ensemble. Chaque corps contribue \\(m_ic_i(T_f - T_i)\\) :</p>
           <p style="text-align:center">\\(\\sum m_ic_i\\,(T_f - T_i) = 0 \\Rightarrow T_f = \\dfrac{\\sum m_ic_iT_i}{\\sum m_ic_i}\\)</p>
           <p>C'est une moyenne pondérée par les capacités thermiques. Les écarts de température ont la même valeur en °C et en K, donc on peut calculer en °C. Si un changement d'état a lieu (glace qui fond), on ajoute \\(mL\\).</p>`,
          '200 g d\'eau à 80 °C et 300 g d\'eau à 20 °C. \\(T_f\\), en °C ?', [Nn('T_f', 44, '')],
          '\\(T_f = \\frac{200 \\times 80 + 300 \\times 20}{500} = 44\\) °C.')
      ] },
      /* =================== Second principe =================== */
      entropieGP: { title: 'L\'entropie d\'un gaz parfait', meth: '\\(\\Delta S = nC_{v,m}\\ln\\frac{T_2}{T_1} + nR\\ln\\frac{V_2}{V_1}\\) (ou \\(nC_{p,m}\\ln\\frac{T_2}{T_1} - nR\\ln\\frac{P_2}{P_1}\\)) ; S est une fonction d\'état : on calcule sur un chemin réversible quelconque.', steps: [
        S('Une fonction d\'état, donc n\'importe quel chemin',
          'Un gaz se détend dans le vide et double de volume (sans changer de T). Son entropie :', [Ch('réponse', [['a', 'augmente'], ['c', 'reste constante'], ['d', 'diminue']], 'a')],
          `<p>L'entropie est une fonction d'état : \\(\\Delta S\\) ne dépend que des états initial et final. On peut donc le calculer sur un chemin réversible imaginaire, même si la vraie transformation est irréversible. Pour un gaz parfait :</p>
           <p style="text-align:center">\\(\\Delta S = nC_{v,m}\\ln\\dfrac{T_2}{T_1} + nR\\ln\\dfrac{V_2}{V_1}\\)</p>
           <p>Plus de volume ou plus de température : plus d'entropie. Pour une phase condensée : \\(\\Delta S = mc\\ln\\frac{T_2}{T_1}\\).</p>`,
          '1 mol de gaz parfait double de volume à température constante. \\(\\Delta S\\), en J/K ?', [Nn('\\Delta S', 5.763, 'J/K')],
          '\\(\\Delta S = R\\ln 2 = 8{,}314 \\times 0{,}693 \\approx 5{,}76\\) J/K, que la détente soit réversible ou non.')
      ] },
      entrprod: { title: 'Entropie échangée, entropie produite', meth: '\\(\\Delta S = S_e + S_p\\), \\(S_e = \\sum \\frac{Q_i}{T_{ext,i}}\\) (température de la source), \\(S_p \\ge 0\\), nulle seulement si réversible.', steps: [
        S('Le bilan d\'entropie',
          'L\'entropie produite \\(S_p\\) peut-elle être négative ?', [Ch('réponse', [['n', 'non, jamais'], ['o', 'oui, si on refroidit']], 'n')],
          `<p>Le second principe s'écrit comme un bilan : \\(\\Delta S = S_e + S_p\\).</p>
           <ul><li>\\(S_e = Q/T_{ext}\\) : l'entropie échangée avec la source, à <b>sa</b> température (un thermostat garde la sienne).</li><li>\\(S_p \\ge 0\\) : l'entropie créée par les irréversibilités ; nulle seulement pour une transformation réversible.</li></ul>
           <p>Méthode : on calcule \\(\\Delta S\\) par la formule de fonction d'état, \\(S_e\\) par la chaleur échangée, et on en déduit \\(S_p = \\Delta S - S_e\\). Le signe de \\(S_p\\) est une vérification.</p>`,
          'Un bloc (mc = 1000 J/K) passe de 300 K à 350 K au contact d\'un thermostat à 350 K. \\(S_p\\), en J/K ?', [Nn('S_p', 11.29, 'J/K')],
          '\\(\\Delta S = 1000\\ln\\frac{350}{300} = 154{,}2\\) J/K ; \\(S_e = \\frac{1000 \\times 50}{350} = 142{,}9\\) J/K ; \\(S_p = 11{,}3\\) J/K > 0.')
      ] },
      melange: { title: 'Mélanges et contacts : où naît l\'entropie', meth: 'système isolé : \\(S_e = 0\\), donc \\(S_p = \\Delta S = \\sum m_ic_i\\ln\\frac{T_f}{T_i}\\) ; \\(T_f\\) vient d\'abord du bilan d\'énergie.', steps: [
        S('Égaliser les températures crée de l\'entropie',
          'Deux blocs identiques à 300 K et 400 K sont mis en contact dans une enceinte isolée. L\'entropie totale :', [Ch('réponse', [['a', 'augmente'], ['c', 'est constante'], ['d', 'diminue']], 'a')],
          `<p>Dans une enceinte calorifugée, rien n'est échangé avec l'extérieur : \\(S_e = 0\\). Toute la variation d'entropie est produite : \\(S_p = \\Delta S\\).</p>
           <ol><li>bilan d'énergie (calorimétrie) pour trouver \\(T_f\\) ;</li><li>\\(\\Delta S = \\sum m_ic_i\\ln\\frac{T_f}{T_i}\\), en kelvins obligatoirement (c'est un logarithme de rapport) ;</li><li>\\(S_p = \\Delta S > 0\\).</li></ol>
           <p>Le corps chaud perd de l'entropie, le froid en gagne davantage : le transfert de chaleur d'un corps chaud vers un corps froid est irréversible.</p>`,
          'Deux blocs identiques, mc = 1000 J/K chacun, à 300 K et 400 K. \\(S_p\\), en J/K ?', [Nn('S_p', 20.62, 'J/K')],
          '\\(T_f = 350\\) K, \\(S_p = 1000\\ln\\frac{350^2}{300 \\times 400} = 1000\\ln 1{,}0208 \\approx 20{,}6\\) J/K.')
      ] },
      machines: { title: 'Les machines thermiques', meth: 'moteur : \\(\\eta = \\frac{-W}{Q_c} \\le 1 - \\frac{T_f}{T_c}\\) ; réfrigérateur : \\(e = \\frac{Q_f}{W} \\le \\frac{T_f}{T_c - T_f}\\) ; pompe à chaleur : \\(e = \\frac{-Q_c}{W} \\le \\frac{T_c}{T_c - T_f}\\) ; égalité pour le cycle de Carnot (réversible).', steps: [
        S('Ce qu\'on gagne sur ce qu\'on paie',
          'Un moteur ditherme peut-il avoir un rendement de 100 % ?', [Ch('réponse', [['n', 'non (second principe)'], ['o', 'oui s\'il est réversible']], 'n')],
          `<p>Sur un cycle, \\(\\Delta U = 0\\) et \\(\\Delta S = 0\\). Premier principe : \\(W + Q_c + Q_f = 0\\) ; second : \\(\\frac{Q_c}{T_c} + \\frac{Q_f}{T_f} \\le 0\\) (Clausius). On en tire les limites de Carnot :</p>
           <ul><li>moteur : \\(\\eta = \\frac{-W}{Q_c} \\le 1 - \\frac{T_f}{T_c}\\) ;</li><li>réfrigérateur : \\(e = \\frac{Q_f}{W} \\le \\frac{T_f}{T_c - T_f}\\) ;</li><li>pompe à chaleur : \\(e = \\frac{-Q_c}{W} \\le \\frac{T_c}{T_c - T_f}\\).</li></ul>
           <p>Toujours en kelvins. Les efficacités peuvent dépasser 1 ; le rendement d'un moteur, jamais.</p>`,
          'Moteur de Carnot entre 600 K et 300 K. Rendement ?', [Nn('\\eta', 0.5, '')],
          '\\(\\eta = 1 - \\frac{300}{600} = 0{,}5\\) : au mieux, la moitié de la chaleur reçue devient du travail.')
      ] },
      /* =================== Changements d'état =================== */
      phase: { title: 'Changer d\'état', meth: 'à T et P constantes : \\(Q = \\Delta H = mL\\) ; \\(\\Delta S = \\frac{mL}{T_{chgt}}\\) (en K) ; on découpe en étapes : chauffer la phase 1, changer d\'état, chauffer la phase 2.', steps: [
        S('Un palier : la chaleur sert à changer d\'état',
          'Pendant que la glace fond sous 1 bar, sa température :', [Ch('réponse', [['c', 'reste à 0 °C'], ['m', 'monte'], ['d', 'descend']], 'c')],
          `<p>Un changement d'état d'un corps pur sous pression fixée se fait à température fixée (le palier). La chaleur reçue ne chauffe pas : elle casse les liaisons entre molécules. \\(Q = \\Delta H = mL\\), avec L l'enthalpie massique de changement d'état (\\(L_f = 334\\) kJ/kg pour la glace).</p>
           <p>Comme T est constante sur le palier, \\(\\Delta S = \\frac{mL}{T}\\), T en kelvins. Pour aller de la glace à −10 °C à l'eau à 20 °C, on additionne trois étapes : glace jusqu'à 0 °C, fusion, eau jusqu'à 20 °C.</p>`,
          'Énergie pour fondre 0,5 kg de glace à 0 °C (\\(L_f = 334\\) kJ/kg), en J ?', [Nn('Q', 167000, 'J')],
          '\\(Q = mL_f = 0{,}5 \\times 334\\,000 = 167\\,000\\) J.')
      ] },
      titre: { title: 'Le titre en vapeur', meth: '\\(x_v = \\frac{m_v}{m}\\) ; règle des moments sur le diagramme : \\(x_v = \\frac{v - v_\\ell}{v_v - v_\\ell}\\) (ou avec h, s) ; une grandeur massique du mélange : \\(y = x_vy_v + (1 - x_v)y_\\ell\\).', steps: [
        S('Quelle part est déjà vapeur ?',
          'Sur le palier, liquide et vapeur coexistent. Si l\'on fixe la température, la pression :', [Ch('réponse', [['f', 'est fixée (pression de vapeur saturante)'], ['l', 'reste libre']], 'f')],
          `<p>Dans la zone d'équilibre liquide-vapeur, P et T sont liées par la courbe de vaporisation (variance 1). Ce qui varie, c'est la proportion de vapeur : le titre \\(x_v = m_v/m\\).</p>
           <p>Toute grandeur massique du mélange est une moyenne pondérée : \\(v = x_vv_v + (1 - x_v)v_\\ell\\). D'où la <b>règle des moments</b>, à lire sur le diagramme :</p>
           <p style="text-align:center">\\(x_v = \\dfrac{v - v_\\ell}{v_v - v_\\ell}\\)</p>`,
          '\\(v_\\ell = 0{,}001\\), \\(v_v = 1{,}0\\) et \\(v = 0{,}25\\) m³/kg. Titre en vapeur ?', [Nn('x_v', 0.2492, '')],
          '\\(x_v = \\frac{0{,}25 - 0{,}001}{1 - 0{,}001} \\approx 0{,}249\\) : un quart de la masse est vapeur, mais elle occupe presque tout le volume.')
      ] }
    };
    return L;
  };
})();
