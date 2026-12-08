/* =====================================================================
   Leçons « Comprendre » de traitement numérique des images (ELECn-S3, cours de Mme Bézy). Une leçon par
   compétence du parcours (clé = id de SK dans index.html) : « Devine d'abord », l'explication, une question
   sans enjeu. meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Représentation =================== */
      stock: { title: 'Une image, c\'est un tableau de nombres', meth: '\\(L = 2^k\\) niveaux de gris, de 0 à \\(L - 1\\) ; taille \\(b = M \\times N \\times k\\) bits ; 1 octet = 8 bits ; couleur RVB : 3 composantes.', steps: [
        S('Combien de nuances, combien de place',
          'Avec 8 bits par pixel, combien de niveaux de gris ?', [Ch('réponse', [['256', '256'], ['8', '8'], ['255', '255']], '256')],
          `<p>Une image numérique est une matrice de M × N pixels ; chaque pixel stocke un niveau de gris codé sur k bits. Avec k bits, on code \\(L = 2^k\\) valeurs, de 0 (noir) à \\(L - 1\\) (blanc).</p>
           <ul><li>Taille mémoire : \\(b = M \\times N \\times k\\) bits, à diviser par 8 pour des octets.</li><li>En couleur RVB, trois composantes par pixel : 24 bits pour 8 bits par couleur.</li></ul>
           <p>Piège : 256 niveaux, mais le plus grand vaut 255.</p>`,
          'Image 256 × 256 en 8 bits par pixel. Taille en octets ?', [Nn('b', 65536, 'o')],
          '\\(256 \\times 256 \\times 8 = 524\\,288\\) bits, soit 65 536 octets (64 Ko).')
      ] },
      voisin: { title: 'Voisins et distances', meth: '\\(N_4(p)\\) : 4 voisins horizontaux et verticaux ; \\(N_8 = N_4 \\cup N_D\\) (+ 4 diagonaux) ; \\(D_4 = |\\Delta x| + |\\Delta y|\\), \\(D_8 = \\max(|\\Delta x|, |\\Delta y|)\\) ; 4- ou 8-connexité.', steps: [
        S('Qui touche qui ?',
          'Deux pixels qui ne se touchent que par un coin sont-ils 4-voisins ?', [Ch('réponse', [['n', 'non (seulement 8-voisins)'], ['o', 'oui']], 'n')],
          `<p>Un pixel \\(p = (x, y)\\) a 4 voisins horizontaux et verticaux \\(N_4(p)\\), et 4 voisins diagonaux \\(N_D(p)\\) ; ensemble, ses 8 voisins \\(N_8(p)\\).</p>
           <ul><li>Distance city-block : \\(D_4 = |x - s| + |y - t|\\) (on ne se déplace qu'en lignes et colonnes).</li><li>Distance échiquier : \\(D_8 = \\max(|x - s|, |y - t|)\\) (diagonales permises, comme le roi aux échecs).</li><li>Connexité : deux pixels d'objet sont reliés s'il existe un chemin de voisins à 1. En 8-connexité, des morceaux qui se touchent par un coin forment un seul objet.</li></ul>`,
          'p = (1, 2) et q = (4, 6). Distance \\(D_4\\) ?', [Nn('D_4', 7, '')],
          '\\(|4 - 1| + |6 - 2| = 3 + 4 = 7\\) (\\(D_8 = 4\\), \\(D_E = 5\\)).')
      ] },
      echant: { title: 'Échantillonnage et quantification', meth: 'échantillonner = choisir la grille de pixels (résolution spatiale, dpi) ; quantifier = choisir le nombre de niveaux ; trop peu de pixels : damier ; trop peu de niveaux : faux contours.', steps: [
        S('Deux discrétisations',
          'Des bandes visibles apparaissent dans un dégradé de ciel. C\'est dû à :', [Ch('réponse', [['q', 'une quantification trop grossière'], ['e', 'un échantillonnage trop grossier']], 'q')],
          `<p>Numériser une image demande deux discrétisations :</p>
           <ul><li><b>l'échantillonnage</b> : on mesure l'intensité sur une grille de points (la résolution spatiale, en dpi = points par pouce). Trop peu de pixels : effet de damier, détails perdus.</li><li><b>la quantification</b> : chaque mesure est arrondie à l'un des \\(2^k\\) niveaux. Trop peu de niveaux : <b>faux contours</b>, des bandes dans les dégradés.</li></ul>`,
          'On passe de 8 à 4 bits par pixel. Combien de niveaux restent ?', [Nn('L', 16, '')],
          '\\(2^4 = 16\\) niveaux au lieu de 256.')
      ] },
      /* =================== Intensité =================== */
      negatif: { title: 'Transformer les niveaux pixel par pixel', meth: '\\(s = T(r)\\) appliqué à chaque pixel : négatif \\(s = L - 1 - r\\) ; log \\(s = c\\log(1 + r)\\) ; gamma \\(s = c\\,r^\\gamma\\) (γ < 1 éclaircit, γ > 1 assombrit).', steps: [
        S('Une courbe qui redistribue les niveaux',
          'La transformation \\(s = 255(r/255)^{0{,}5}\\) rend l\'image :', [Ch('réponse', [['c', 'plus claire'], ['s', 'plus sombre']], 'c')],
          `<p>Une transformation ponctuelle remplace chaque niveau r par \\(s = T(r)\\), sans regarder les voisins.</p>
           <ul><li><b>Négatif</b> : \\(s = L - 1 - r\\), le noir devient blanc.</li><li><b>Logarithme</b> : \\(s = c\\log(1 + r)\\), étale les niveaux sombres et comprime les clairs (afficher un spectre).</li><li><b>Puissance (gamma)</b> : \\(s = c\\,r^\\gamma\\). Sur [0, 1], \\(x^{0{,}5} > x\\) : γ < 1 éclaircit ; γ > 1 assombrit.</li></ul>
           <p>On choisit souvent c pour que le niveau maximal reste le niveau maximal.</p>`,
          'Image 8 bits. Négatif d\'un pixel de niveau 40 ?', [Nn('s', 215, '')],
          '\\(s = 255 - 40 = 215\\).')
      ] },
      histo: { title: 'L\'histogramme', meth: '\\(h(r_k) = n_k\\) (nombre de pixels de niveau \\(r_k\\)), \\(p(r_k) = n_k/MN\\) ; étirement \\(s = \\frac{r - r_{min}}{r_{max} - r_{min}}(L - 1)\\) ; seuillage : \\(g = 1\\) si \\(f > T\\).', steps: [
        S('Compter les pixels de chaque niveau',
          'Une image peu contrastée a un histogramme :', [Ch('réponse', [['e', 'resserré sur une petite plage'], ['l', 'étalé sur toute la plage'], ['p', 'parfaitement plat']], 'e')],
          `<p>L'histogramme compte combien de pixels ont chaque niveau. Normalisé (divisé par le nombre de pixels MN), c'est une loi de probabilité : la somme vaut 1.</p>
           <ul><li>Image sombre : histogramme à gauche ; claire : à droite ; peu contrastée : resserré.</li><li><b>Étirement</b> : on envoie linéairement \\([r_{min}, r_{max}]\\) sur \\([0, L - 1]\\).</li><li><b>Seuillage</b> : si l'histogramme a deux bosses (objet et fond), un seuil T dans la vallée sépare l'objet du fond.</li></ul>`,
          'Niveaux de 50 à 150, étirés sur [0, 255]. Image du niveau 100 ?', [Nn('s', 127.5, '')],
          '\\(\\frac{100 - 50}{100} \\times 255 = 127{,}5\\), arrondi à 128 : le milieu reste au milieu.')
      ] },
      egal: { title: 'L\'égalisation d\'histogramme', meth: '\\(s_k = \\mathrm{arrondi}\\left((L - 1)\\sum_{j \\le k} p(r_j)\\right)\\) : on applique l\'histogramme cumulé normalisé ; les niveaux fréquents sont écartés, les rares regroupés.', steps: [
        S('Utiliser l\'histogramme cumulé comme transformation',
          'L\'égalisation utilise :', [Ch('réponse', [['c', 'l\'histogramme cumulé'], ['h', 'l\'histogramme lui-même'], ['m', 'la moyenne des niveaux']], 'c')],
          `<p>But : répartir les pixels sur toute la plage de niveaux pour augmenter le contraste. On prend comme transformation la fonction de répartition :</p>
           <p style="text-align:center">\\(s_k = \\mathrm{arrondi}\\left((L - 1)\\sum_{j \\le k} p(r_j)\\right)\\)</p>
           <p>Méthode : tableau avec, pour chaque niveau, \\(n_k\\), \\(p(r_k)\\), le cumul, puis \\((L - 1) \\times\\) cumul arrondi. Là où beaucoup de pixels sont concentrés, le cumul grimpe vite : ces niveaux sont écartés. En discret, le résultat n'est pas parfaitement plat.</p>`,
          'Image 3 bits (L = 8), 16 pixels ; 6 pixels ont un niveau inférieur ou égal à 2. Nouveau niveau de 2 ?', [Nn('s_2', 3, '')],
          'Cumul \\(6/16 = 0{,}375\\), \\(7 \\times 0{,}375 = 2{,}625\\), arrondi à 3.')
      ] },
      /* =================== Filtrage spatial =================== */
      moyen: { title: 'Le filtre moyenneur', meth: 'on centre le masque sur le pixel, on multiplie case par case et on somme : \\(g(x, y) = \\sum w(s, t)f(x + s, y + t)\\) ; moyenneur 3×3 : somme des 9 voisins / 9.', steps: [
        S('Remplacer chaque pixel par la moyenne de ses voisins',
          'Un filtre moyenneur :', [Ch('réponse', [['l', 'réduit le bruit mais rend les contours flous'], ['c', 'rehausse les contours'], ['r', 'ne change rien']], 'l')],
          `<p>Le filtrage spatial fait glisser un petit masque (3×3, 5×5…) sur l'image. En chaque pixel, on multiplie les coefficients par les valeurs sous le masque et on additionne : c'est la <b>corrélation</b>. La convolution utilise le masque tourné de 180° ; identique pour un masque symétrique.</p>
           <p>Le moyenneur \\(\\frac19\\)[1 1 1 ; 1 1 1 ; 1 1 1] remplace chaque pixel par la moyenne de son voisinage : le bruit est atténué, mais les transitions franches aussi. Le moyenneur pondéré \\(\\frac{1}{16}\\)[1 2 1 ; 2 4 2 ; 1 2 1] donne plus de poids au centre.</p>`,
          'Voisinage 3×3 dont les 9 valeurs ont pour somme 900. Sortie du moyenneur 3×3 ?', [Nn('g', 100, '')],
          '\\(900/9 = 100\\).')
      ] },
      laplacien: { title: 'Le laplacien : repérer les détails fins', meth: 'masque [0 1 0 ; 1 −4 1 ; 0 1 0] (ou −8 au centre avec les diagonales) ; somme des coefficients nulle ; rehaussement \\(g = f - \\nabla^2 f\\) quand le centre est négatif.', steps: [
        S('Une dérivée seconde',
          'Réponse du laplacien sur une zone d\'intensité constante ?', [Ch('réponse', [['0', '0'], ['f', 'la valeur du pixel'], ['g', 'une grande valeur']], '0')],
          `<p>Le laplacien \\(\\nabla^2 f = \\frac{\\partial^2 f}{\\partial x^2} + \\frac{\\partial^2 f}{\\partial y^2}\\) s'approche par différences finies : \\(f(x + 1, y) + f(x - 1, y) + f(x, y + 1) + f(x, y - 1) - 4f(x, y)\\).</p>
           <ul><li>Ses coefficients ont une somme nulle : réponse nulle sur une zone uniforme (et sur une rampe).</li><li>Il réagit aux changements brusques : points isolés, lignes fines, bords.</li><li>Rehaussement : avec le centre négatif, \\(g = f - \\nabla^2 f\\) rend l'image plus nette.</li></ul>`,
          'Masque [0 1 0 ; 1 −4 1 ; 0 1 0]. Pixel central 50, ses 4 voisins valent 60, 60, 40 et 80. Réponse ?', [Nn('\\nabla^2 f', 40, '')],
          '\\(60 + 60 + 40 + 80 - 4 \\times 50 = 240 - 200 = 40\\).')
      ] },
      sobel: { title: 'Le gradient de Sobel', meth: '\\(G_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3)\\) (ligne du bas − ligne du haut) ; \\(G_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)\\) ; module \\(M \\approx |G_x| + |G_y|\\), puis seuillage.', steps: [
        S('Une dérivée première dans chaque direction',
          'Le masque \\(G_x\\) (ligne du bas moins ligne du haut) détecte surtout les contours :', [Ch('réponse', [['h', 'horizontaux'], ['v', 'verticaux']], 'h')],
          `<p>Le gradient mesure la vitesse de variation de l'intensité. Sobel l'approche par deux masques 3×3 (en numérotant \\(z_1\\) à \\(z_9\\) ligne par ligne) :</p>
           <ul><li>\\(G_x = (z_7 + 2z_8 + z_9) - (z_1 + 2z_2 + z_3)\\) : variation de haut en bas, grande sur un contour horizontal ;</li><li>\\(G_y = (z_3 + 2z_6 + z_9) - (z_1 + 2z_4 + z_7)\\) : variation de gauche à droite, contour vertical.</li></ul>
           <p>Le module \\(M = \\sqrt{G_x^2 + G_y^2} \\approx |G_x| + |G_y|\\) est grand sur tous les contours ; on le seuille. Le coefficient 2 lisse un peu, ce qui limite le bruit.</p>`,
          'Voisinage : ligne du haut 10, 10, 10 ; ligne du milieu 10, 10, 10 ; ligne du bas 50, 50, 50. Valeur de \\(G_x\\) ?', [Nn('G_x', 160, '')],
          '\\((50 + 100 + 50) - (10 + 20 + 10) = 200 - 40 = 160\\) ; \\(G_y = 0\\) : contour horizontal.')
      ] },
      /* =================== Morphologie =================== */
      erosion: { title: 'L\'érosion', meth: 'on place l\'élément structurant B (centré) sur chaque pixel : le pixel reste à 1 seulement si B est <b>entièrement inclus</b> dans l\'objet ; hors de l\'image, 0.', steps: [
        S('Le test d\'inclusion',
          'Avec le carré 3×3, un pixel d\'objet situé sur le bord de l\'objet :', [Ch('réponse', [['d', 'disparaît'], ['r', 'reste'], ['g', 'grossit']], 'd')],
          `<p>L'érosion \\(A \\ominus B\\) garde les positions où l'élément structurant, posé sur le pixel, tient <b>entièrement</b> dans l'objet. Un pixel de bord a au moins un voisin à 0 : il disparaît.</p>
           <ul><li>Effet : les objets rétrécissent d'une couche ; ceux plus petits que B disparaissent ; les isthmes fins cassent.</li><li>Frontière intérieure : \\(A - (A \\ominus B)\\).</li></ul>
           <p>Méthode à la main : pour chaque pixel à 1, regarder si tous les pixels couverts par B valent 1.</p>`,
          'Un carré plein de 4 × 4 pixels est érodé par le carré 3×3. Combien de pixels restent ?', [Nn('|A \\ominus B|', 4, '')],
          'Seul le carré intérieur 2 × 2 a ses 8 voisins dans l\'objet : 4 pixels.')
      ] },
      dilatation: { title: 'La dilatation', meth: 'un pixel passe à 1 si l\'élément structurant B centré sur lui <b>rencontre</b> l\'objet (au moins un pixel à 1 sous B) ; effet : grossit, bouche les trous plus petits que B.', steps: [
        S('Le test d\'intersection',
          'La dilatation d\'un objet par le carré 3×3 :', [Ch('réponse', [['g', 'lui ajoute une couche de pixels tout autour'], ['r', 'lui retire une couche'], ['n', 'ne change que les coins']], 'g')],
          `<p>La dilatation \\(A \\oplus B\\) met à 1 tout pixel où l'élément structurant touche l'objet en au moins un point.</p>
           <ul><li>Effet : les objets grossissent, les petits trous et les fissures se comblent, des objets proches peuvent fusionner.</li><li>Dualité : dilater l'objet revient à éroder le fond.</li><li>Frontière extérieure : \\((A \\oplus B) - A\\).</li></ul>`,
          'Un pixel isolé est dilaté par le carré 3×3. Combien de pixels valent 1 ?', [Nn('|A \\oplus B|', 9, '')],
          'Le pixel devient une copie de l\'élément structurant : 9 pixels.')
      ] },
      ouvfer: { title: 'Ouverture et fermeture', meth: 'ouverture \\(A \\circ B = (A \\ominus B) \\oplus B\\) : enlève le bruit plus petit que B ; fermeture \\(A \\bullet B = (A \\oplus B) \\ominus B\\) : bouche les trous ; \\(A \\circ B \\subseteq A \\subseteq A \\bullet B\\) ; idempotentes.', steps: [
        S('Deux opérations dans un ordre précis',
          'Pour supprimer des points de bruit isolés sans rétrécir les gros objets :', [Ch('réponse', [['o', 'une ouverture'], ['f', 'une fermeture'], ['e', 'une érosion seule']], 'o')],
          `<p>Une érosion seule rétrécit tout ; une dilatation seule grossit tout. Enchaînées, elles corrigent sans déformer :</p>
           <ul><li><b>Ouverture</b> (érosion puis dilatation) : ce qui est plus petit que B disparaît à l'érosion et ne revient pas ; le reste retrouve à peu près sa forme. Elle lisse les contours et casse les isthmes.</li><li><b>Fermeture</b> (dilatation puis érosion) : les trous et fissures plus petits que B se comblent et restent comblés.</li></ul>
           <p>Les deux sont idempotentes : les appliquer deux fois ne change plus rien.</p>`,
          'Un carré 4 × 4 plein et un pixel isolé, ouverts par le carré 3×3. Combien de pixels restent ?', [Nn('|A \\circ B|', 16, '')],
          'L\'érosion laisse le 2 × 2 central et supprime le pixel isolé ; la dilatation rend le 4 × 4. Résultat : 16 pixels, sans le bruit.')
      ] }
    };
    return L;
  };
})();
