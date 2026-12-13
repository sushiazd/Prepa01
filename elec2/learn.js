/* =====================================================================
   Leçons « Comprendre » de l'électronique, CC2 (démonstrations, Thévenin, condensateur et bobine, circuits
   du premier ordre). Une leçon par compétence du parcours (clé = id de SK dans index.html) : l'image physique,
   une prédiction « Devine d'abord », l'explication, une question sans enjeu. meth sert d'indice dans les exercices.
   H = { Ch, Nn, Ex, K, esc } : constructeurs de questions de la page (Nn : étiquette en TeX sans délimiteurs).
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const L = {
      demos: { title: 'Les trois démonstrations, une seule idée', meth: 'schéma fléché, puis la bonne loi de Kirchhoff (nœuds pour le pont diviseur de courant et Millman, mailles pour le pont diviseur de tension), la loi d\'Ohm sur chaque résistance, on isole et on remplace.', steps: [
        { h: 'Toujours le même squelette',
          guess: { q: 'Pour démontrer le pont diviseur de courant (des résistances en parallèle), quelle loi relie le courant total aux courants des branches ?', items: [Ch('réponse', [['n', 'la loi des nœuds'], ['m', 'la loi des mailles']], 'n')] },
          body: `<p>Les trois démonstrations du CC2 ont la même structure en trois lignes :</p>
            <ol><li>une loi de Kirchhoff qui relie le « total » aux morceaux : <b>nœuds</b> (les courants s'ajoutent) ou <b>mailles</b> (les tensions s'ajoutent) ;</li>
            <li>la loi d'Ohm sur chaque résistance, pour tout écrire avec une seule inconnue commune (\\(U\\) en parallèle, \\(I\\) en série) ;</li>
            <li>on isole cette inconnue commune, et on remplace dans la loi d'Ohm de la résistance qui nous intéresse.</li></ol>
            <p>En parallèle, ce qui est commun, c'est la tension : \\(I_k = U/R_k\\), et \\(I = \\sum I_k = U\\sum 1/R_j\\). En série, c'est le courant : \\(U_k = R_k I\\) et \\(U = I\\sum R_j\\).</p>`,
          ask: { q: 'Dans le pont diviseur de tension, l\'inconnue commune à toutes les résistances est :', items: [Ch('réponse', [['i', 'le courant \\(I\\)'], ['u', 'la tension \\(U\\)']], 'i')],
            why: 'En série, le même courant traverse toutes les résistances : on l\'isole, \\(I = U/\\sum R_j\\), puis \\(U_k = R_k I\\).' } },
        { h: 'Millman : la loi des nœuds au point A',
          body: `<p>Trois branches arrivent en A, avec les courants fléchés <b>vers A</b>. Rien ne s'accumule en A : \\(I_1 + I_2 + I_3 = 0\\). Ohm sur chaque branche : \\(I_k = \\dfrac{V_k - V_A}{R_k}\\) (le courant descend de \\(V_k\\) vers \\(V_A\\)). Donc</p>\\[\\sum_k \\frac{V_k}{R_k} - V_A\\sum_k\\frac{1}{R_k} = 0 \\quad\\Longrightarrow\\quad V_A = \\frac{\\sum V_k/R_k}{\\sum 1/R_k}\\]
            <p>Le schéma avec les sens des courants est exigé : sans lui, la démonstration perd une bonne partie des points.</p>`,
          ask: { q: 'Avec tous les courants fléchés vers A, la loi des nœuds s\'écrit :', items: [Ch('réponse', [['a', '\\(I_1 + I_2 + I_3 = 0\\)'], ['b', '\\(I_1 + I_2 = I_3\\)'], ['c', '\\(I_1 = I_2 = I_3\\)']], 'a')],
            why: 'Trois flèches qui entrent et aucune qui sort : la somme des courants entrants est nulle (certains seront négatifs).' } }
      ] },

      rth: { title: 'Résistance de Thévenin : éteindre les sources', meth: 'enlève \\(R_L\\), remplace chaque source de tension par un fil, puis calcule la résistance vue des deux bornes (série, parallèle).', steps: [
        { h: 'Éteindre une source de tension, c\'est mettre un fil',
          guess: { q: 'Une source de tension éteinte (\\(E = 0\\)) se comporte comme :', items: [Ch('réponse', [['f', 'un fil'], ['o', 'un circuit ouvert (coupure)'], ['r', 'une résistance']], 'f')] },
          body: `<p>Une source de tension impose \\(U = E\\) entre ses bornes, quel que soit le courant. Éteinte, elle impose \\(U = 0\\) quel que soit le courant : c'est exactement ce que fait un <b>fil</b>. (Une source de courant éteinte impose \\(I = 0\\) : c'est une <b>coupure</b>.)</p>
            <p>\\(R_{TH}\\) mesure « la résistance que voit la charge » : on enlève \\(R_L\\), on éteint les sources, et on calcule la résistance entre les deux bornes.</p>`,
          ask: { q: 'Générateur \\(E\\) en série avec \\(R\\), puis une autre \\(R\\) vers la masse ; les bornes de sortie sont aux bornes de cette seconde \\(R\\). \\(R_{TH}\\) = ?', items: [Ch('\\(R_{TH}\\)', [['a', '\\(2R\\)'], ['b', '\\(R/2\\)'], ['c', '\\(R\\)']], 'b')],
            why: 'Source éteinte = fil : la première \\(R\\) relie aussi la borne du haut à la masse. Les deux \\(R\\) sont en parallèle entre les bornes : \\(R/2\\).' } },
        { h: 'Le circuit des annales',
          body: `<p>Trois années de suite : \\(E_1\\) avec \\(3R\\), un nœud A, deux autres branches \\(3R\\) (dont une avec \\(E_2\\)), puis une résistance \\(R\\) entre A et la borne de \\(R_L\\).</p>
            <p>Sources éteintes : les trois branches \\(3R\\) relient A à la masse, donc \\(3R\\parallel3R\\parallel3R = R\\). Puis la \\(R\\) vers la borne est en série : \\(R_{TH} = R + R = 2R\\).</p>`,
          ask: { q: 'Même circuit, mais les trois branches valent \\(2R\\) au lieu de \\(3R\\). \\(R_{TH}/R\\) = ?', items: [Nn('R_{TH}/R', 5 / 3)],
            why: '\\(2R\\parallel2R\\parallel2R = \\dfrac{2R}{3}\\), plus \\(R\\) en série : \\(\\dfrac{5R}{3}\\), soit 1,67.' } }
      ] },

      eth: { title: 'Tension de Thévenin : la tension à vide', meth: 'enlève \\(R_L\\) : aucun courant dans la résistance qui mène à la borne, donc pas de chute de tension, et \\(E_{TH} = V_A\\), calculé par Millman au nœud A.', steps: [
        { h: 'À vide, la dernière résistance ne sert à rien',
          guess: { q: 'On enlève \\(R_L\\). Quel courant traverse la résistance \\(R\\) entre le nœud A et la borne de sortie ?', items: [Ch('réponse', [['0', 'aucun'], ['a', 'le même que dans la branche de \\(E_1\\)'], ['b', 'on ne peut pas savoir']], '0')] },
          body: `<p>Sans \\(R_L\\), la borne de sortie ne mène nulle part : aucun courant ne peut traverser \\(R\\). Donc \\(U_R = R\\times 0 = 0\\) : la borne est au même potentiel que A. La tension à vide est simplement</p>\\[E_{TH} = V_A\\]
            <p>Et \\(V_A\\) se calcule par <b>Millman</b> avec les trois branches : \\(V_A = \\dfrac{E_1/3R + E_2/3R + 0/3R}{1/3R + 1/3R + 1/3R} = \\dfrac{E_1 + E_2}{3}\\).</p>`,
          ask: { q: 'Avec \\(E_1 = 6\\) V et \\(E_2 = 9\\) V dans ce circuit, \\(E_{TH}\\) = ?', items: [Nn('E_{TH}', 5, 'V')], why: '\\(E_{TH} = \\dfrac{6 + 9}{3} = 5\\) V.' } },
        { h: 'Le signe d\'une source retournée',
          body: `<p>Si \\(E_2\\) a son \\(+\\) tourné vers la masse, le haut de sa branche est à \\(-E_2\\) : son terme devient \\(-E_2/3R\\), et \\(E_{TH} = \\dfrac{E_1 - E_2}{3}\\). La branche sans source compte \\(0\\) en haut, mais bien \\(1/3R\\) en bas.</p>`,
          ask: { q: '\\(E_1 = 12\\) V, \\(E_2 = 3\\) V retournée. \\(E_{TH}\\) = ?', items: [Nn('E_{TH}', 3, 'V')], why: '\\(\\dfrac{12 - 3}{3} = 3\\) V.' } }
      ] },

      thev: { title: 'Thévenin complet : brancher la charge', meth: 'une fois \\(E_{TH}\\) et \\(R_{TH}\\) trouvés, le circuit devient une maille \\(E_{TH}\\), \\(R_{TH}\\), \\(R_L\\) : pont diviseur \\(U_L = \\dfrac{R_L}{R_{TH} + R_L}E_{TH}\\), puis l\'A.N. en simplifiant les fractions.', steps: [
        { h: 'Pourquoi Thévenin est si pratique',
          guess: { q: 'Une vraie pile de 9 V branchée sur une très petite résistance donne à ses bornes…', items: [Ch('réponse', [['9', 'toujours 9 V'], ['m', 'moins de 9 V'], ['p', 'plus de 9 V']], 'm')] },
          body: `<p>Une vraie pile a une résistance interne : quand elle débite beaucoup, une partie de la tension « se perd » dedans. Thévenin dit que <b>tout</b> circuit vu de deux bornes est une pile de ce genre : \\(E_{TH}\\) en série avec \\(R_{TH}\\).</p>
            <p>Avec la charge, il reste une seule maille, donc un pont diviseur :</p>\\[U_L = \\frac{R_L}{R_{TH} + R_L}\\,E_{TH}\\]
            <p>Avantage : si on change \\(R_L\\), on ne refait pas tout le circuit.</p>`,
          ask: { q: 'Circuit des annales : \\(R_{TH} = 2R\\), \\(E_{TH} = \\dfrac{E_1 + E_2}{3}\\). Avec \\(R_L = R\\), \\(E_1 = 6\\) V et \\(E_2 = 12\\) V, \\(U_L\\) = ?', items: [Nn('U_L', 2, 'V')],
            why: '\\(E_{TH} = 18/3 = 6\\) V et \\(U_L = \\dfrac{R}{2R + R}\\times 6 = 2\\) V.' } }
      ] },

      loi: { title: 'Condensateur et bobine : ce qui ne peut pas sauter', meth: 'condensateur \\(i = C\\,\\dfrac{du}{dt}\\) (sa tension ne peut pas sauter), bobine \\(u = L\\,\\dfrac{di}{dt}\\) (son courant ne peut pas sauter) ; \\(\\tau = RC\\) ou \\(\\tau = L/R\\), en secondes si R en Ω, C en F, L en H.', steps: [
        { h: 'Le condensateur : un réservoir de charges',
          guess: { q: 'Un condensateur est sous une tension constante depuis longtemps. Le courant qui le traverse vaut :', items: [Ch('réponse', [['0', '0'], ['max', 'le plus grand possible'], ['u', '\\(u/C\\)']], '0')] },
          body: `<p>Un condensateur stocke des charges : \\(q = C\\,u\\). Le courant, c'est le débit de charges qui arrivent : \\(i = \\dfrac{dq}{dt} = C\\,\\dfrac{du}{dt}\\).</p>
            <ul><li>Tension constante : \\(du/dt = 0\\), donc \\(i = 0\\). En continu, un condensateur est un <b>circuit ouvert</b>.</li>
            <li>Sa tension ne peut pas sauter d'un coup : il faudrait un courant infini. C'est pour ça qu'on écrit \\(u(0^+) = u(0^-)\\).</li></ul>`,
          ask: { q: 'Pour la bobine, \\(u = L\\,\\dfrac{di}{dt}\\). En continu (courant constant), une bobine se comporte comme :', items: [Ch('réponse', [['f', 'un fil'], ['o', 'un circuit ouvert']], 'f')],
            why: 'Courant constant : \\(di/dt = 0\\), donc \\(u = 0\\) quel que soit le courant : c\'est un fil. Et c\'est le <b>courant</b> d\'une bobine qui ne peut pas sauter.' } },
        { h: 'La constante de temps τ',
          body: `<p>Le produit \\(RC\\) est un temps : c'est l'échelle de temps de la charge. Même chose pour \\(L/R\\). En unités de base (Ω, F, H), \\(\\tau\\) est en secondes : \\(1\\ \\text{k}\\Omega \\times 1\\ \\mu\\text{F} = 10^{3}\\times10^{-6} = 10^{-3}\\) s = 1 ms.</p>`,
          ask: { q: '\\(R = 2\\) kΩ et \\(C = 5\\) µF. \\(\\tau\\) en ms ?', items: [Nn('\\tau\\ (\\mathrm{ms})', 10)], why: '\\(\\tau = RC = 2\\times10^{3}\\times5\\times10^{-6} = 10^{-2}\\) s = 10 ms.' } }
      ] },

      bfhf: { title: 'Basse et haute fréquence : la nature du filtre', meth: 'redessine le circuit en très basse fréquence (C → coupure, L → fil) puis en très haute fréquence (C → fil, L → coupure) ; si \\(u = e\\) en BF et \\(u = 0\\) en HF, c\'est un passe-bas ; l\'inverse, un passe-haut.', steps: [
        { h: 'Le condensateur n\'a pas le temps',
          guess: { q: 'À très haute fréquence, un condensateur se comporte comme :', items: [Ch('réponse', [['f', 'un fil'], ['o', 'un circuit ouvert']], 'f')] },
          body: `<p>À très haute fréquence, le signal change de sens si vite que le condensateur n'a pas le temps de se charger : sa tension reste presque nulle, comme un <b>fil</b>. À très basse fréquence (presque du continu), il a tout le temps de se charger, plus aucun courant ne passe : <b>circuit ouvert</b>.</p>
            <p>La bobine fait l'inverse : en BF c'est un fil, en HF elle s'oppose aux variations rapides du courant et bloque tout : circuit ouvert.</p>`,
          ask: { q: 'Circuit R puis C, sortie \\(u\\) aux bornes de C. En haute fréquence, \\(u\\) vaut :', items: [Ch('réponse', [['0', '0'], ['e', '\\(e\\)']], '0')], why: 'En HF, C est un fil : la tension à ses bornes est nulle.' } },
        { h: 'En déduire le filtre',
          body: `<p>Pour R puis C (sortie sur C) : en BF, C est ouvert, aucun courant dans R, donc \\(u = e\\) ; en HF, \\(u = 0\\). Les basses fréquences passent, les hautes sont coupées : <b>passe-bas</b>.</p>
            <p>Si la sortie est prise aux bornes de R, c'est l'inverse : en BF pas de courant donc \\(u_R = 0\\), en HF C est un fil donc \\(u_R = e\\) : <b>passe-haut</b>.</p>`,
          ask: { q: 'Circuit R puis L, sortie aux bornes de L. C\'est un :', items: [Ch('réponse', [['b', 'passe-bas'], ['h', 'passe-haut']], 'h')],
            why: 'En BF, L est un fil : \\(u_L = 0\\). En HF, L est ouverte : \\(u_L = e\\). Les hautes fréquences passent : passe-haut.' } }
      ] },

      edo: { title: 'Mettre en équation : u + τu\' = e', meth: 'loi des mailles, relation de l\'élément (\\(i = C\\,u\'\\) ou \\(u = L\\,i\'\\)), on élimine l\'autre inconnue, puis on met sous la forme \\(u + \\tau u\' = \\dots\\) en divisant pour que \\(u\\) ait le coefficient 1.', steps: [
        { h: 'Le circuit RC, ligne par ligne',
          guess: { q: 'Circuit R puis C sous \\(e(t)\\), sortie \\(u\\) sur C. Par quoi remplacer le courant \\(i\\) dans \\(e = R\\,i + u\\) ?', items: [Ch('réponse', [['a', '\\(C\\,\\dfrac{du}{dt}\\)'], ['b', '\\(\\dfrac{u}{R}\\)'], ['c', '\\(\\dfrac{e}{R}\\)']], 'a')] },
          body: `<p>Loi des mailles : \\(e = R\\,i + u\\). Le même courant traverse C : \\(i = C\\,\\dfrac{du}{dt}\\). On remplace :</p>\\[e = RC\\,\\frac{du}{dt} + u \\qquad\\text{soit}\\qquad u + \\tau\\,u' = e,\\ \\ \\tau = RC\\]
            <p>Attention, \\(i = u/R\\) serait faux : \\(u\\) est la tension aux bornes de C, pas de R.</p>`,
          ask: { q: 'Circuit L puis R, sortie \\(u\\) aux bornes de R. L\'équation est :', items: [Ch('réponse', [['a', '\\(u + \\dfrac{L}{R}u\' = e\\)'], ['b', '\\(u + RL\\,u\' = e\\)'], ['c', '\\(u + \\dfrac{R}{L}u\' = e\\)']], 'a')],
            why: '\\(e = L\\,i\' + R\\,i\\) et \\(i = u/R\\) (Ohm sur R) : \\(e = \\dfrac{L}{R}u\' + u\\), avec \\(\\tau = L/R\\).' } }
      ] },

      reponse: { title: 'Réponse à un échelon : 63 % à τ', meth: '\\(u(t) = U_1 + U_2\\,e^{-t/\\tau}\\) : \\(U_1\\) = valeur finale (régime permanent), \\(U_2\\) par la condition initiale ; charge \\(u = E(1 - e^{-t/\\tau})\\) : 63 % à \\(\\tau\\), 95 % à \\(3\\tau\\).', steps: [
        { h: 'Pourquoi une exponentielle',
          guess: { q: 'On charge un condensateur sous \\(E\\). À \\(t = \\tau\\), \\(u\\) a atteint environ :', items: [Ch('réponse', [['37', '37 % de E'], ['50', '50 % de E'], ['63', '63 % de E'], ['100', '100 % de E']], '63')] },
          body: `<p>L'équation \\(u + \\tau u' = E\\) s'écrit \\(u' = \\dfrac{E - u}{\\tau}\\) : la vitesse de charge est proportionnelle à <b>ce qui reste à faire</b>. Au début ça monte vite, puis de plus en plus lentement, comme un café qui refroidit. C'est la signature d'une exponentielle :</p>\\[u(t) = E\\left(1 - e^{-t/\\tau}\\right)\\]
            <p>À \\(t = \\tau\\) : \\(1 - e^{-1} \\approx 0{,}63\\). À \\(3\\tau\\) : 95 %. À \\(5\\tau\\) : plus de 99 %, c'est fini en pratique. La tangente à l'origine (pente \\(E/\\tau\\)) coupe la droite \\(u = E\\) à \\(t = \\tau\\) : c'est comme ça qu'on lit \\(\\tau\\) sur un graphe.</p>`,
          ask: { q: '\\(E = 10\\) V. Que vaut \\(u\\) à \\(t = \\tau\\) ?', items: [Nn('u(\\tau)', 6.3, 'V')], why: '\\(10\\times(1 - e^{-1}) \\approx 6{,}3\\) V.' } },
        { h: 'Trouver les constantes',
          body: `<p>La forme générale est \\(u(t) = U_1 + U_2\\,e^{-t/\\tau}\\). Quand \\(t \\to \\infty\\), l'exponentielle s'éteint : \\(U_1\\) est la <b>valeur finale</b> (\\(E\\) pour une charge). À \\(t = 0\\) : \\(u(0) = U_1 + U_2\\), d'où \\(U_2\\). Pour une charge depuis 0 : \\(U_2 = -E\\). Pour une décharge de \\(E\\) vers 0 : \\(U_1 = 0\\), \\(U_2 = E\\), \\(u = E\\,e^{-t/\\tau}\\).</p>`,
          ask: { q: 'Décharge de \\(E = 10\\) V vers 0. \\(u(\\tau)\\) ≈ ?', items: [Nn('u(\\tau)', 3.7, 'V')], why: '\\(10\\,e^{-1} \\approx 3{,}7\\) V : il reste 37 %.' } }
      ] },

      sinus: { title: 'Régime sinusoïdal', meth: '\\(\\omega = 2\\pi f\\), \\(T = 1/f\\) ; passe-bas du 1er ordre : amplitude \\(\\dfrac{E_0}{\\sqrt{1 + (\\omega\\tau)^2}}\\), qui vaut \\(E_0/\\sqrt2\\) à la coupure \\(\\omega_c = 1/\\tau\\).', steps: [
        { h: 'Fréquence et pulsation',
          body: `<p>\\(e(t) = E_0\\cos(\\omega t)\\) : \\(f\\) (en Hz) compte les oscillations par seconde, \\(T = 1/f\\) est la durée d'une oscillation, et la <b>pulsation</b> \\(\\omega = 2\\pi f\\) (en rad/s) compte des radians par seconde : un tour complet, c'est \\(2\\pi\\).</p>`,
          ask: { q: '\\(f = 50\\) Hz. \\(\\omega\\) ≈ ? (en rad/s)', items: [Nn('\\omega', 314, 'rad/s')], why: '\\(\\omega = 2\\pi\\times50 \\approx 314\\) rad/s.' } },
        { h: 'Ce que fait le passe-bas à un sinus',
          guess: { q: 'Un passe-bas RC reçoit un sinus de fréquence très élevée. L\'amplitude de sortie est :', items: [Ch('réponse', [['0', 'presque nulle'], ['e', 'presque \\(E_0\\)'], ['2', 'doublée']], '0')] },
          body: `<p>La sortie est un sinus de même fréquence, mais d'amplitude \\(\\dfrac{E_0}{\\sqrt{1 + (\\omega\\tau)^2}}\\). Si \\(\\omega\\tau \\ll 1\\) (lent par rapport à \\(\\tau\\)), on retrouve \\(E_0\\) ; si \\(\\omega\\tau \\gg 1\\), l'amplitude s'écrase. La frontière est la <b>coupure</b> \\(\\omega_c = 1/\\tau\\), où l'amplitude vaut \\(E_0/\\sqrt2 \\approx 0{,}71\\,E_0\\).</p>`,
          ask: { q: '\\(\\tau = 1\\) ms. Fréquence de coupure \\(f_c\\) ≈ ? (en Hz)', items: [Nn('f_c', 159, 'Hz')], why: '\\(\\omega_c = 1/\\tau = 1000\\) rad/s, \\(f_c = \\dfrac{1000}{2\\pi} \\approx 159\\) Hz.' } }
      ] },

      rlc: { title: 'Impédances et circuit RLC série', meth: 'impédance = rapport des amplitudes (\\(U_M = Z\\,I_M\\)) : \\(Z_R = R\\), \\(Z_L = L\\omega\\), \\(Z_C = \\dfrac{1}{C\\omega}\\) ; \\(u_L = L\\,\\dfrac{di}{dt}\\) et \\(u_C\\) = primitive de \\(i/C\\) ; \\(u_C + u_L = 0\\) quand \\(LC\\omega^2 = 1\\) ; en BF le condensateur coupe, en HF la bobine coupe : sortie sur R, passe-bande.', steps: [
        { h: 'L\'impédance : la « résistance » d\'une bobine ou d\'un condensateur',
          guess: { q: 'On double la fréquence d\'une tension sinusoïdale d\'amplitude fixe appliquée à une bobine. L\'amplitude du courant…', items: [Ch('réponse', [['d', 'est divisée par 2'], ['m', 'est multipliée par 2'], ['s', 'ne change pas']], 'd')] },
          body: `<p>En régime sinusoïdal, une bobine ou un condensateur est traversé par un courant sinusoïdal de même fréquence. Le rapport des amplitudes joue le rôle d'une résistance : c'est l'<b>impédance</b>, \\(U_M = Z\\,I_M\\) (en ohms).</p>
            <ul><li>Résistance : \\(Z_R = R\\), quelle que soit la fréquence.</li>
            <li>Bobine : \\(i = I_0\\sin(\\omega t)\\) donne \\(u = L\\,\\dfrac{di}{dt} = LI_0\\omega\\cos(\\omega t)\\), donc \\(Z_L = L\\omega\\). Plus le signal varie vite, plus elle freine le courant.</li>
            <li>Condensateur : \\(Z_C = \\dfrac{1}{C\\omega}\\). Plus le signal varie vite, plus il laisse passer.</li></ul>
            <p>C'est ce qui justifie les schémas en basse et haute fréquence : quand \\(\\omega \\to 0\\), \\(Z_L \\to 0\\) (un fil) et \\(Z_C \\to \\infty\\) (un circuit ouvert) ; quand \\(\\omega \\to \\infty\\), c'est l'inverse.</p>`,
          ask: { q: '\\(L = 10\\) mH et \\(\\omega = 1000\\) rad/s. \\(Z_L\\) = ?', items: [Nn('Z_L', 10, 'Ω')], why: '\\(Z_L = L\\omega = 10^{-2}\\times10^{3} = 10\\ \\Omega\\).' } },
        { h: 'Valeur moyenne, valeur efficace, puissance',
          body: `<p>\\(s(t) = S_M\\cos(\\omega t + \\varphi)\\) passe autant de temps au-dessus qu'en dessous de 0 : sa <b>valeur moyenne est nulle</b>. Sa <b>valeur efficace</b> vaut \\(S_{\\text{eff}} = \\dfrac{S_M}{\\sqrt2}\\) : c'est la tension continue qui chaufferait autant une résistance. Les 230 V du secteur sont une valeur efficace ; l'amplitude est \\(230\\sqrt2\\approx 325\\) V.</p>
            <p>En continu, \\(P = UI\\). La bobine est un fil (\\(U = 0\\)), le condensateur un circuit ouvert (\\(I = 0\\)) : ils ne consomment rien. Seule la résistance chauffe : \\(P = RI^2 = U^2/R\\).</p>`,
          ask: { q: 'Amplitude \\(S_M = 10\\) V. Valeur efficace ≈ ?', items: [Nn('S_{\\text{eff}}', 7.07, 'V')], why: '\\(10/\\sqrt2 \\approx 7{,}07\\) V (\\(1/\\sqrt2\\approx0{,}707\\)).' } },
        { h: 'Le RLC série du TD2 : un passe-bande',
          guess: { q: 'C, L et R en série, sortie \\(u\\) aux bornes de R. En très basse fréquence, \\(u\\) vaut :', items: [Ch('réponse', [['0', '0'], ['e', '\\(e\\)']], '0')] },
          body: `<p>Avec \\(i = I_0\\cos(\\omega t)\\) : \\(u_L = L\\,\\dfrac{di}{dt} = -LI_0\\omega\\sin(\\omega t)\\) et \\(u_C = \\dfrac{I_0}{C\\omega}\\sin(\\omega t)\\) (primitive de \\(i/C\\), de moyenne nulle). Elles sont toujours de signes opposés, et s'annulent exactement quand \\(L\\omega = \\dfrac{1}{C\\omega}\\) :</p>\\[\\omega_0 = \\frac{1}{\\sqrt{LC}}\\]
            <p>À \\(\\omega_0\\), la loi des mailles \\(e = u_C + u_L + u\\) donne \\(u = e\\). Loin de \\(\\omega_0\\) : en BF, le condensateur coupe (\\(u_C\\) ne peut pas être infinie, donc \\(I_0 \\to 0\\)) ; en HF, c'est la bobine. Dans les deux cas \\(u = Ri = 0\\). Seules les fréquences autour de \\(f_0\\) passent : <b>passe-bande</b>.</p>
            <p>L'équation de ce circuit est du 2nd ordre : en dérivant la loi des mailles, \\(\\dfrac{de}{dt} = \\dfrac{i}{C} + L\\dfrac{d^2i}{dt^2} + R\\dfrac{di}{dt}\\).</p>`,
          ask: { q: '\\(L = 1\\ \\mu\\)H et \\(C = 10\\) nF (TD2). \\(\\omega_0\\) en rad/s ? (tape <code>10^7</code> par exemple)', items: [Nn('\\omega_0', 1e7, 'rad/s')], why: '\\(LC = 10^{-6}\\times10^{-8} = 10^{-14}\\), \\(\\sqrt{LC} = 10^{-7}\\) s, donc \\(\\omega_0 = 10^7\\) rad/s et \\(f_0 = \\dfrac{10^7}{2\\pi}\\approx 1{,}6\\) MHz.' } }
      ] }
    };
    /* ---------- Étapes ajoutées : calculs guidés au format du CC2 ---------- */
    const guided = '<p class="fine">Calcul guidé : fais-le sur ta feuille, étape par étape, puis tape les résultats intermédiaires.</p>';
    const MORE = {
      demos: [
        { h: 'Démonstration guidée : le pont diviseur de courant à N résistances',
          body: `${guided}<p>On veut \\(I_k\\) en fonction de \\(I\\). Remets chaque ligne à sa place :</p>
            <ol><li>Schéma : \\(I\\) arrive sur \\(N\\) résistances en parallèle, même tension \\(U\\) aux bornes de chacune.</li><li>Ohm : \\(I_k = \\dfrac{U}{R_k}\\).</li><li>Nœud : \\(I = \\sum_j I_j = U\\sum_j\\dfrac{1}{R_j}\\), donc \\(U = \\dfrac{I}{\\sum_j 1/R_j}\\).</li><li>On remplace : \\(I_k = \\dfrac{1/R_k}{\\sum_j 1/R_j}\\,I\\).</li></ol>
            <p>Application : 3 résistances \\(R\\), \\(2R\\), \\(2R\\) traversées au total par \\(I = 6\\) mA.</p>`,
          ask: { q: 'Résultats :', items: [Nn('\\sum 1/R_j\\ (\\text{en } 1/R)', 2), Nn('I_R\\ (\\mathrm{mA})', 3)], why: '\\(\\dfrac1R + \\dfrac{1}{2R} + \\dfrac{1}{2R} = \\dfrac2R\\) ; \\(I_R = \\dfrac{1/R}{2/R}\\times6 = 3\\) mA (et 1,5 mA dans chaque \\(2R\\)).' } }
      ],
      rth: [
        { h: 'Calcul guidé : R_TH pas à pas',
          body: `${guided}<p>Circuit : \\(E_1\\) en série avec \\(3R\\) jusqu'au nœud A ; de A vers la masse, une branche \\(3R\\) et une branche \\(3R\\) + \\(E_2\\) ; puis \\(R\\) de A vers la borne de \\(R_L\\).</p>
            <ol><li>On enlève \\(R_L\\) et on éteint \\(E_1\\) et \\(E_2\\) (des fils).</li><li>Les trois \\(3R\\) relient alors A à la masse : en parallèle.</li><li>La \\(R\\) vers la borne est en série avec ce groupe.</li></ol>`,
          ask: { q: 'Résultats (en multiples de \\(R\\)) :', items: [Nn('3R \\parallel 3R \\parallel 3R\\ (\\text{en } R)', 1), Nn('R_{TH}\\ (\\text{en } R)', 2)], why: 'Trois \\(3R\\) identiques en parallèle : \\(3R/3 = R\\) ; plus \\(R\\) en série : \\(R_{TH} = 2R\\).' } }
      ],
      eth: [
        { h: 'Calcul guidé : E_TH par Millman',
          body: `${guided}<p>Même circuit, \\(E_1 = 12\\) V, \\(E_2 = 6\\) V (les deux \\(+\\) vers A). À vide, \\(E_{TH} = V_A\\).</p>
            <ol><li>Numérateur : \\(\\dfrac{E_1}{3R} + \\dfrac{0}{3R} + \\dfrac{E_2}{3R}\\).</li><li>Dénominateur : \\(\\dfrac{3}{3R} = \\dfrac1R\\).</li><li>Simplifie par \\(R\\).</li></ol>`,
          ask: { q: 'Résultats :', items: [Nn('E_{TH}', 6, 'V')], why: '\\(E_{TH} = \\dfrac{(E_1 + E_2)/3R}{1/R} = \\dfrac{E_1 + E_2}{3} = \\dfrac{18}{3} = 6\\) V.' } }
      ],
      thev: [
        { h: 'Calcul guidé : toute la question du CC',
          body: `${guided}<p>\\(R_{TH} = 2R\\), \\(E_{TH} = \\dfrac{E_1 + E_2}{3}\\). On branche \\(R_L = 4R\\), avec \\(E_1 = 12\\) V et \\(E_2 = 6\\) V.</p>
            <ol><li>Schéma du générateur équivalent : \\(E_{TH}\\), \\(R_{TH}\\), puis \\(R_L\\) : une seule maille.</li><li>Pont diviseur : \\(U_L = \\dfrac{R_L}{R_{TH} + R_L}E_{TH}\\), simplifie par \\(R\\).</li><li>Courant dans \\(R_L\\) avec \\(R = 1\\) kΩ.</li></ol>`,
          ask: { q: 'Résultats :', items: [Nn('U_L', 4, 'V'), Nn('I_L\\ (\\mathrm{mA})', 1)], why: '\\(U_L = \\dfrac{4R}{6R}\\times6 = 4\\) V ; \\(I_L = \\dfrac{4\\ \\text{V}}{4\\ \\text{k}\\Omega} = 1\\) mA.' } }
      ],
      loi: [
        { h: 'Calcul guidé : courant dans un condensateur',
          body: `${guided}<p>La tension d'un condensateur de \\(C = 2\\ \\mu\\)F monte régulièrement de 0 à 10 V en 5 ms.</p>
            <ol><li>Pente : \\(\\dfrac{du}{dt} = \\dfrac{10}{5\\times10^{-3}}\\) V/s.</li><li>\\(i = C\\,\\dfrac{du}{dt}\\).</li><li>Après 5 ms, la tension reste à 10 V : que vaut \\(i\\) ?</li></ol>`,
          ask: { q: 'Résultats :', items: [Nn('i\\ \\text{pendant la montée (mA)}', 4), Nn('i\\ \\text{ensuite (mA)}', 0)], why: '\\(\\dfrac{du}{dt} = 2000\\) V/s, \\(i = 2\\times10^{-6}\\times2000 = 4\\times10^{-3}\\) A = 4 mA. Tension constante ensuite : \\(i = 0\\), le condensateur est un circuit ouvert.' } }
      ],
      bfhf: [
        { h: 'Exercice guidé : un circuit à deux éléments',
          body: `${guided}<p>Générateur \\(e(t)\\), puis \\(C\\) en série, puis \\(R\\) vers la masse. La sortie \\(u\\) est prise aux bornes de \\(R\\).</p>
            <ol><li>BF : remplace \\(C\\) par une coupure. Courant dans \\(R\\) ? Donc \\(u\\) ?</li><li>HF : remplace \\(C\\) par un fil. \\(R\\) est alors directement sous \\(e\\).</li><li>Conclus sur le filtre.</li></ol>`,
          ask: { q: 'Résultats :', items: [Ch('\\(u\\) en BF', [['0', '0'], ['e', '\\(e\\)']], '0'), Ch('\\(u\\) en HF', [['0', '0'], ['e', '\\(e\\)']], 'e'), Ch('filtre', [['b', 'passe-bas'], ['h', 'passe-haut']], 'h')], why: 'En BF, C coupe tout : pas de courant, \\(u = 0\\). En HF, C est un fil : \\(u = e\\). Les hautes fréquences passent : passe-haut.' } }
      ],
      edo: [
        { h: 'Calcul guidé : l\'équation du circuit RL',
          body: `${guided}<p>Générateur \\(e\\), puis \\(R\\), puis \\(L\\) vers la masse ; sortie \\(u\\) aux bornes de \\(L\\). Inconnue de départ : le courant \\(i\\).</p>
            <ol><li>Mailles : \\(e = R\\,i + L\\,\\dfrac{di}{dt}\\).</li><li>Divise par \\(R\\) : \\(\\dfrac{L}{R}\\,i' + i = \\dfrac{e}{R}\\). Forme canonique en \\(i\\), \\(\\tau = L/R\\).</li><li>Avec \\(L = 10\\) mH et \\(R = 100\\ \\Omega\\), calcule \\(\\tau\\).</li></ol>`,
          ask: { q: 'Résultat :', items: [Nn('\\tau\\ (\\mathrm{ms})', 0.1)], why: '\\(\\tau = \\dfrac{10\\times10^{-3}}{100} = 10^{-4}\\) s = 0,1 ms.' } }
      ],
      reponse: [
        { h: 'Calcul guidé : lire τ et écrire u(t)',
          body: `${guided}<p>Un condensateur se charge sous \\(E = 5\\) V à partir de 0, avec \\(R = 1\\) kΩ et \\(C = 10\\ \\mu\\)F.</p>
            <ol><li>\\(\\tau = RC\\) en ms.</li><li>\\(u(t) = E(1 - e^{-t/\\tau})\\) : valeur à \\(t = 3\\tau\\) (95 %).</li><li>Combien de temps pour être « quasi chargé » (\\(5\\tau\\)) ?</li></ol>`,
          ask: { q: 'Résultats :', items: [Nn('\\tau\\ (\\mathrm{ms})', 10), Nn('u(3\\tau)', 4.75, 'V'), Nn('5\\tau\\ (\\mathrm{ms})', 50)], why: '\\(\\tau = 10^3\\times10^{-5} = 10^{-2}\\) s = 10 ms ; \\(u(3\\tau) = 0{,}95\\times5 = 4{,}75\\) V ; quasi chargé après 50 ms.' } }
      ],
      sinus: [
        { h: 'Calcul guidé : amplitude à la sortie du passe-bas',
          body: `${guided}<p>Passe-bas RC avec \\(\\tau = 1\\) ms, entrée \\(E_0 = 10\\) V.</p>
            <ol><li>Pour \\(\\omega = 1000\\) rad/s : \\(\\omega\\tau = 1\\), amplitude \\(\\dfrac{E_0}{\\sqrt2}\\).</li><li>Pour \\(\\omega = 10\\,000\\) rad/s : \\(\\omega\\tau = 10\\), amplitude \\(\\dfrac{E_0}{\\sqrt{101}}\\).</li></ol>`,
          ask: { q: 'Amplitudes :', items: [Nn('\\omega\\tau = 1', 7.07, 'V'), Nn('\\omega\\tau = 10', 0.995, 'V')], why: '\\(10/\\sqrt2 \\approx 7{,}07\\) V ; \\(10/\\sqrt{101} \\approx 0{,}995\\) V : dix fois au-dessus de la coupure, le signal est divisé par 10 environ.' } }
      ],
      rlc: [
        { h: 'Calcul guidé : ω₀ et f₀ sans calculatrice',
          body: `${guided}<p>\\(L = 25\\) mH et \\(C = 10\\ \\mu\\)F.</p>
            <ol><li>\\(LC = 25\\times10^{-3}\\times10\\times10^{-6} = 25\\times10^{-8}\\ \\mathrm{s^2}\\) : garde une puissance de 10 <b>paire</b> pour prendre la racine.</li><li>\\(\\sqrt{LC} = 5\\times10^{-4}\\) s.</li><li>\\(\\omega_0 = \\dfrac{1}{5\\times10^{-4}}\\), puis \\(f_0 = \\dfrac{\\omega_0}{2\\pi}\\) avec \\(\\dfrac{1}{2\\pi}\\approx0{,}16\\).</li></ol>`,
          ask: { q: 'Résultats :', items: [Nn('\\omega_0', 2000, 'rad/s'), Nn('f_0', 318, 'Hz')], why: '\\(\\omega_0 = 2000\\) rad/s ; \\(f_0 \\approx 2000\\times0{,}16 = 320\\) Hz (318 Hz exactement).' } }
      ]
    };
    Object.entries(MORE).forEach(([k, st]) => { if (L[k]) L[k].steps.push(...st); });
    return L;
  };
})();
