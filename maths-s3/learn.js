/* =====================================================================
   Leçons « Comprendre » de maths S3 (algèbre linéaire : espaces vectoriels, applications linéaires,
   déterminants, systèmes, réduction). Une leçon par compétence du parcours (clé = id de SK dans index.html) :
   « Devine d'abord », l'explication, une question sans enjeu. meth sert d'indice. H = { Ch, Nn, Ex, K, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const L = {
      /* =================== Espaces vectoriels =================== */
      famille: { title: 'Libre, génératrice, base', meth: 'libre : \\(\\sum \\lambda_iu_i = 0 \\Rightarrow\\) tous les \\(\\lambda_i\\) nuls ; rang = nombre de pivots après échelonnement ; en dimension n, n vecteurs libres forment une base.', steps: [
        S('Aucun vecteur n\'est superflu',
          'Dans \\(\\mathbb R^3\\), une famille de 4 vecteurs peut-elle être libre ?', [Ch('réponse', [['n', 'non, jamais'], ['o', 'oui, parfois']], 'n')],
          `<p>Une famille est <b>libre</b> si aucun vecteur n'est combinaison linéaire des autres : \\(\\sum \\lambda_iu_i = 0\\) impose \\(\\lambda_i = 0\\) pour tout i. Elle est <b>génératrice</b> si tout vecteur s'écrit comme combinaison. Une <b>base</b> est les deux à la fois.</p>
           <ul><li>Dans un espace de dimension n : au plus n vecteurs libres, au moins n générateurs ; n vecteurs libres forment une base.</li><li>Le rang (nombre de pivots après échelonnement de la matrice des vecteurs en colonnes) est la dimension de l'espace engendré.</li></ul>`,
          'Rang de la famille (1, 2), (2, 4), (0, 1) dans \\(\\mathbb R^2\\) ?', [Nn('\\mathrm{rg}', 2, '')],
          '(2, 4) = 2(1, 2), mais (0, 1) n\'est pas colinéaire à (1, 2) : rang 2, et on ne peut pas dépasser 2 dans \\(\\mathbb R^2\\).')
      ] },
      coords: { title: 'Les coordonnées dans une base', meth: 'chercher \\(\\lambda_i\\) tels que \\(u = \\sum \\lambda_ie_i\\) : un système linéaire ; les coordonnées sont uniques parce que la base est libre.', steps: [
        S('Exprimer un vecteur avec les briques de la base',
          'Dans la base \\(e_1 = (1, 0)\\), \\(e_2 = (1, 1)\\), les coordonnées du vecteur (3, 2) sont :', [Ch('réponse', [['12', '(1, 2)'], ['32', '(3, 2)'], ['21', '(2, 1)']], '12')],
          `<p>Les coordonnées d'un vecteur u dans une base \\((e_1, \\dots, e_n)\\) sont les seuls scalaires tels que \\(u = \\lambda_1e_1 + \\dots + \\lambda_ne_n\\). On les trouve en résolvant un système (une équation par composante).</p>
           <p>Elles dépendent de la base : (3, 2) a pour coordonnées (3, 2) dans la base canonique, mais \\(1 \\cdot (1, 0) + 2 \\cdot (1, 1) = (3, 2)\\) donne (1, 2) dans la base ci-dessus. Vérification : on recombine et on retrouve u.</p>`,
          'Base \\(e_1 = (1, 1)\\), \\(e_2 = (1, -1)\\). Première coordonnée de (5, 1) ?', [Nn('\\lambda_1', 3, '')],
          '\\(\\lambda_1 + \\lambda_2 = 5\\) et \\(\\lambda_1 - \\lambda_2 = 1\\) : \\(\\lambda_1 = 3\\), \\(\\lambda_2 = 2\\).')
      ] },
      supp: { title: 'Sous-espaces supplémentaires', meth: '\\(E = F \\oplus G\\) si \\(F \\cap G = \\{0\\}\\) et \\(\\dim F + \\dim G = \\dim E\\) ; ou : la réunion d\'une base de F et d\'une base de G est une base de E.', steps: [
        S('Chaque vecteur se coupe en deux, d\'une seule façon',
          'Dans \\(\\mathbb R^3\\), un plan et une droite non contenue dans ce plan sont-ils supplémentaires ?', [Ch('réponse', [['o', 'oui'], ['n', 'non']], 'o')],
          `<p>F et G sont supplémentaires dans E si tout vecteur de E s'écrit de manière <b>unique</b> \\(u = f + g\\), avec \\(f \\in F\\), \\(g \\in G\\).</p>
           <p>En dimension finie, deux conditions suffisent : \\(F \\cap G = \\{0\\}\\) et \\(\\dim F + \\dim G = \\dim E\\). Méthode pratique : on concatène une base de F et une base de G ; c'est une base de E si et seulement si F et G sont supplémentaires (déterminant non nul).</p>
           <p>Piège : un supplémentaire n'est pas unique, et ce n'est pas le complémentaire ensembliste.</p>`,
          'F est un sous-espace de dimension 2 de \\(\\mathbb R^5\\). Dimension de tout supplémentaire de F ?', [Nn('\\dim G', 3, '')],
          '\\(\\dim G = 5 - 2 = 3\\).')
      ] },
      /* =================== Applications linéaires =================== */
      matf: { title: 'La matrice d\'une application linéaire', meth: 'colonne j = coordonnées de \\(f(e_j)\\) dans la base d\'arrivée ; taille (dim arrivée) × (dim départ).', steps: [
        S('Les images des vecteurs de base, en colonnes',
          'La matrice de \\(f : \\mathbb R^3 \\to \\mathbb R^2\\) a pour taille :', [Ch('réponse', [['23', '2 lignes, 3 colonnes'], ['32', '3 lignes, 2 colonnes'], ['33', '3 × 3']], '23')],
          `<p>Une application linéaire est entièrement connue par les images des vecteurs d'une base. On les range en colonnes : la colonne j contient les coordonnées de \\(f(e_j)\\) dans la base d'arrivée.</p>
           <ul><li>Taille : autant de lignes que la dimension d'arrivée, autant de colonnes que la dimension de départ.</li><li>Ensuite \\(Y = AX\\) donne les coordonnées de \\(f(u)\\) à partir de celles de u.</li><li>Composition : la matrice de \\(g \\circ f\\) est \\(BA\\) (dans cet ordre).</li></ul>`,
          '\\(f(x, y) = (2x + y, x - 3y)\\). Coefficient ligne 2, colonne 2 de sa matrice canonique ?', [Nn('a_{22}', -3, '')],
          'Colonne 2 = \\(f(0, 1) = (1, -3)\\) : le coefficient vaut −3.')
      ] },
      noyim: { title: 'Noyau, image et théorème du rang', meth: '\\(\\ker f\\) : résoudre \\(AX = 0\\) ; \\(\\mathrm{Im} f\\) : engendrée par les colonnes ; \\(\\dim\\ker f + \\mathrm{rg} f = \\dim E\\) (départ) ; f injective ⟺ \\(\\ker f = \\{0\\}\\).', steps: [
        S('Ce qui est écrasé, ce qui est atteint',
          'Si \\(f : \\mathbb R^4 \\to \\mathbb R^3\\), le noyau peut-il être réduit à \\(\\{0\\}\\) ?', [Ch('réponse', [['n', 'non : dim ker ≥ 1'], ['o', 'oui']], 'n')],
          `<p>Le <b>noyau</b> est l'ensemble des vecteurs envoyés sur 0 ; l'<b>image</b> l'ensemble des vecteurs atteints, engendrée par les colonnes de la matrice.</p>
           <p style="text-align:center">\\(\\dim\\ker f + \\mathrm{rg}\\,f = \\dim E\\)   (E : espace de départ)</p>
           <p>Avec \\(\\dim E = 4\\) et \\(\\mathrm{rg} f \\le 3\\), le noyau a au moins une dimension. f est injective si \\(\\ker f = \\{0\\}\\), surjective si \\(\\mathrm{rg} f = \\dim F\\). En dimension égale, les deux sont équivalents.</p>`,
          '\\(f : \\mathbb R^5 \\to \\mathbb R^3\\) de rang 3. Dimension du noyau ?', [Nn('\\dim\\ker f', 2, '')],
          '\\(5 - 3 = 2\\).')
      ] },
      passage: { title: 'Le changement de base', meth: 'P : colonnes = nouveaux vecteurs exprimés dans l\'ancienne base ; \\(X = PX\'\\) ; \\(A\' = P^{-1}AP\\).', steps: [
        S('La matrice de passage',
          'Les colonnes de la matrice de passage de B à B\' contiennent :', [Ch('réponse', [['n', 'les vecteurs de B\' écrits dans B'], ['a', 'les vecteurs de B écrits dans B\'']], 'n')],
          `<p>La matrice de passage P de B à B' a pour colonnes les <b>nouveaux</b> vecteurs, exprimés dans l'<b>ancienne</b> base. Elle convertit les nouvelles coordonnées en anciennes : \\(X = PX'\\).</p>
           <p>Pour un endomorphisme de matrice A dans B, sa matrice dans B' est \\(A' = P^{-1}AP\\) : on traduit en ancienne base (P), on applique A, on revient en nouvelle base (\\(P^{-1}\\)). Piège classique : écrire \\(PAP^{-1}\\).</p>`,
          'Une matrice A a pour trace 7. Trace de \\(P^{-1}AP\\) ?', [Nn('\\mathrm{tr}', 7, '')],
          'Deux matrices semblables ont même trace (et même déterminant, même polynôme caractéristique) : 7.')
      ] },
      /* =================== Déterminants et systèmes =================== */
      det: { title: 'Calculer un déterminant', meth: 'faire apparaître des zéros (\\(L_i \\leftarrow L_i - \\lambda L_j\\) ne change rien), développer selon une ligne ou colonne avec les signes \\((-1)^{i+j}\\) ; échanger deux lignes change le signe ; triangulaire : produit de la diagonale.', steps: [
        S('Des zéros d\'abord, puis développer',
          'Si deux lignes d\'une matrice sont égales, son déterminant vaut :', [Ch('réponse', [['0', '0'], ['1', '1'], ['d', 'le double']], '0')],
          `<p>Le déterminant est linéaire par rapport à chaque ligne et alterné : échanger deux lignes change son signe, deux lignes égales donnent 0.</p>
           <ul><li>Ajouter à une ligne un multiple d'une autre ne change pas le déterminant : on s'en sert pour créer des zéros.</li><li>Développer selon une ligne : \\(\\det A = \\sum_j (-1)^{i+j}a_{ij}\\Delta_{ij}\\).</li><li>Matrice triangulaire : produit des coefficients diagonaux. \\(\\det(AB) = \\det A\\det B\\), \\(\\det(\\lambda A) = \\lambda^n\\det A\\).</li></ul>
           <p>\\(\\det A \\neq 0\\) ⟺ A inversible ⟺ colonnes libres.</p>`,
          'A est 3×3 et \\(\\det A = 2\\). Que vaut \\(\\det(2A)\\) ?', [Nn('\\det(2A)', 16, '')],
          '\\(\\det(2A) = 2^3\\det A = 8 \\times 2 = 16\\) : chaque ligne est multipliée par 2.')
      ] },
      gauss: { title: 'Système avec paramètre : le pivot de Gauss', meth: 'échelonner en gardant le paramètre ; ne jamais diviser par une expression qui peut s\'annuler sans distinguer les cas ; discuter selon que le dernier pivot est nul ou non.', steps: [
        S('Discuter selon les valeurs du paramètre',
          'Un système carré dont le déterminant est non nul a :', [Ch('réponse', [['1', 'une unique solution'], ['0', 'aucune solution'], ['i', 'une infinité de solutions']], '1')],
          `<p>On échelonne la matrice augmentée par opérations sur les lignes. Avec un paramètre m, un pivot peut dépendre de m : on ne divise pas par lui sans distinguer les cas.</p>
           <ul><li>Les valeurs de m qui annulent un pivot (ou le déterminant) sont les cas particuliers.</li><li>En dehors : solution unique (système de Cramer).</li><li>Pour ces valeurs : on regarde la dernière ligne, du type \\(0 = c\\) : aucune solution si \\(c \\neq 0\\), une infinité sinon.</li></ul>`,
          'Système \\(x + y = 1\\), \\(x + my = 2\\). Pour quelle valeur de m n\'a-t-il pas de solution unique ?', [Nn('m', 1, '')],
          '\\(L_2 - L_1\\) : \\((m - 1)y = 1\\). Si m = 1, on obtient \\(0 = 1\\) : aucune solution. Sinon, solution unique.')
      ] },
      lu: { title: 'La factorisation LU', meth: 'A = LU, L triangulaire inférieure, U supérieure ; Crout : diagonale de U à 1 (ou Doolittle : diagonale de L à 1) ; on identifie coefficient par coefficient ; puis \\(LY = B\\) et \\(UX = Y\\) par substitutions.', steps: [
        S('Deux systèmes triangulaires au lieu d\'un',
          'Pourquoi factoriser A = LU ?', [Ch('réponse', [['r', 'résoudre vite AX = B pour plusieurs seconds membres'], ['d', 'diagonaliser A'], ['i', 'calculer les valeurs propres']], 'r')],
          `<p>Un système triangulaire se résout par substitution, en partant d'une extrémité. Si A = LU, alors \\(AX = B\\) devient \\(LY = B\\) (descente) puis \\(UX = Y\\) (remontée).</p>
           <p>Pour trouver L et U, on écrit le produit avec des inconnues et on identifie coefficient par coefficient, dans l'ordre (avec Crout, U a des 1 sur la diagonale). La factorisation existe si les mineurs principaux sont non nuls. Bonus : \\(\\det A = \\) produit des diagonales de L et U.</p>`,
          'A = \\(\\begin{pmatrix} 2 & 4 \\\\ 1 & 5 \\end{pmatrix}\\), Crout (diagonale de U à 1) : \\(l_{11} = 2\\), \\(u_{12} = 2\\), \\(l_{21} = 1\\). Que vaut \\(l_{22}\\) ?', [Nn('l_{22}', 3, '')],
          '\\(a_{22} = l_{21}u_{12} + l_{22}\\) : \\(5 = 1 \\times 2 + l_{22}\\), donc \\(l_{22} = 3\\) (et \\(\\det A = 2 \\times 3 = 6\\)).')
      ] },
      /* =================== Réduction =================== */
      polcar: { title: 'Polynôme caractéristique et valeurs propres', meth: '\\(\\chi_A(\\lambda) = \\det(A - \\lambda I)\\) (ou \\(\\det(\\lambda I - A)\\)) ; valeurs propres = racines ; somme = trace, produit = déterminant ; triangulaire : la diagonale.', steps: [
        S('Les directions qui ne tournent pas',
          'Les valeurs propres d\'une matrice triangulaire sont :', [Ch('réponse', [['d', 'ses coefficients diagonaux'], ['l', 'les coefficients de sa première ligne'], ['0', 'toutes nulles']], 'd')],
          `<p>λ est valeur propre de A s'il existe \\(X \\neq 0\\) avec \\(AX = \\lambda X\\) : A ne fait qu'étirer X. Cela revient à \\(A - \\lambda I\\) non inversible :</p>
           <p style="text-align:center">\\(\\chi_A(\\lambda) = \\det(A - \\lambda I) = 0\\)</p>
           <p>Contrôles rapides : la somme des valeurs propres (avec multiplicité) est la trace, leur produit le déterminant. Pour une matrice 2×2 : \\(\\chi(\\lambda) = \\lambda^2 - \\mathrm{tr}(A)\\lambda + \\det A\\).</p>`,
          'A = \\(\\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}\\). Plus grande valeur propre ?', [Nn('\\lambda', 5, '')],
          '\\(\\lambda^2 - 7\\lambda + 10 = (\\lambda - 2)(\\lambda - 5)\\) : valeurs propres 2 et 5 (somme 7 = trace, produit 10 = det).')
      ] },
      espropre: { title: 'Sous-espaces propres et diagonalisation', meth: '\\(E_\\lambda = \\ker(A - \\lambda I)\\) ; \\(1 \\le \\dim E_\\lambda \\le\\) multiplicité ; diagonalisable ⟺ \\(\\sum \\dim E_\\lambda = n\\) ; n valeurs propres distinctes suffisent ; \\(A = PDP^{-1}\\).', steps: [
        S('Assez de vecteurs propres pour faire une base ?',
          'Une matrice 3×3 avec 3 valeurs propres distinctes est-elle diagonalisable ?', [Ch('réponse', [['o', 'oui, toujours'], ['p', 'pas forcément']], 'o')],
          `<p>Pour chaque valeur propre λ, le sous-espace propre \\(E_\\lambda = \\ker(A - \\lambda I)\\) se trouve en résolvant un système homogène. Sa dimension est comprise entre 1 et la multiplicité de λ dans \\(\\chi_A\\).</p>
           <ul><li>A est diagonalisable si les dimensions des sous-espaces propres ont pour somme n (on a alors une base de vecteurs propres).</li><li>n valeurs propres distinctes : diagonalisable d'office. Une valeur propre double : vérifier que \\(\\dim E_\\lambda = 2\\).</li><li>Alors \\(A = PDP^{-1}\\), P ayant les vecteurs propres en colonnes, dans l'ordre des valeurs de D.</li></ul>`,
          'Valeur propre double λ = 2 d\'une 3×3 ; \\(A - 2I\\) est de rang 2. Dimension de \\(E_2\\) ?', [Nn('\\dim E_2', 1, '')],
          'Théorème du rang : \\(3 - 2 = 1 < 2\\). A n\'est pas diagonalisable.')
      ] },
      jordan: { title: 'La forme de Jordan', meth: 'si \\(\\dim E_\\lambda <\\) multiplicité : on complète par \\(v\\) tel que \\((A - \\lambda I)v = u\\) (u propre) ; bloc \\(\\begin{pmatrix} \\lambda & 1 \\\\ 0 & \\lambda \\end{pmatrix}\\) ; nombre de blocs = \\(\\dim E_\\lambda\\).', steps: [
        S('Presque diagonale',
          'Combien de blocs de Jordan pour la valeur propre λ ?', [Ch('réponse', [['d', '\\(\\dim E_\\lambda\\)'], ['m', 'la multiplicité de λ'], ['1', 'toujours 1']], 'd')],
          `<p>Quand il manque des vecteurs propres, on ne peut pas diagonaliser, mais on peut <b>trigonaliser</b> de façon très simple : la forme de Jordan. Pour une valeur propre double avec \\(\\dim E_\\lambda = 1\\) :</p>
           <ol><li>un vecteur propre u : \\((A - \\lambda I)u = 0\\) ;</li><li>un vecteur v tel que \\((A - \\lambda I)v = u\\) ;</li><li>dans la base (u, v) : bloc \\(\\begin{pmatrix} \\lambda & 1 \\\\ 0 & \\lambda \\end{pmatrix}\\).</li></ol>
           <p>Chaque vecteur propre indépendant ouvre un bloc ; la taille des blocs vient des chaînes \\(v \\to u \\to 0\\).</p>`,
          'Valeur propre λ de multiplicité 3 avec \\(\\dim E_\\lambda = 1\\). Taille de l\'unique bloc de Jordan ?', [Nn('\\text{taille}', 3, '')],
          'Un seul vecteur propre, donc un seul bloc, qui couvre toute la multiplicité : 3×3.')
      ] },
      expm: { title: 'L\'exponentielle de matrice', meth: '\\(e^A = \\sum A^k/k!\\) ; diagonale : exponentielle des coefficients ; \\(A = PDP^{-1} \\Rightarrow e^A = Pe^DP^{-1}\\) ; bloc de Jordan \\(\\lambda I + N\\) avec \\(N^2 = 0\\) : \\(e^{t(\\lambda I + N)} = e^{\\lambda t}(I + tN)\\) ; \\(X\' = AX\\) a pour solution \\(e^{tA}X_0\\).', steps: [
        S('Réduire d\'abord, exponentier ensuite',
          'Si \\(N^2 = 0\\), que vaut \\(e^N\\) ?', [Ch('réponse', [['i', '\\(I + N\\)'], ['e', '\\(eN\\)'], ['0', '\\(0\\)']], 'i')],
          `<p>L'exponentielle se définit par la série \\(e^A = I + A + \\frac{A^2}{2!} + \\dots\\). On ne la calcule jamais directement : on réduit A.</p>
           <ul><li>Diagonale : \\(e^D\\) a pour coefficients \\(e^{d_i}\\).</li><li>\\(A = PDP^{-1}\\) : \\(e^A = Pe^DP^{-1}\\).</li><li>Nilpotente (\\(N^k = 0\\)) : la série s'arrête. Si λI et N commutent, \\(e^{\\lambda I + N} = e^\\lambda e^N\\).</li></ul>
           <p>Usage : le système différentiel \\(X' = AX\\) a pour solution \\(X(t) = e^{tA}X(0)\\).</p>`,
          'D = diag(0, ln 3). Second coefficient diagonal de \\(e^D\\) ?', [Nn('(e^D)_{22}', 3, '')],
          '\\(e^{\\ln 3} = 3\\) (et le premier vaut \\(e^0 = 1\\)).')
      ] },
      isom: { title: 'Matrices orthogonales et isométries', meth: 'orthogonale : \\({}^tAA = I\\) (colonnes orthonormées), \\(A^{-1} = {}^tA\\), \\(\\det A = \\pm 1\\) ; dans le plan : rotation (det 1) \\(\\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}\\) ou symétrie (det −1).', steps: [
        S('Conserver les longueurs',
          'L\'inverse d\'une matrice orthogonale est :', [Ch('réponse', [['t', 'sa transposée'], ['m', 'son opposée'], ['s', 'elle-même toujours']], 't')],
          `<p>Une isométrie conserve les longueurs (et les angles). Sa matrice dans une base orthonormée est <b>orthogonale</b> : ses colonnes sont unitaires et deux à deux orthogonales, ce qui s'écrit \\({}^tAA = I\\). Donc \\(A^{-1} = {}^tA\\) et \\(\\det A = \\pm 1\\).</p>
           <ul><li>Dans le plan, det = 1 : rotation d'angle θ, de trace \\(2\\cos\\theta\\).</li><li>det = −1 : symétrie orthogonale par rapport à une droite.</li><li>Dans l'espace, det = 1 : rotation autour d'un axe (vecteur propre de valeur propre 1), avec \\(\\mathrm{tr} A = 1 + 2\\cos\\theta\\).</li></ul>`,
          'Rotation de l\'espace de trace 1. Angle θ, en degrés ?', [Nn('\\theta', 90, '')],
          '\\(1 + 2\\cos\\theta = 1\\) donc \\(\\cos\\theta = 0\\) : θ = 90°.')
      ] }
    };
    return L;
  };
})();
