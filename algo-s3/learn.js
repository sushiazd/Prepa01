/* =====================================================================
   Leçons « Comprendre » d'algorithmique S3 en Java (cours et TD de M. Rannou). Une leçon par compétence du
   parcours (clé = id de SK dans index.html) : « Devine d'abord », l'explication, une question sans enjeu.
   meth sert d'indice. H = { Ch, Nn, Ex, esc }.
   ===================================================================== */
(function () {
  'use strict';
  window.SITE_LEARN = function (H) {
    const { Ch, Nn } = H;
    const S = (h, gq, gi, body, aq, ai, why) => ({ h, guess: { q: gq, items: gi }, body, ask: { q: aq, items: ai, why } });
    const pre = s => `<pre style="background:var(--sheet-2);border:1px solid var(--line);border-radius:10px;padding:10px 12px;overflow-x:auto;font:14px/1.5 ui-monospace,Consolas,monospace">${s}</pre>`;
    const CPX = [['1', '\\(O(1)\\)'], ['log', '\\(O(\\log n)\\)'], ['n', '\\(O(n)\\)'], ['nlog', '\\(O(n\\log n)\\)'], ['n2', '\\(O(n^2)\\)'], ['exp', '\\(O(2^n)\\)']];
    const L = {
      /* =================== Java et objets =================== */
      trace: { title: 'Exécuter un programme à la main', meth: 'tableau des variables, une ligne par tour de boucle ; bornes : <code>&lt;</code> exclut la borne ; division entre <code>int</code> : entière ; <code>%</code> : reste.', steps: [
        S('Un tableau de variables, ligne par ligne',
          'Que vaut <code>7 / 2</code> en Java si les deux sont des <code>int</code> ?', [Ch('réponse', [['3', '3'], ['35', '3.5'], ['4', '4']], '3')],
          `<p>Pour savoir ce qu'affiche un programme, on le « joue » : un tableau avec une colonne par variable et une ligne par tour de boucle. On met à jour dans l'ordre exact des instructions.</p>
           <ul><li><code>for (int i = a; i &lt; b; i++)</code> : i prend les valeurs a, a + 1, …, b − 1 (b − a tours).</li><li>Entre deux <code>int</code>, <code>/</code> est la division entière et <code>%</code> le reste : <code>n % 10</code> est le dernier chiffre, <code>n / 10</code> le retire.</li><li><code>s += i</code> signifie <code>s = s + i</code>.</li></ul>`,
          'Combien de tours fait <code>for (int i = 3; i &lt; 10; i++)</code> ?', [Nn('\\text{tours}', 7, '')],
          'i prend les valeurs 3 à 9 : 10 − 3 = 7 tours.')
      ] },
      objets: { title: 'Objets et références', meth: '<code>new</code> crée un objet ; une variable objet contient une <b>référence</b> : <code>q = p</code> partage l\'objet ; <code>static</code> : un seul exemplaire pour toute la classe ; tout est passé par valeur (la valeur d\'un objet est sa référence).', steps: [
        S('Une variable objet est une flèche',
          'Après <code>Point q = p;</code>, modifier <code>q.x</code> modifie-t-il <code>p.x</code> ?', [Ch('réponse', [['o', 'oui, p et q désignent le même objet'], ['n', 'non, q est une copie']], 'o')],
          `<p>En Java, une variable de type objet ne contient pas l'objet mais une <b>référence</b> vers lui (une flèche). <code>q = p</code> copie la flèche : un seul objet, deux noms. Pour une vraie copie, il faut <code>new</code>.</p>
           <ul><li>Un attribut <code>static</code> appartient à la classe : tous les objets le partagent (un compteur d'instances, par exemple).</li><li>Les paramètres sont passés par valeur : une méthode ne peut pas changer un <code>int</code> de l'appelant, mais elle peut modifier l'objet ou le tableau dont elle reçoit la référence.</li></ul>`,
          'On crée 3 objets d\'une classe dont le constructeur fait <code>nb++</code> sur un attribut <code>static int nb = 0</code>. Valeur de nb ?', [Nn('nb', 3, '')],
          'nb est partagé : chaque construction l\'incrémente, il vaut 3.')
      ] },
      tableaux: { title: 'Tableaux, ArrayList et HashMap', meth: 'tableau : taille fixe, <code>t.length</code> ; ArrayList : <code>add(v)</code>, <code>add(i, v)</code> décale, <code>remove(i)</code> décale, <code>get</code>, <code>set</code>, <code>size()</code> ; HashMap : <code>put</code> remplace, <code>getOrDefault</code>.', steps: [
        S('Trois façons de ranger des données',
          'Après <code>l.add(1, x)</code> sur une ArrayList, l\'ancien élément d\'indice 1 :', [Ch('réponse', [['d', 'passe à l\'indice 2'], ['e', 'est écrasé'], ['r', 'est supprimé']], 'd')],
          `<ul><li><b>Tableau</b> <code>int[]</code> : taille fixée à la création, indices de 0 à <code>length − 1</code>, accès en \\(O(1)\\).</li><li><b>ArrayList</b> : taille variable. <code>add(v)</code> ajoute à la fin ; <code>add(i, v)</code> insère et décale la suite vers la droite ; <code>remove(i)</code> retire et décale vers la gauche ; <code>set(i, v)</code> remplace sans décaler.</li><li><b>HashMap</b> : associe des clés à des valeurs. <code>put(k, v)</code> sur une clé existante remplace la valeur ; <code>getOrDefault(k, 0)</code> évite le <code>null</code>.</li></ul>`,
          'Liste [5, 8, 2]. Après <code>remove(0)</code>, que vaut <code>get(0)</code> ?', [Nn('get(0)', 8, '')],
          'On retire 5, tout se décale : la liste devient [8, 2].')
      ] },
      /* =================== Complexité et récursivité =================== */
      complex: { title: 'Compter les opérations', meth: 'une boucle de n tours : \\(O(n)\\) ; deux imbriquées : \\(O(n^2)\\) ; variable doublée ou divisée par 2 : \\(O(\\log n)\\) ; nombre de tours constant : \\(O(1)\\).', steps: [
        S('L\'ordre de grandeur quand n devient grand',
          'Une boucle où i double à chaque tour (<code>i *= 2</code>) jusqu\'à n fait environ :', [Ch('réponse', [['log', '\\(\\log_2 n\\) tours'], ['n', 'n tours'], ['n2', 'n/2 tours']], 'log')],
          `<p>La complexité compte le nombre d'opérations élémentaires en fonction de la taille n des données, à une constante près. On ne garde que le terme dominant : \\(3n^2 + 5n\\) est en \\(O(n^2)\\).</p>
           <ul><li>Boucles successives : on additionne ; boucles imbriquées : on multiplie.</li><li>Variable multipliée ou divisée par 2 : \\(\\log_2 n\\) tours.</li><li>Échelle : \\(O(1) < O(\\log n) < O(n) < O(n\\log n) < O(n^2) < O(2^n)\\).</li></ul>`,
          'Complexité de deux boucles imbriquées, chacune de 0 à n ?', [Ch('réponse', CPX, 'n2')],
          'n tours de la boucle externe, chacun avec n tours internes : \\(n^2\\) opérations.')
      ] },
      recur: { title: 'La récursivité', meth: 'un cas de base qui s\'arrête, un appel sur un problème plus petit ; pour l\'exécuter : on remonte depuis le cas de base ; complexité : équation de récurrence.', steps: [
        S('Une fonction qui s\'appelle elle-même',
          'Sans cas de base, une fonction récursive :', [Ch('réponse', [['b', 'ne s\'arrête pas (StackOverflowError)'], ['z', 'renvoie 0'], ['u', 'renvoie 1']], 'b')],
          `<p>Une fonction récursive se rappelle sur un problème plus petit, jusqu'à un <b>cas de base</b> traité directement. Chaque appel en attente occupe la pile d'appels.</p>
           <p>Pour calculer à la main \\(f(n)\\), le plus sûr est de remonter : \\(f(0)\\), puis \\(f(1)\\), \\(f(2)\\)… Pour la complexité, on écrit la récurrence : \\(T(n) = T(n - 1) + O(1)\\) donne \\(O(n)\\) ; deux appels par niveau comme Fibonacci naïf donnent un coût exponentiel, car les mêmes valeurs sont recalculées.</p>`,
          '<code>f(0) = 1</code> et <code>f(n) = 2 * f(n - 1)</code>. Que vaut f(5) ?', [Nn('f(5)', 32, '')],
          'f(1) = 2, f(2) = 4, f(3) = 8, f(4) = 16, f(5) = 32 : \\(f(n) = 2^n\\).')
      ] },
      dpr: { title: 'Diviser pour régner', meth: 'couper en sous-problèmes indépendants (souvent deux moitiés), les résoudre récursivement, combiner ; dichotomie \\(T(n) = T(n/2) + O(1)\\) : \\(O(\\log n)\\) ; tri fusion \\(2T(n/2) + O(n)\\) : \\(O(n\\log n)\\).', steps: [
        S('Couper en deux, encore et encore',
          'Combien de comparaisons au plus pour une recherche dichotomique dans 1000 éléments triés ?', [Ch('réponse', [['10', 'environ 10'], ['500', 'environ 500'], ['1000', 'environ 1000']], '10')],
          `<p>Diviser pour régner : on découpe le problème en sous-problèmes <b>indépendants</b> plus petits, on les résout récursivement, puis on combine.</p>
           <ul><li><b>Dichotomie</b> : on compare au milieu et on garde une moitié ; \\(\\log_2 n\\) étapes (\\(2^{10} = 1024\\)).</li><li><b>Tri fusion</b> : trier chaque moitié, puis fusionner deux listes triées en comparant leurs têtes (au plus n − 1 comparaisons) ; \\(\\log_2 n\\) niveaux de fusion en \\(O(n)\\) : \\(O(n\\log n)\\).</li><li>Exponentiation rapide, algorithme d'Estrin, plus proche paire, FFT suivent le même schéma.</li></ul>`,
          'Tableau trié de 15 cases, indices 0 à 14, <code>mil = (deb + fin) / 2</code>. Premier indice examiné ?', [Nn('mil', 7, '')],
          '(0 + 14) / 2 = 7 : on compare d\'abord la case du milieu.')
      ] },
      /* =================== Gloutons et programmation dynamique =================== */
      glouton: { title: 'Les algorithmes gloutons', meth: 'à chaque étape, le choix qui semble le meilleur sur le moment, jamais remis en cause ; exact pour certains problèmes (euros, stations), faux en général : chercher un contre-exemple.', steps: [
        S('Le meilleur choix immédiat',
          'Système de pièces [6, 4, 1], montant 8. Combien de pièces rend le glouton ?', [Ch('réponse', [['3', '3 (6 + 1 + 1)'], ['2', '2 (4 + 4)']], '3')],
          `<p>Un algorithme glouton construit sa solution pas à pas en prenant à chaque fois le choix localement optimal, sans revenir en arrière. Il est rapide, mais pas toujours optimal.</p>
           <ul><li>Rendu de monnaie en euros : prendre la plus grosse pièce possible est optimal (système canonique).</li><li>Avec [6, 4, 1] et 8 : le glouton prend 6 + 1 + 1 (3 pièces) alors que 4 + 4 en utilise 2.</li><li>Stations de recharge : aller à la station atteignable la plus lointaine est optimal (on le montre par un argument d'échange).</li></ul>`,
          'Système euro (en centimes). Nombre de pièces rendues par le glouton pour 68 centimes ?', [Nn('\\text{pièces}', 5, '')],
          '50 + 10 + 5 + 2 + 1 = 68 : 5 pièces, et c\'est optimal pour l\'euro.')
      ] },
      dyn: { title: 'La programmation dynamique', meth: 'équation récursive sur des sous-problèmes qui se répètent ; on stocke chaque résultat dans un tableau rempli du plus petit au plus grand ; rendu de monnaie : \\(\\mathrm{valOpt}(x) = 1 + \\min_{c_i \\le x}\\mathrm{valOpt}(x - c_i)\\).', steps: [
        S('Ne jamais calculer deux fois la même chose',
          'Différence avec diviser pour régner :', [Ch('réponse', [['c', 'les sous-problèmes se chevauchent, on mémorise leurs résultats'], ['i', 'les sous-problèmes sont indépendants'], ['g', 'on fait un seul choix par étape']], 'c')],
          `<p>Quand une récursion recalcule sans cesse les mêmes sous-problèmes (Fibonacci naïf, rendu de monnaie), on stocke chaque résultat la première fois.</p>
           <ol><li>Trouver l'équation récursive (ce que vaut le problème en fonction de plus petits).</li><li>Fixer les cas de base.</li><li>Remplir un tableau dans un ordre où chaque case n'utilise que des cases déjà remplies.</li></ol>
           <p>Rendu de monnaie optimal : \\(\\mathrm{valOpt}(0) = 0\\) et \\(\\mathrm{valOpt}(x) = 1 + \\min\\) sur les pièces \\(c_i \\le x\\) de \\(\\mathrm{valOpt}(x - c_i)\\). Coût \\(O(x \\times m)\\).</p>`,
          'Pièces [6, 4, 1]. Valeur de valOpt(8) ?', [Nn('\\mathrm{valOpt}(8)', 2, '')],
          'valOpt(8) = 1 + min(valOpt(2), valOpt(4), valOpt(7)) = 1 + min(2, 1, 2) = 2 (4 + 4), mieux que le glouton.')
      ] },
      edit: { title: 'La distance d\'édition', meth: '\\(D[i][0] = i\\), \\(D[0][j] = j\\) ; \\(D[i][j] = \\min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + [x_i \\neq y_j])\\) ; réponse en bas à droite.', steps: [
        S('Un tableau de préfixes',
          'Que vaut \\(d(\\text{chat}, \\varepsilon)\\) (mot vide) ?', [Ch('réponse', [['4', '4'], ['0', '0'], ['1', '1']], '4')],
          `<p>La distance d'édition entre deux mots est le nombre minimal de suppressions, insertions et substitutions pour passer de l'un à l'autre.</p>
           <ul><li>Cas de base : passer d'un mot de i lettres au mot vide coûte i suppressions.</li><li>Si les dernières lettres sont égales : \\(d(ua, va) = d(u, v)\\).</li><li>Sinon : \\(1 + \\min\\) des trois possibilités (supprimer, insérer, substituer).</li></ul>
           <p>On remplit le tableau \\(D[i][j]\\) (préfixes de longueur i et j) ligne par ligne ; la réponse est la dernière case. Complexité \\(O(|x| \\times |y|)\\).</p>`,
          'Distance d\'édition entre « chat » et « chats » ?', [Nn('d', 1, '')],
          'Une seule insertion (le s final).')
      ] },
      /* =================== Structures de données =================== */
      pile: { title: 'Piles et files', meth: 'pile = LIFO (dernier entré, premier sorti) : <code>empile</code>, <code>depile</code> au sommet ; file = FIFO : <code>enfile</code> en queue, <code>defile</code> en tête ; avec une ArrayList, la pile travaille en fin de liste.', steps: [
        S('L\'ordre de sortie',
          'On empile 1, 2, 3 puis on dépile une fois. Quelle valeur sort ?', [Ch('réponse', [['3', '3'], ['1', '1'], ['2', '2']], '3')],
          `<ul><li><b>Pile</b> (LIFO, comme une pile d'assiettes) : on ajoute et on retire au sommet. Usages : appels récursifs, vérification de parenthèses, annuler.</li><li><b>File</b> (FIFO, comme une file d'attente) : on ajoute en queue, on retire en tête.</li></ul>
           <p>Implémentation : une pile avec une ArrayList ajoute et retire <b>en fin</b> de liste (\\(O(1)\\)). Une file avec deux ArrayList (arrivée, départ) ne transvase l'arrivée dans le départ que quand le départ est vide.</p>`,
          'On enfile 4, 7, 9 dans une file vide, puis on défile une fois. Valeur obtenue ?', [Nn('\\text{valeur}', 4, '')],
          'File : premier entré, premier sorti, c\'est 4.')
      ] },
      abr: { title: 'Les arbres binaires de recherche', meth: 'à chaque nœud : clés du sous-arbre gauche < clé < clés du sous-arbre droit ; insertion et recherche en descendant depuis la racine ; parcours infixe = clés triées ; coût \\(O(h)\\).', steps: [
        S('Un arbre rangé',
          'Le parcours infixe d\'un ABR donne les clés :', [Ch('réponse', [['t', 'dans l\'ordre croissant'], ['i', 'dans l\'ordre d\'insertion'], ['d', 'dans l\'ordre décroissant']], 't')],
          `<p>Dans un ABR, chaque nœud a des clés plus petites à gauche et plus grandes à droite. Insérer : on part de la racine, on descend à gauche ou à droite selon la comparaison, jusqu'à une place vide.</p>
           <ul><li>Recherche et insertion coûtent la hauteur h : \\(O(\\log n)\\) si l'arbre est équilibré, \\(O(n)\\) si les clés arrivent triées (arbre-peigne).</li><li>Maximum : on suit les fils droits ; minimum : les fils gauches.</li><li>Supprimer un nœud à deux fils : le remplacer par le plus grand de son sous-arbre gauche (ou le plus petit du droit).</li></ul>`,
          'On insère 4, 5, 1, 9, 3, 6 dans un ABR vide (TD 22). Profondeur de 6, la racine comptant 1 ?', [Nn('\\text{profondeur}', 4, '')],
          'Racine 4 ; 6 > 4 à droite (5) ; 6 > 5 à droite (9) ; 6 < 9 à gauche : profondeur 4.')
      ] },
      arbre: { title: 'Parcourir un arbre binaire', meth: 'préfixe : racine, gauche, droite ; infixe : gauche, racine, droite ; postfixe : gauche, droite, racine ; taille, hauteur, feuilles : récursivité sur les deux fils, 0 pour l\'arbre vide.', steps: [
        S('Quand traite-t-on la racine ?',
          'Dans un parcours postfixe, la racine est traitée :', [Ch('réponse', [['f', 'en dernier'], ['p', 'en premier'], ['m', 'au milieu']], 'f')],
          `<p>Les trois parcours en profondeur visitent récursivement le sous-arbre gauche puis le droit ; ils ne diffèrent que par le moment où l'on traite la racine : avant (préfixe), entre les deux (infixe), après (postfixe).</p>
           <p>Les calculs sur un arbre suivent le même schéma récursif :</p>` + pre('int taille() {\n    int t = 1;\n    if (filsGauche != null) t += filsGauche.taille();\n    if (filsDroit != null) t += filsDroit.taille();\n    return t;\n}') + `<p>Une feuille est un nœud sans aucun fils.</p>`,
          'Arbre : racine 1, fils gauche 2 (avec un fils gauche 4), fils droit 3. Premier élément du parcours infixe ?', [Nn('\\text{premier}', 4, '')],
          'Infixe : on descend tout à gauche avant de traiter quoi que ce soit : 4, 2, 1, 3.')
      ] }
    };
    return L;
  };
})();
