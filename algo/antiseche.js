/* =====================================================================
   Onglet « Antisèche » de l'algo : la feuille A4 recto verso autorisée au DS 1 (chapitres 1 à 4).
   Contenu et styles de la feuille ; la vue (vAnti) est dans index.html. Chaque valeur piège et chaque
   modèle de code ont été vérifiés dans Python. Le PDF (antiseche-ds1.pdf) est la même feuille imprimée :
   le régénérer si le contenu change (impression de l'onglet en A4, marges 5 mm, 2 pages).
   ===================================================================== */
window.ALGO_ANTI = {
  css: String.raw`/* Feuille scopée sous .anti ; couleurs prises dans les jetons de la page (violet de l'algo), forcées en clair à l'impression */
.anti{--a-paper:var(--sheet);--a-ink:var(--ink);--a-muted:var(--ink-2);--a-rule:var(--rule-strong);--a-accent:var(--algo);--a-accent-ink:#fff;--a-accent-soft:var(--algo-soft);
  --a-warn:var(--bad);--a-warn-soft:var(--bad-soft);--a-ok:var(--ok);--a-code:var(--code-bg);
  --a-sans:"IBM Plex Sans Condensed","Arial Narrow","Roboto Condensed",Arial,sans-serif;--a-mono:"IBM Plex Mono","DejaVu Sans Mono",Menlo,Consolas,monospace;
  display:grid;gap:16px;font-family:var(--a-sans);color:var(--a-ink)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .anti{--a-accent-ink:#17121f}}
:root[data-theme="dark"] .anti{--a-accent-ink:#17121f}
.anti .sheet{background:var(--a-paper);border:1px solid var(--rule);border-radius:16px;box-shadow:var(--shadow);padding:16px 18px 18px;min-width:0}
.anti .face{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;border-bottom:2px solid var(--a-ink);padding-bottom:4px;margin-bottom:8px}
.anti .face b{font:700 15px/1.2 var(--a-sans);letter-spacing:.02em}
.anti .face span{font-size:12px;color:var(--a-muted)}
.anti .cols{column-width:300px;column-gap:18px;column-rule:1px solid var(--a-rule);font-size:13.5px;line-height:1.38}
.anti .blk{break-inside:avoid-column;margin:0 0 10px}
.anti .blk.split{break-inside:auto}
.anti h2{font:700 11.5px/1.2 var(--a-sans);text-transform:uppercase;letter-spacing:.07em;color:var(--a-accent-ink);background:var(--a-accent);padding:2px 6px;margin:0 0 4px;break-after:avoid}
.anti h3{font:700 12.5px/1.2 var(--a-sans);color:var(--a-accent);margin:6px 0 2px;break-after:avoid}
.anti p,.anti ul{margin:0 0 3px}
.anti ul{padding-left:14px}
.anti li{margin:0 0 1px}
.anti code,.anti pre{font-family:var(--a-mono);font-size:.9em}
.anti code{background:var(--a-code);padding:0 2px;border-radius:2px}
.anti pre{background:var(--a-code);border-left:2px solid var(--a-accent);margin:2px 0 4px;padding:3px 5px;line-height:1.3;white-space:pre;overflow-x:auto;break-inside:avoid}
.anti pre code{background:none;padding:0}
.anti .c{color:var(--a-muted);font-style:italic}
.anti .x{color:var(--a-warn);font-weight:600}
.anti .k{color:var(--a-ok);font-weight:600}
.anti table{border-collapse:collapse;width:100%;margin:2px 0 4px;font-variant-numeric:tabular-nums}
.anti td,.anti th{border-bottom:1px solid var(--a-rule);padding:1px 3px;vertical-align:top;text-align:left}
.anti th{font-weight:700;color:var(--a-muted);font-size:.9em}
.anti td:first-child{white-space:nowrap}
.anti .warn{background:var(--a-warn-soft);border-left:2px solid var(--a-warn);padding:2px 5px;margin:3px 0}
.anti .warn b:first-child{color:var(--a-warn)}
.anti .key{background:var(--a-accent-soft);border-left:2px solid var(--a-accent);padding:2px 5px;margin:3px 0}
.anti .tbl{overflow-x:auto}
@media (max-width:480px){.anti .cols{font-size:14px}.anti .sheet{padding:14px}}
/* Impression (bouton Imprimer) : seule la feuille, A4 recto verso, 3 colonnes par face */
@page{size:A4;margin:5mm}
@media print{
  body:has(#antiSheet){background:#fff}
  body:has(#antiSheet)>:not(#app),#app:has(#antiSheet)>:not(#antiSheet){display:none!important}
  #app:has(#antiSheet){padding:0!important;margin:0!important;max-width:none!important;display:block!important}
  .anti{--a-paper:#fff;--a-ink:#000;--a-muted:#4a4458;--a-rule:#c4bed0;--a-accent:#5b21b6;--a-accent-ink:#fff;--a-accent-soft:#efe8fc;--a-warn:#a3261b;--a-warn-soft:#f9e9e6;--a-ok:#1f6b45;--a-code:#f2f1f4;
    display:block;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .anti .sheet{border:0;border-radius:0;box-shadow:none;padding:0;break-after:page}
  .anti .sheet:last-child{break-after:auto}
  .anti .face{padding-bottom:1mm;margin-bottom:1.5mm;border-bottom-width:1.2pt}
  .anti .face b{font-size:9pt}
  .anti .face span{font-size:7pt}
  .anti .cols{column-count:3;column-width:auto;column-gap:3.2mm;font-size:6.95pt;line-height:1.26}
  .anti .blk{margin-bottom:1.6mm}
  .anti h2{font-size:6.8pt;padding:.3mm 1.2mm;margin-bottom:.8mm}
  .anti h3{font-size:6.9pt;margin:1mm 0 .3mm}
  .anti ul{padding-left:2.6mm}
  .anti pre{font-size:6.3pt;line-height:1.2;padding:.5mm 1mm;margin:.4mm 0 .9mm;overflow:visible}
  .anti code{font-size:6.35pt}
  .anti td,.anti th{padding:.15mm .6mm}
}`,
  html: String.raw`
  <!-- ============================ RECTO ============================ -->
  <section class="sheet" aria-label="Recto">
    <div class="face"><b>ALGO · DS 1 · RECTO · Python : ce que fait vraiment le langage</b><span>Ch. 1 à 4 · P. Rannou · CUPGE ESIR</span></div>
    <div class="cols">

      <div class="blk">
        <h2>Types et opérateurs</h2>
        <p><code>int</code> · <code>float</code> · <code>bool</code> (<code>True</code>/<code>False</code>, majuscule) · <code>str</code> · <code>list</code> · <code>tuple</code> · <code>dict</code> · <code>None</code></p>
        <div class="tbl"><table>
          <tr><td><code>/</code></td><td>toujours un float : <code>10 / 2</code> = <code>5.0</code></td></tr>
          <tr><td><code>//</code></td><td>quotient, arrondi <b>vers le bas</b> : <code>13 // 2</code> = 6, <code>-7 // 2</code> = <b>−4</b>, <code>7 // 2.0</code> = <code>3.0</code> (float si un float)</td></tr>
          <tr><td><code>%</code></td><td>reste : <code>13 % 2</code> = 1, <code>-7 % 2</code> = 1, <code>17 % 5</code> = 2</td></tr>
          <tr><td><code>**</code></td><td>puissance : <code>2 ** 10</code> = 1024, <code>2 ** -1</code> = <code>0.5</code></td></tr>
          <tr><td>str</td><td><code>'Le' + 'chat'</code> = <code>'Lechat'</code>, <code>3 * 'ab'</code> = <code>'ababab'</code>, <code>'ab' * 0</code> = <code>''</code></td></tr>
          <tr><td>list</td><td><code>[1, 2] * 2</code> = <code>[1, 2, 1, 2]</code>, <code>[1] + [2]</code> = <code>[1, 2]</code></td></tr>
        </table></div>
        <ul>
          <li><code>n % 2 == 0</code> : n pair · <code>n % 10</code> : dernier chiffre · <code>n // 10</code> : enlève le dernier chiffre · <code>a % b == 0</code> : b divise a.</li>
          <li><code>int(5.6)</code> = 5, <code>int(-5.6)</code> = −5 (tronque) · <code>int('35')</code> = 35 · <code>int('3.5')</code> → <span class="x">ValueError</span> · <code>float(3)</code> = <code>3.0</code> · <code>str(9.64)</code> = <code>'9.64'</code> · <code>round(2.5)</code> = 2, <code>round(3.5)</code> = 4 (vers le pair).</li>
          <li><code>str(4 + 5)</code> = <code>'9'</code> mais <code>str(4) + str(5)</code> = <code>'45'</code>. Évaluer de l'intérieur vers l'extérieur, en notant le type à chaque étape.</li>
          <li>Logique : <code>and</code>, <code>or</code>, <code>not</code> ; <code>False and 1/0</code> → <code>False</code> sans erreur (court-circuit) · <code>True + True</code> = 2 · <code>1 == 1.0</code> → True.</li>
          <li>Faux dans un <code>if</code> : <code>0</code>, <code>0.0</code>, <code>''</code>, <code>[]</code>, <code>{}</code>, <code>None</code>. Mais <code>bool('0')</code> = True.</li>
          <li>Chaînes comparées comme au dictionnaire, lettre par lettre, chiffres &lt; MAJUSCULES &lt; minuscules : <code>'10' &lt; '9'</code> True, <code>'Z' &lt; 'a'</code> True, <code>'zebre' &lt; 'lion'</code> False.</li>
        </ul>
        <div class="warn"><b>Float :</b> <code>0.1 + 0.2 == 0.3</code> → False. Jamais <code>==</code> entre floats : <code>abs(a - b) &lt; 1e-9</code>.</div>
      </div>

      <div class="blk">
        <h2>QCM : les pièges qui tombent</h2>
        <div class="tbl"><table>
          <tr><td><code>'3' + 4</code></td><td><span class="x">TypeError</span></td></tr>
          <tr><td><code>'3' * 4</code></td><td><code>'3333'</code></td></tr>
          <tr><td><code>'3' == 3</code></td><td><code>False</code> (pas d'erreur)</td></tr>
          <tr><td><code>'3' &lt; 4</code></td><td><span class="x">TypeError</span></td></tr>
          <tr><td><code>t1[t2[i]]</code></td><td>calculer <code>t2[i]</code> d'abord, puis l'indice dans t1 (<span class="x">IndexError</span> s'il est ≥ <code>len(t1)</code>)</td></tr>
          <tr><td><code>f(x)</code> sans return</td><td><code>None</code></td></tr>
          <tr><td><code>t = t.append(x)</code></td><td>t vaut <code>None</code></td></tr>
          <tr><td><code>t.sort()</code></td><td>trie t sur place, renvoie <code>None</code> ; <code>sorted(t)</code> renvoie une nouvelle liste</td></tr>
          <tr><td><code>print(1, 'a', 2.0)</code></td><td><code>1 a 2.0</code> (un espace entre, pas de guillemets)</td></tr>
          <tr><td><code>d = {'b': 1, 'a': 5}</code></td><td><code>max(d)</code> = <code>'b'</code> (les <b>clés</b>), <code>5 in d</code> → False</td></tr>
          <tr><td><code>'ch' in 'chat'</code></td><td>True (sous-chaîne) ; <code>len('')</code> = 0</td></tr>
        </table></div>
        <div class="key"><b>Répondre ou pas ?</b> Barème supposé +1 / −0,5 / 0 (lire la consigne). Au hasard parmi 4 : ¼ − ¾ × 0,5 = <b>−0,125</b> → s'abstenir. Hésitation entre 2 : ½ − ½ × 0,5 = <b>+0,25</b> → répondre.</div>
      </div>

      <div class="blk">
        <h2>Les erreurs et leur nom</h2>
        <div class="tbl"><table>
          <tr><td><span class="x">TypeError</span></td><td>types incompatibles : <code>'3' + 4</code>, <code>s[0] = 'x'</code> sur une chaîne ou un tuple, <code>''.join([1, 2])</code></td></tr>
          <tr><td><span class="x">NameError</span></td><td>variable inconnue : faute de frappe, variable locale utilisée hors de la fonction</td></tr>
          <tr><td><span class="x">IndexError</span></td><td><code>t[len(t)]</code>, indice trop grand (une tranche, elle, ne plante jamais)</td></tr>
          <tr><td><span class="x">KeyError</span></td><td><code>d[c]</code> avec c absent du dictionnaire</td></tr>
          <tr><td><span class="x">ValueError</span></td><td><code>int('3.5')</code>, <code>t.remove(x)</code> ou <code>t.index(x)</code> avec x absent</td></tr>
          <tr><td><span class="x">ZeroDivisionError</span></td><td><code>x / 0</code>, <code>x // 0</code>, <code>x % 0</code></td></tr>
          <tr><td><span class="x">SyntaxError</span></td><td>« : » oublié, <code>=</code> au lieu de <code>==</code> dans un if · <b>IndentationError</b> : mauvais décalage</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Boucles et range</h2>
        <ul>
          <li><code>range(n)</code> → 0 … n−1 · <code>range(a, b)</code> → a … <b>b−1</b> (b − a tours) · <code>range(a, b, p)</code> : pas p · <code>range(5, 0, -1)</code> → 5 4 3 2 1 · <code>range(0)</code>, <code>range(5, 2)</code> : vides.</li>
          <li><code>for x in t</code> : les <b>valeurs</b> · <code>for i in range(len(t))</code> : les <b>indices</b> · <code>for i, x in enumerate(t)</code> : les deux. Jamais <code>t[x]</code> avec une valeur.</li>
          <li>Comparer <code>t[i]</code> et <code>t[i + 1]</code> : <code>range(len(t) - 1)</code>.</li>
          <li><code>while cond:</code> répète tant que cond est vraie ; le corps doit finir par la rendre fausse (sinon boucle infinie : <code>while n % 2 == 0: n = n // 2</code> avec n = 0).</li>
          <li><code>break</code> sort de la boucle, <code>return</code> sort de la fonction.</li>
          <li><code>input()</code> renvoie une <b>chaîne</b> : <code>n = int(input())</code>.</li>
        </ul>
        <h3>Suivre un programme à la main</h3>
        <p>Une colonne par variable, une ligne par tour :</p>
<pre><code>s = 0                    i | s
for i in range(1, 4):    - | 0
    s = s + i * i        1 | 1
print(s)                 2 | 5
                         3 | 14  → 14</code></pre>
        <p>Échange : <code>c = a</code> ; <code>a = b</code> ; <code>b = c</code> (ou <code>a, b = b, a</code>). <code>a = b</code> puis <code>b = a</code> perd l'ancienne valeur de a. <code>b = a</code> copie la valeur du moment : changer a ensuite ne change pas b (pour un int).</p>
      </div>

      <div class="blk">
        <h2>Fonctions et portée</h2>
<pre><code>def perimetre(rayon):
    """Périmètre d'un cercle (rayon ≥ 0)."""
    p = 2 * 3.14 * rayon
    return p

peri = perimetre(5)   <span class="c"># appel</span></code></pre>
        <ul>
          <li><code>return</code> renvoie la valeur <b>et arrête</b> la fonction. Sans <code>return</code> : <code>None</code>.</li>
          <li><code>print</code> affiche mais ne renvoie rien. « Écrire une fonction qui renvoie… » : <code>return</code>, aucun <code>print</code>.</li>
          <li>Paramètres et variables créées dans la fonction sont <b>locales</b> : inconnues dehors (NameError). Pas de variable globale dans une fonction.</li>
          <li>Un int, str ou tuple modifié dans la fonction ne change pas chez l'appelant. Une <b>liste</b> modifiée avec <code>t.append(…)</code> ou <code>t[i] = …</code> change chez l'appelant (même liste) ; <code>t = t + [x]</code> crée une nouvelle liste locale.</li>
          <li><code>return a, b</code> renvoie un tuple : <code>q, r = division(17, 5)</code>.</li>
        </ul>
        <div class="warn"><b>return dans la boucle :</b></div>
<pre><code>def contient(t, x):
    for e in t:
        if e == x:
            return True
        <span class="x">else:</span>
            <span class="x">return False</span> <span class="c"># FAUX</span>
<span class="c"># s'arrête au 1er élément ! BON :</span>
<span class="c"># return False APRÈS la boucle</span></code></pre>
      </div>

      <div class="blk">
        <h2>Listes (tableaux)</h2>
        <p>Avec <code>t = [10, 20, 30, 40, 50]</code> :</p>
        <div class="tbl"><table>
          <tr><td><code>t[0]</code> = 10</td><td><code>t[-1]</code> = 50 (dernier, = <code>t[len(t) - 1]</code>)</td></tr>
          <tr><td><code>t[1:3]</code> = <code>[20, 30]</code></td><td>indices 1 à 2 : la borne de fin est exclue</td></tr>
          <tr><td><code>t[:2]</code> = <code>[10, 20]</code></td><td><code>t[-2:]</code> = <code>[40, 50]</code></td></tr>
          <tr><td><code>t[::2]</code> = <code>[10, 30, 50]</code></td><td><code>t[::-1]</code> = <code>[50, 40, 30, 20, 10]</code></td></tr>
          <tr><td><code>t[10:]</code> = <code>[]</code></td><td><code>t[5]</code> → <span class="x">IndexError</span></td></tr>
        </table></div>
        <ul>
          <li>Créer : <code>[]</code> · <code>n * [0]</code> · <code>list(range(5))</code> · <code>[i ** 2 for i in range(n)]</code> · <code>[x for x in t if x &gt; 0]</code>.</li>
          <li>Modifient t et renvoient <code>None</code> : <code>t.append(x)</code> · <code>t.extend(u)</code> · <code>t.insert(i, x)</code> · <code>t.remove(x)</code> (1<sup>re</sup> occurrence) · <code>del t[i]</code> · <code>t.sort()</code> · <code>t.reverse()</code>.</li>
          <li><code>t.pop()</code> enlève et <b>renvoie</b> le dernier ; <code>t.pop(i)</code> celui d'indice i.</li>
          <li>Renvoient sans modifier : <code>len(t)</code> · <code>x in t</code> · <code>t.index(x)</code> · <code>t.count(x)</code> · <code>t1 + t2</code> · <code>t[a:b]</code> · <code>sorted(t)</code> · <code>sum</code>, <code>min</code>, <code>max</code> (si autorisés).</li>
          <li>Ne jamais supprimer pendant qu'on parcourt : construire une nouvelle liste.</li>
        </ul>
      </div>

      <div class="blk">
        <h2>Copies et références</h2>
        <ul>
          <li><code>y = x</code> : <b>même liste</b> (deux noms). Modifier y modifie x.</li>
          <li>Copier : <code>y = x[:]</code> ou <code>list(x)</code> ou <code>x.copy()</code>.</li>
          <li>Matrice : <code>[list(l) for l in m]</code> (<code>m[:]</code> ne copie que l'extérieur : les lignes restent partagées).</li>
          <li>Dictionnaire : <code>d2 = d1</code> partage, <code>d2 = dict(d1)</code> copie.</li>
        </ul>
        <div class="warn"><b>Piège :</b> <code>m = [[0] * 3] * 3</code> puis <code>m[0][0] = 1</code> → <code>[[1, 0, 0], [1, 0, 0], [1, 0, 0]]</code> (3 fois la même ligne). Écrire <code>[[0] * p for i in range(n)]</code>.</div>
      </div>

      <div class="blk">
        <h2>Matrices (listes de lignes)</h2>
        <p><code>m = [[1, 2, 3], [4, 5, 6]]</code> : <code>m[1][2]</code> = 6 (<b>ligne</b> puis colonne) · <code>m[1]</code> = <code>[4, 5, 6]</code> · <code>len(m)</code> = 2 lignes · <code>len(m[0])</code> = 3 colonnes.</p>
<pre><code>for i in range(len(m)):          <span class="c"># lignes</span>
    for j in range(len(m[0])):   <span class="c"># colonnes</span>
        ... m[i][j] ...</code></pre>
      </div>

      <div class="blk">
        <h2>Chaînes et tuples</h2>
        <ul>
          <li>Comme une liste de lettres : <code>s[i]</code>, <code>s[a:b]</code>, <code>len(s)</code>, <code>for c in s</code>, <code>'ch' in s</code>. <code>'chat'[1:3]</code> = <code>'ha'</code> · <code>s[::-1]</code> renverse.</li>
          <li><b>Non modifiable</b> : <code>s[0] = 'x'</code> → TypeError. Pour modifier : <code>l = list(s)</code>, changer l, puis <code>s = ''.join(l)</code> ; ou reconstruire <code>r = r + c</code>.</li>
          <li><code>s.split()</code> coupe aux espaces · <code>s.split(',')</code> · <code>'-'.join(['a', 'b'])</code> = <code>'a-b'</code> (que des str) · <code>list('abc')</code> = <code>['a', 'b', 'c']</code>.</li>
          <li><code>s.upper()</code>, <code>s.lower()</code>, <code>s.strip()</code>, <code>s.replace(a, b)</code>, <code>s.count(c)</code> renvoient du neuf · <code>ord('a')</code> = 97, <code>chr(98)</code> = <code>'b'</code> · <code>'\n'</code> saut de ligne, <code>'\t'</code> tabulation.</li>
          <li>Tuple <code>(7, 2, 9)</code> non modifiable ; un seul élément : <code>(7,)</code>.</li>
        </ul>
      </div>

      <div class="blk">
        <h2>Dictionnaires (clé → valeur)</h2>
<pre><code>d = {"Julien": 18, "Virginie": 19}
d["Chloe"] = 21              <span class="c"># ajout</span>
d["Julien"] = d["Julien"] + 1
del d["Chloe"]               <span class="c"># suppression</span>
len(d), "Julien" in d        <span class="c"># 2 True</span>
d.get("Paul", 0)             <span class="c"># 0 si absent</span>
for c in d:                  <span class="c"># les CLÉS</span>
    print(c, d[c])
for c, v in d.items(): ...   <span class="c"># clé, valeur</span>
for v in d.values(): ...</code></pre>
        <ul>
          <li><code>in</code> teste les <b>clés</b>, pas les valeurs · <code>list(d)</code> = liste des clés · <code>d[c]</code> avec c absent → KeyError : tester <code>c in d</code> d'abord.</li>
          <li>Clés non modifiables : int, str, tuple (<b>pas</b> list). Accès, ajout et <code>in</code> en O(1).</li>
        </ul>
        <div class="key"><b>Le schéma à connaître, compter :</b> <code>if x in d: d[x] = d[x] + 1</code> sinon <code>d[x] = 1</code>. Regrouper : <code>d[c].append(x)</code> sinon <code>d[c] = [x]</code>.</div>
      </div>

    </div>
  </section>

  <!-- ============================ VERSO ============================ -->
  <section class="sheet" aria-label="Verso">
    <div class="face"><b>ALGO · DS 1 · VERSO · Complexité, méthode et modèles de code</b><span>Format de l'an dernier : QCM, min/max, fusion, suite, dictionnaire, complexité</span></div>
    <div class="cols">

      <div class="blk">
        <h2>Complexité : les règles</h2>
        <ul>
          <li>Compter les opérations élémentaires (affectation, calcul, comparaison) en fonction de la taille n, dans le <b>pire cas</b>. Garder le terme dominant, sans constante : 3n² + 5n + 2 → <b>O(n²)</b>.</li>
          <li>Boucles <b>imbriquées</b> : on multiplie. Boucles <b>successives</b> : on additionne, donc on garde la plus grosse (O(n) + O(n) = O(n)).</li>
          <li>Boucle d'un nombre de tours <b>fixe</b> (100, 10) : O(1).</li>
          <li><code>for j in range(i)</code> dans <code>for i in range(n)</code> : 0 + 1 + … + (n−1) = n(n−1)/2 → O(n²). Rappel : 1 + 2 + … + n = n(n+1)/2.</li>
          <li>n divisé par 2 à chaque tour (<code>while n &gt; 0: n = n // 2</code>, dichotomie) : O(log n), au plus ⌊log₂ n⌋ + 1 tours. 2¹⁰ = 1024 ≈ 10³, 2²⁰ ≈ 10⁶ : 10 tours pour 1 000, 20 pour un million.</li>
          <li>Une fonction appelée dans une boucle compte avec son propre coût : <code>u(k)</code> coûte k, l'appeler pour k = 0 … n fait O(n²).</li>
          <li>O(1) &lt; O(log n) &lt; O(n) &lt; O(n log n) &lt; O(n²) &lt; O(n³) &lt; O(2ⁿ).</li>
        </ul>
        <div class="tbl"><table>
          <tr><th>Coût</th><th>Opérations</th></tr>
          <tr><td>O(1)</td><td><code>t[i]</code>, <code>t[i] = x</code>, <code>len(t)</code>, <code>t.append(x)</code>, <code>t.pop()</code>, <code>d[c]</code>, <code>d[c] = v</code>, <code>c in d</code>, calcul sur des nombres</td></tr>
          <tr><td>O(log n)</td><td>recherche dichotomique dans une liste <b>triée</b></td></tr>
          <tr><td>O(n)</td><td><code>x in t</code>, <code>t.count</code>, <code>t.index</code>, <code>t.remove</code>, <code>max</code>/<code>min</code>/<code>sum</code>, <code>t.insert(0, x)</code>, <code>t.pop(0)</code>, <code>del t[i]</code>, <code>t + u</code>, <code>t[a:b]</code>, copie, un parcours</td></tr>
          <tr><td>O(n log n)</td><td><code>sorted(t)</code>, <code>t.sort()</code></td></tr>
          <tr><td>O(n²)</td><td>deux boucles imbriquées, matrice n × n, tous les couples (i, j), un <code>x in t</code> <b>caché dans une boucle</b></td></tr>
        </table></div>
        <div class="key"><b>« Donner la complexité de ton programme » :</b> une phrase suffit. « Une boucle de n tours (n = len(t)), chaque tour en temps constant (accès, comparaison, append) : complexité O(n). » Fusion de t1 (n) et t2 (m) : O(n + m).</div>
      </div>

      <div class="blk">
        <h2>Méthode : écrire une fonction au DS</h2>
        <ul>
          <li>Recopier la <b>signature</b> demandée. Lire les contraintes : <code>max</code>, <code>min</code>, <code>sum</code>, <code>sorted</code>, <code>count</code> interdits ? renvoyer une <b>nouvelle</b> liste ou modifier t ?</li>
          <li><b>Accumulateur avant la boucle</b> (<code>s = 0</code>, <code>c = 0</code>, <code>res = []</code>, <code>d = {}</code>), sinon il repart de 0 à chaque tour.</li>
          <li><code>return</code> à la fin, <b>après</b> la boucle (indentation du <code>for</code>).</li>
          <li>Tester à la main sur l'exemple de l'énoncé et sur un cas limite : liste vide, un seul élément, valeurs négatives, égalités.</li>
          <li><code>:</code> après <code>def</code>, <code>if</code>, <code>elif</code>, <code>else</code>, <code>for</code>, <code>while</code> ; 4 espaces bien alignés ; <code>=</code> affecte, <code>==</code> compare.</li>
          <li><code>i = i + 1</code> s'écrit aussi <code>i += 1</code>.</li>
        </ul>
      </div>

      <div class="blk split">
        <h2>Modèles : tableaux</h2>
        <h3>Maximum (l'exo bateau)</h3>
<pre><code>def maximum(t):
    m = t[0]   <span class="c"># pas 0 : t peut être négatif</span>
    for x in t:
        if x &gt; m:
            m = x
    return m       <span class="c"># O(n)</span></code></pre>
        <h3>Indice du minimum</h3>
<pre><code>def indice_min(t):
    im = 0
    for i in range(len(t)):
        if t[i] &lt; t[im]:  <span class="c"># &lt; : le 1er</span>
            im = i         <span class="c"># &lt;= : le dernier</span>
    return im</code></pre>
        <h3>Existe / pour tout</h3>
<pre><code>def contient(t, x):
    for e in t:
        if e == x:
            return True
    return False         <span class="c"># après la boucle</span>

def est_trie(t):
    for i in range(len(t) - 1):
        if t[i] &gt; t[i + 1]:
            return False
    return True</code></pre>
        <h3>Filtrer dans une nouvelle liste</h3>
<pre><code>def pairs(t):
    res = []
    for x in t:
        if x % 2 == 0:
            res.append(x)
    return res</code></pre>
        <h3>Somme / compteur d'une matrice</h3>
<pre><code>def somme_mat(m):
    s = 0
    for i in range(len(m)):
        for j in range(len(m[0])):
            s = s + m[i][j]
    return s                <span class="c"># n × p tours</span></code></pre>
        <h3>Transposée</h3>
<pre><code>def transposee(m):
    n = len(m)
    p = len(m[0])
    res = [[0] * n for i in range(p)]
    for i in range(n):
        for j in range(p):
            res[j][i] = m[i][j]
    return res</code></pre>
        <h3>Renverser une chaîne</h3>
<pre><code>def renverse(s):
    r = ''
    for c in s:
        r = c + r      <span class="c"># 'chat' → 'tahc'</span>
    return r</code></pre>
      </div>

      <div class="blk">
        <h2>Fusionner deux tableaux triés</h2>
<pre><code>def fusion(t1, t2):
    res = []
    i = 0
    j = 0
    while i &lt; len(t1) and j &lt; len(t2):
        if t1[i] &lt;= t2[j]:
            res.append(t1[i])
            i = i + 1
        else:
            res.append(t2[j])
            j = j + 1
    while i &lt; len(t1):     <span class="c"># la fin de t1</span>
        res.append(t1[i])
        i = i + 1
    while j &lt; len(t2):     <span class="c"># la fin de t2</span>
        res.append(t2[j])
        j = j + 1
    return res</code></pre>
        <p><code>fusion([1, 4, 9], [2, 3, 10, 11])</code> = <code>[1, 2, 3, 4, 9, 10, 11]</code>. O(n + m) : chaque tour ajoute un élément. Pas de <code>sorted(t1 + t2)</code>.</p>
      </div>

      <div class="blk">
        <h2>Recherche dichotomique</h2>
<pre><code>def dicho(t, x):    <span class="c"># t TRIÉE</span>
    g = 0
    d = len(t) - 1
    while g &lt;= d:
        m = (g + d) // 2
        if t[m] == x:
            return m
        elif t[m] &lt; x:
            g = m + 1
        else:
            d = m - 1
    return -1       <span class="c"># absent ; O(log n)</span></code></pre>
      </div>

      <div class="blk split">
        <h2>Suites</h2>
        <h3>u₀ = 2, uₙ₊₁ = 3uₙ − 1</h3>
<pre><code>def u(n):
    v = 2               <span class="c"># u0 : u(0) = 2</span>
    for k in range(n):  <span class="c"># n tours</span>
        v = 3 * v - 1
    return v            <span class="c"># 2, 5, 14, 41… O(n)</span></code></pre>
        <ul>
          <li>Relation qui dépend du rang (uₙ₊₁ = uₙ + 2n + 1) : le rang est k, <code>v = v + 2 * k + 1</code>.</li>
          <li>Somme u₀ + … + uₙ : ajouter <code>s = s + v</code> dans la même boucle (attention au nombre de termes).</li>
        </ul>
        <h3>Deux termes (Fibonacci)</h3>
<pre><code>def fibo(n):        <span class="c"># 0, 1, 1, 2, 3, 5, 8…</span>
    a = 0
    b = 1
    for k in range(n):
        c = a + b
        a = b
        b = c
    return a</code></pre>
        <h3>Premier n tel que uₙ &gt; s : while</h3>
<pre><code>def premier_depasse(s):
    n = 0
    v = 2
    while v &lt;= s:
        v = 3 * v - 1
        n = n + 1
    return n</code></pre>
      </div>

      <div class="blk split">
        <h2>Dictionnaires, un cran plus dur</h2>
        <h3>Compter les occurrences</h3>
<pre><code>def occurrences(t):
    d = {}
    for x in t:
        if x in d:
            d[x] = d[x] + 1
        else:
            d[x] = 1
    return d
<span class="c"># 'abca' → {'a': 2, 'b': 1, 'c': 1}</span></code></pre>
        <h3>Le plus fréquent (2<sup>e</sup> parcours)</h3>
<pre><code>def plus_frequent(t):
    d = occurrences(t)
    best = t[0]
    for c in d:
        if d[c] &gt; d[best]:
            best = c
    return best        <span class="c"># O(n) en tout</span></code></pre>
        <h3>Regrouper (valeur = liste)</h3>
<pre><code>def regrouper(mots):  <span class="c"># par 1re lettre</span>
    d = {}
    for m in mots:
        c = m[0]
        if c in d:
            d[c].append(m)
        else:
            d[c] = [m]
    return d</code></pre>
        <h3>Moyennes : deux dictionnaires</h3>
<pre><code>def moyennes(notes):  <span class="c"># [(nom, note)…]</span>
    som = {}
    nb = {}
    for (nom, n) in notes:
        if nom in som:
            som[nom] = som[nom] + n
            nb[nom] = nb[nom] + 1
        else:
            som[nom] = n
            nb[nom] = 1
    res = {}
    for nom in som:
        res[nom] = som[nom] / nb[nom]
    return res</code></pre>
        <div class="warn"><b>Coût caché :</b> un dictionnaire rend <code>c in d</code> en O(1) ; la même recherche dans une liste (<code>x in t</code>, <code>t.count(x)</code>) dans une boucle fait O(n²).</div>
      </div>

    </div>
  </section>
`
};
