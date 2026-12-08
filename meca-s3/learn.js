/* =====================================================================
   Leçons « Comprendre » de mécanique S3 (cinématique, cinétique et dynamique du solide). Une leçon par
   compétence du parcours (clé = id de SK dans index.html) : « Devine d'abord », l'explication, une question
   sans enjeu. meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Cinématique =================== */
      omega: { title: 'Le vecteur rotation et la dérivée d\'un vecteur', meth: 'rotation d\'angle θ autour de \\(\\vec z\\) : \\(\\vec\\Omega(R_1/R_0) = \\dot\\theta\\,\\vec z\\) ; \\(\\left.\\frac{d\\vec u}{dt}\\right|_{R_0} = \\left.\\frac{d\\vec u}{dt}\\right|_{R_1} + \\vec\\Omega(R_1/R_0) \\wedge \\vec u\\) ; un vecteur fixe dans \\(R_1\\) : seul le produit vectoriel reste.', steps: [
        S('Dériver un vecteur qui tourne',
          '\\(\\vec x_1\\) tourne d\'un angle θ autour de \\(\\vec z\\). Sa dérivée dans \\(R_0\\) est :', [Ch('réponse', [['y', '\\(\\dot\\theta\\,\\vec y_1\\)'], ['0', '\\(\\vec 0\\)'], ['x', '\\(\\dot\\theta\\,\\vec x_1\\)']], 'y')],
          `<p>Un vecteur unitaire garde sa norme : sa dérivée lui est perpendiculaire. Formule de changement de repère de dérivation (formule de Bour) :</p>
           <p style="text-align:center">\\(\\left.\\dfrac{d\\vec u}{dt}\\right|_{R_0} = \\left.\\dfrac{d\\vec u}{dt}\\right|_{R_1} + \\vec\\Omega(R_1/R_0) \\wedge \\vec u\\)</p>
           <p>Pour un vecteur lié à \\(R_1\\), le premier terme est nul. Avec \\(\\vec\\Omega = \\dot\\theta\\,\\vec z\\) : \\(\\dot\\theta\\,\\vec z \\wedge \\vec x_1 = \\dot\\theta\\,\\vec y_1\\) et \\(\\dot\\theta\\,\\vec z \\wedge \\vec y_1 = -\\dot\\theta\\,\\vec x_1\\). Les vecteurs rotation s'additionnent : \\(\\vec\\Omega(2/0) = \\vec\\Omega(2/1) + \\vec\\Omega(1/0)\\).</p>`,
          'Composante sur \\(\\vec x_1\\) de la dérivée de \\(\\vec y_1\\) dans \\(R_0\\), si \\(\\dot\\theta = 2\\) rad/s ?', [Nn('\\text{composante}', -2, 'rad/s')],
          '\\(\\dot\\theta\\,\\vec z \\wedge \\vec y_1 = -\\dot\\theta\\,\\vec x_1\\) : composante −2.')
      ] },
      vit: { title: 'Vitesse d\'un point d\'un solide', meth: 'dériver \\(\\overrightarrow{OB}\\) dans \\(R_0\\) (O fixe) ; ou champ des vitesses : \\(\\vec V(B) = \\vec V(A) + \\overrightarrow{BA} \\wedge \\vec\\Omega\\) ; torseur cinématique \\(\\{\\vec\\Omega ; \\vec V(A)\\}\\).', steps: [
        S('Le champ des vitesses d\'un solide',
          'Pour un pendule de longueur L tournant à \\(\\dot\\theta\\) autour de O fixe, la vitesse du bout B vaut en norme :', [Ch('réponse', [['l', '\\(L\\dot\\theta\\)'], ['d', '\\(\\dot\\theta\\)'], ['2', '\\(L\\dot\\theta^2\\)']], 'l')],
          `<p>Deux méthodes :</p>
           <ul><li><b>dérivation directe</b> : \\(\\vec V(B/R_0) = \\left.\\frac{d\\overrightarrow{OB}}{dt}\\right|_{R_0}\\) avec O fixe ; pour \\(\\overrightarrow{OB} = L\\vec u\\) : \\(L\\dot\\theta\\,\\vec v\\) ;</li><li><b>formule de changement de point</b> (Varignon) : \\(\\vec V(B) = \\vec V(A) + \\overrightarrow{BA} \\wedge \\vec\\Omega\\), car le champ des vitesses d'un solide est un torseur.</li></ul>
           <p>Le torseur cinématique \\(\\{\\mathcal V(1/0)\\}\\) a pour résultante \\(\\vec\\Omega(1/0)\\) et pour moment en A \\(\\vec V(A \\in 1/0)\\).</p>`,
          'Pendule L = 0,5 m, \\(\\dot\\theta = 4\\) rad/s. Vitesse du bout, en m/s ?', [Nn('V', 2, 'm/s')],
          '\\(L\\dot\\theta = 0{,}5 \\times 4 = 2\\) m/s.')
      ] },
      acc: { title: 'L\'accélération', meth: 'dériver le vecteur vitesse dans \\(R_0\\) ; pour \\(L\\dot\\theta\\,\\vec v\\) : \\(L\\ddot\\theta\\,\\vec v - L\\dot\\theta^2\\,\\vec u\\) (tangentielle + normale centripète) ; pas de formule de transport pour l\'accélération.', steps: [
        S('Une composante tangentielle, une centripète',
          'Un pendule tourne à vitesse angulaire constante. L\'accélération de son bout est-elle nulle ?', [Ch('réponse', [['n', 'non, il reste l\'accélération centripète'], ['o', 'oui']], 'n')],
          `<p>On dérive la vitesse dans \\(R_0\\) en n'oubliant pas que \\(\\vec v\\) tourne : \\(\\frac{d\\vec v}{dt} = -\\dot\\theta\\,\\vec u\\). Pour \\(\\vec V = L\\dot\\theta\\,\\vec v\\) :</p>
           <p style="text-align:center">\\(\\vec\\Gamma = L\\ddot\\theta\\,\\vec v - L\\dot\\theta^2\\,\\vec u\\)</p>
           <p>Terme tangentiel \\(L\\ddot\\theta\\) (variation de la vitesse), terme normal \\(-L\\dot\\theta^2\\), dirigé vers le centre. Attention : le champ des accélérations n'est <b>pas</b> un torseur, on ne peut pas le transporter avec Varignon.</p>`,
          'L = 0,5 m, \\(\\dot\\theta = 4\\) rad/s constant. Norme de l\'accélération, en m/s² ?', [Nn('\\Gamma', 8, 'm/s²')],
          '\\(\\ddot\\theta = 0\\), reste \\(L\\dot\\theta^2 = 0{,}5 \\times 16 = 8\\) m/s², vers O.')
      ] },
      /* =================== Géométrie des masses =================== */
      inertie: { title: 'Les moments d\'inertie usuels', meth: '\\(I_\\Delta = \\int r^2\\,dm\\) (r : distance à l\'axe) ; tige / milieu : \\(mL^2/12\\) ; tige / extrémité : \\(mL^2/3\\) ; disque / axe : \\(mR^2/2\\) ; cercle / axe : \\(mR^2\\) ; sphère pleine : \\(2mR^2/5\\).', steps: [
        S('La masse loin de l\'axe compte plus',
          'Un cerceau et un disque de même masse et même rayon : lequel a le plus grand moment d\'inertie autour de son axe ?', [Ch('réponse', [['c', 'le cerceau'], ['d', 'le disque'], ['e', 'égaux']], 'c')],
          `<p>Le moment d'inertie mesure la résistance à la mise en rotation : \\(I_\\Delta = \\int r^2\\,dm\\), où r est la distance à l'axe. Une masse éloignée de l'axe compte au carré.</p>
           <ul><li>Cerceau (toute la masse à R) : \\(mR^2\\) ; disque plein : \\(mR^2/2\\).</li><li>Tige de longueur L : \\(mL^2/12\\) par son milieu, \\(mL^2/3\\) par une extrémité.</li><li>Sphère pleine : \\(2mR^2/5\\) ; cylindre plein autour de son axe : \\(mR^2/2\\).</li></ul>`,
          'Disque de 2 kg, rayon 0,1 m, autour de son axe. I, en kg·m² ?', [Nn('I', 0.01, '')],
          '\\(mR^2/2 = 2 \\times 0{,}01 / 2 = 0{,}01\\) kg·m².')
      ] },
      huygens: { title: 'Le théorème de Huygens', meth: '\\(I_\\Delta = I_{\\Delta_G} + md^2\\), \\(\\Delta_G\\) parallèle à Δ passant par G, d la distance entre les deux axes ; on part toujours de l\'axe passant par G.', steps: [
        S('Changer d\'axe parallèle',
          'Le moment d\'inertie par rapport à un axe passant par G est :', [Ch('réponse', [['m', 'le plus petit parmi tous les axes parallèles'], ['g', 'le plus grand'], ['q', 'quelconque']], 'm')],
          `<p>Pour un axe Δ parallèle à un axe \\(\\Delta_G\\) passant par le centre d'inertie G, à la distance d :</p>
           <p style="text-align:center">\\(I_\\Delta = I_{\\Delta_G} + md^2\\)</p>
           <p>Le terme \\(md^2\\) est toujours positif : l'axe par G minimise l'inertie. Piège : la formule part de G ; pour passer d'un axe quelconque à un autre, on repasse par G. Pour une matrice d'inertie, les produits d'inertie se transportent aussi (\\(-mab\\) avec les coordonnées de G).</p>`,
          'Tige de 3 kg, longueur 2 m (\\(mL^2/12\\) par son milieu). Inertie par rapport à une extrémité, en kg·m² ?', [Nn('I', 4, '')],
          '\\(\\frac{3 \\times 4}{12} + 3 \\times 1^2 = 1 + 3 = 4\\) kg·m², c\'est bien \\(mL^2/3\\).')
      ] },
      matinert: { title: 'La matrice d\'inertie et les symétries', meth: '\\(I(O, S) = \\begin{pmatrix} A & -F & -E \\\\ -F & B & -D \\\\ -E & -D & C \\end{pmatrix}\\) ; un plan de symétrie matérielle annule les deux produits d\'inertie qui contiennent la coordonnée normale au plan ; révolution autour de \\(\\vec z\\) : diagonale avec A = B.', steps: [
        S('Les symétries annulent des termes',
          'Le plan \\((O, \\vec x, \\vec y)\\) est un plan de symétrie matérielle. Quels produits d\'inertie sont nuls ?', [Ch('réponse', [['de', 'D et E (ceux qui contiennent z)'], ['f', 'F seulement'], ['t', 'tous']], 'de')],
          `<p>La matrice d'inertie en O contient les moments d'inertie A, B, C sur la diagonale et les produits d'inertie \\(D = \\int yz\\,dm\\), \\(E = \\int xz\\,dm\\), \\(F = \\int xy\\,dm\\) (avec un signe moins) hors de la diagonale.</p>
           <ul><li>Plan de symétrie \\((O, \\vec x, \\vec y)\\) : à chaque point (x, y, z) correspond (x, y, −z) ; les intégrales contenant z s'annulent : D = E = 0.</li><li>Deux plans de symétrie orthogonaux : matrice diagonale.</li><li>Révolution d'axe \\(\\vec z\\) : diagonale et A = B.</li></ul>`,
          'Solide de révolution d\'axe \\(\\vec z\\), A = 0,3 kg·m². Que vaut B ?', [Nn('B', 0.3, '')],
          'Par symétrie de révolution, les axes \\(\\vec x\\) et \\(\\vec y\\) jouent le même rôle : B = A = 0,3.')
      ] },
      /* =================== Cinétique =================== */
      sigma: { title: 'Le moment cinétique', meth: 'point fixe O ou centre d\'inertie G : \\(\\vec\\sigma = I(O, S)\\,\\vec\\Omega\\) ; rotation autour d\'un axe fixe principal : \\(\\vec\\sigma_O\\cdot\\vec z = I_{Oz}\\dot\\theta\\) ; torseur cinétique \\(\\{m\\vec V(G) ; \\vec\\sigma_A\\}\\).', steps: [
        S('L\'équivalent de mv pour la rotation',
          'Pour un solide en rotation à \\(\\dot\\theta\\) autour d\'un axe fixe \\(\\vec z\\), \\(\\vec\\sigma_O\\cdot\\vec z\\) vaut :', [Ch('réponse', [['i', '\\(I_{Oz}\\,\\dot\\theta\\)'], ['m', '\\(m\\dot\\theta\\)'], ['2', '\\(\\frac12 I\\dot\\theta^2\\)']], 'i')],
          `<p>Le torseur cinétique a pour résultante la quantité de mouvement \\(m\\vec V(G)\\) et pour moment le moment cinétique \\(\\vec\\sigma_A\\). En un point fixe O du solide ou en G, on utilise la matrice d'inertie :</p>
           <p style="text-align:center">\\(\\vec\\sigma_O = I(O, S)\\,\\vec\\Omega\\)</p>
           <p>Pour une rotation autour de \\(\\vec z\\), la composante sur l'axe est \\(C\\dot\\theta\\). Si des produits d'inertie D, E ne sont pas nuls, \\(\\vec\\sigma\\) n'est pas parallèle à \\(\\vec\\Omega\\) (rotor déséquilibré). Ailleurs : \\(\\vec\\sigma_A = \\vec\\sigma_G + \\overrightarrow{AG} \\wedge m\\vec V(G)\\).</p>`,
          'Disque I = 0,01 kg·m² autour de son axe fixe, \\(\\dot\\theta = 50\\) rad/s. Moment cinétique sur l\'axe, en kg·m²/s ?', [Nn('\\sigma', 0.5, 'kg·m²/s')],
          '\\(I\\dot\\theta = 0{,}01 \\times 50 = 0{,}5\\) kg·m²/s.')
      ] },
      delta: { title: 'Le moment dynamique', meth: 'point fixe O ou G : \\(\\vec\\delta = \\left.\\frac{d\\vec\\sigma}{dt}\\right|_{R_0}\\) ; axe fixe : \\(\\vec\\delta_O\\cdot\\vec z = I_{Oz}\\ddot\\theta\\) ; ailleurs : \\(\\vec\\delta_A = \\vec\\delta_G + \\overrightarrow{AG} \\wedge m\\vec\\Gamma(G)\\).', steps: [
        S('Dériver le moment cinétique',
          'Un disque tourne à vitesse constante autour de son axe de révolution fixe. Son moment dynamique sur l\'axe :', [Ch('réponse', [['0', 'est nul'], ['c', 'est constant non nul']], '0')],
          `<p>Le moment dynamique est la dérivée du moment cinétique, en un point fixe O ou en G : \\(\\vec\\delta_O = \\left.\\frac{d\\vec\\sigma_O}{dt}\\right|_{R_0}\\). C'est lui qui apparaît dans le principe fondamental.</p>
           <ul><li>Axe fixe : \\(\\vec\\delta_O\\cdot\\vec z = I_{Oz}\\ddot\\theta\\) : nul à vitesse constante.</li><li>Si \\(\\vec\\sigma\\) a des composantes hors de l'axe (produits d'inertie), sa dérivée fait apparaître des termes en \\(\\dot\\theta^2\\) : ce sont eux qui font vibrer un rotor mal équilibré.</li><li>En un autre point, on transporte par G.</li></ul>`,
          'Tige I = 4 kg·m² autour d\'un axe fixe, \\(\\ddot\\theta = 0{,}5\\) rad/s². \\(\\vec\\delta_O\\cdot\\vec z\\), en N·m ?', [Nn('\\delta', 2, 'N·m')],
          '\\(I\\ddot\\theta = 4 \\times 0{,}5 = 2\\) N·m.')
      ] },
      ec: { title: 'L\'énergie cinétique', meth: 'axe fixe : \\(E_c = \\frac12 I_\\Delta\\dot\\theta^2\\) ; cas général : \\(E_c = \\frac12 mV(G)^2 + \\frac12\\vec\\Omega\\cdot I(G, S)\\vec\\Omega\\) (König) ; système : somme des solides.', steps: [
        S('Translation de G + rotation autour de G',
          'Une roue qui roule a une énergie cinétique :', [Ch('réponse', [['b', 'de translation et de rotation'], ['t', 'de translation seulement'], ['r', 'de rotation seulement']], 'b')],
          `<p>Théorème de König : \\(E_c = \\frac12 mV(G)^2 + \\frac12\\vec\\Omega\\cdot I(G, S)\\,\\vec\\Omega\\), l'énergie du mouvement de G plus celle de la rotation autour de G.</p>
           <ul><li>Rotation autour d'un axe fixe Δ : \\(E_c = \\frac12 I_\\Delta\\dot\\theta^2\\) (Huygens inclus si l'axe ne passe pas par G).</li><li>Pour un système, on additionne les énergies de chaque solide.</li></ul>`,
          'Disque I = 0,01 kg·m² tournant à 20 rad/s autour de son axe fixe. \\(E_c\\), en J ?', [Nn('E_c', 2, 'J')],
          '\\(\\frac12 \\times 0{,}01 \\times 400 = 2\\) J.')
      ] },
      /* =================== Dynamique =================== */
      pfd: { title: 'Le principe fondamental de la dynamique', meth: '\\(\\{\\mathcal D(S/R_g)\\} = \\{\\mathcal T(\\bar S \\to S)\\}\\) ; pour l\'équation du mouvement d\'un pivot, théorème du moment dynamique en O, projeté sur l\'axe (la pivot parfaite n\'y a pas de moment).', steps: [
        S('Choisir le bon théorème, le bon point, le bon axe',
          'Pour un pendule en pivot parfaite d\'axe \\((O, \\vec z)\\), on écrit le théorème du moment dynamique :', [Ch('réponse', [['o', 'en O, sur \\(\\vec z\\)'], ['g', 'en G, sur \\(\\vec x\\)'], ['r', 'en résultante']], 'o')],
          `<p>Le PFD égale le torseur dynamique au torseur des actions extérieures. Pour obtenir l'équation du mouvement sans les inconnues de liaison, on choisit l'équation où elles n'apparaissent pas :</p>
           <ul><li>pivot d'axe \\((O, \\vec z)\\) parfaite : moment nul sur \\(\\vec z\\) en O, donc théorème du moment dynamique en O projeté sur \\(\\vec z\\) ;</li><li>glissière : théorème de la résultante sur la direction de la glissière.</li></ul>
           <p>Pendule pesant : \\(mL^2\\ddot\\theta = -mgL\\sin\\theta\\), soit \\(\\ddot\\theta + \\frac gL\\sin\\theta = 0\\).</p>`,
          'Pendule simple, L = 0,981 m, g = 9,81 m/s². Pulsation des petites oscillations, en rad/s ?', [Nn('\\omega_0', 3.162, 'rad/s')],
          'Petits angles : \\(\\ddot\\theta + \\frac gL\\theta = 0\\), \\(\\omega_0 = \\sqrt{g/L} = \\sqrt{10} \\approx 3{,}16\\) rad/s.')
      ] },
      tep: { title: 'Puissance et théorème de l\'énergie-puissance', meth: '\\(\\frac{dE_c}{dt} = \\mathcal P_{ext} + \\mathcal P_{int}\\) ; puissance d\'une force : \\(\\vec F\\cdot\\vec V\\) ; d\'un torseur : comoment \\(\\{\\mathcal T\\}\\cdot\\{\\mathcal V\\}\\) ; liaison parfaite : puissance des actions mutuelles nulle.', steps: [
        S('Une seule équation scalaire, sans inconnues de liaison',
          'Puissance des actions d\'une liaison parfaite entre deux solides :', [Ch('réponse', [['0', 'nulle'], ['n', 'négative'], ['p', 'positive']], '0')],
          `<p>Le théorème de l'énergie-puissance : \\(\\frac{dE_c(S/R_g)}{dt} = \\mathcal P(\\bar S \\to S/R_g) + \\mathcal P_{int}\\).</p>
           <ul><li>Puissance d'une force en un point : \\(\\vec F\\cdot\\vec V\\) ; d'un couple : \\(\\vec C\\cdot\\vec\\Omega\\) ; en général, comoment des torseurs.</li><li>Liaison parfaite (sans frottement) : puissance des actions mutuelles nulle. Les inconnues de liaison disparaissent.</li></ul>
           <p>Avec un seul paramètre de mouvement, ce théorème donne directement l'équation du mouvement (on simplifie par \\(\\dot\\theta\\)).</p>`,
          'Un moteur exerce un couple de 5 N·m sur un arbre tournant à 100 rad/s. Puissance fournie, en W ?', [Nn('\\mathcal P', 500, 'W')],
          '\\(\\mathcal P = C\\omega = 5 \\times 100 = 500\\) W.')
      ] },
      integ: { title: 'Les intégrales premières', meth: 'moment des actions extérieures nul sur un axe fixe : \\(\\vec\\sigma\\cdot\\vec z\\) constant ; seules des actions qui dérivent d\'un potentiel travaillent : \\(E_c + E_p\\) constante.', steps: [
        S('Ce qui se conserve',
          'Un patineur qui ramène ses bras (moment extérieur nul sur l\'axe) tourne :', [Ch('réponse', [['v', 'plus vite'], ['l', 'moins vite'], ['m', 'à la même vitesse']], 'v')],
          `<p>Une intégrale première est une quantité constante au cours du mouvement ; elle évite d'intégrer l'équation du mouvement.</p>
           <ul><li><b>Moment cinétique</b> : si le moment des actions extérieures sur un axe fixe est nul, \\(\\vec\\sigma\\cdot\\vec z = I\\omega\\) est constant. Moins d'inertie, plus de vitesse : la pirouette.</li><li><b>Énergie</b> : si les liaisons sont parfaites et les autres actions dérivent d'un potentiel (pesanteur, ressort), \\(E_c + E_p\\) est constante.</li></ul>`,
          'Patineur : \\(I_1 = 4\\) kg·m² à 2 tours/s, puis \\(I_2 = 1\\) kg·m². Nouvelle vitesse, en tours/s ?', [Nn('\\omega_2', 8, '')],
          '\\(I_1\\omega_1 = I_2\\omega_2\\) donc \\(\\omega_2 = \\frac{4 \\times 2}{1} = 8\\) tours/s.')
      ] }
    };
    return L;
  };
})();
