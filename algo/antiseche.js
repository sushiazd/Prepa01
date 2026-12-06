/* =====================================================================
   Onglet « Antisèche » de l'algo : la feuille A4 recto verso autorisée au CC1 (chapitres 1 à 4).
   Contenu et styles de la feuille ; la vue (vAnti) est dans index.html. Chaque valeur piège et chaque
   modèle de code ont été vérifiés dans Python. Le PDF (antiseche-cc1.pdf) est la même feuille imprimée :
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
.anti .nb{break-inside:avoid}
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
  .anti .cols{column-count:3;column-width:auto;column-gap:3.2mm;column-fill:auto;font-size:6.95pt;line-height:1.26}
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
    <div class="face"><b>ALGO · CC1 · RECTO · Lire du code Python : valeurs, pièges, complexité</b><span>Ch. 1 à 4 · P. Rannou</span></div>
    <div class="cols">


      <div class="blk">
        <h2>Lire un code</h2>
        <div class="key"><b>Méthode :</b> lire <b>de l'intérieur vers l'extérieur</b> en notant le type à chaque étape ; chercher l'<b>erreur cachée</b> (chaîne + entier, indice ou clé qui n'existe pas) ; si le programme s'arrête, donner le bon nom d'erreur.</div>
      </div>

      <div class="blk">
        <h2>Chaînes et nombres</h2>
        <p>Avec <code>x = '7'</code> (une chaîne) et <code>y = 3</code> (un entier) :</p>
        <div class="tbl"><table>
          <tr><td><code>print(x + y)</code></td><td><span class="x">Erreur (TypeError)</span></td></tr>
          <tr><td><code>print(x + str(y))</code></td><td><code>73</code> (deux str collées, affichées sans guillemets)</td></tr>
          <tr><td><code>print(int(x) + y)</code></td><td><code>10</code></td></tr>
          <tr><td><code>print(x * y)</code></td><td><code>777</code> (chaîne répétée 3 fois)</td></tr>
          <tr><td><code>x == 7</code></td><td><code>False</code>, <b>pas</b> d'erreur</td></tr>
          <tr><td><code>x &lt; 8</code></td><td><span class="x">TypeError</span> (on n'<b>ordonne</b> pas str et int)</td></tr>
          <tr><td><code>str(4 + 5)</code></td><td><code>'9'</code> ; <code>str(4) + str(5)</code> = <code>'45'</code></td></tr>
          <tr><td><code>int('3.5')</code></td><td><span class="x">ValueError</span> ; <code>int(3.9)</code> = 3 (tronque)</td></tr>
          <tr><td><code>float('3')</code></td><td><code>3.0</code> ; <code>3 * 'ab'</code> = <code>'ababab'</code></td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Indices imbriqués</h2>
<pre><code>t1 = [12, 17, 23, 31, 38]
t2 = [3, 0, 4, 1]</code></pre>
        <div class="tbl"><table>
          <tr><td><code>t1[t2[2]]</code></td><td><code>t2[2]</code> = 4, donc <code>t1[4]</code> = <b>38</b></td></tr>
          <tr><td><code>t1[t2[-1]]</code></td><td><code>t2[-1]</code> = 1 (dernier), donc <code>t1[1]</code> = <b>17</b></td></tr>
          <tr><td><code>t1[t2[0]]</code></td><td><code>t1[3]</code> = <b>31</b> ; leurres : 12 (= <code>t1[0]</code>), 3 (= l'indice)</td></tr>
          <tr><td>si <code>t2[i]</code> = 5</td><td><span class="x">IndexError</span> : t1 a 5 cases, indices 0 à 4</td></tr>
        </table></div>
        <p>Une seule liste : <code>t = [2, 0, 4, 1, 3]</code>, <code>t[t[0]]</code> = <code>t[2]</code> = <b>4</b>.</p>
      </div>

      <div class="blk">
        <h2>Nombres et booléens</h2>
        <div class="tbl"><table>
          <tr><td><code>12 / 4</code></td><td><code>3.0</code> : <code>/</code> donne toujours un float</td></tr>
          <tr><td><code>23 // 4</code></td><td><code>5</code> (quotient) ; <code>23 % 4</code> = <code>3</code> (reste : 23 = 4 × 5 + 3)</td></tr>
          <tr><td><code>-23 // 4</code></td><td><code>-6</code> : arrondi <b>vers le bas</b>, pas −5 ; <code>-7 % 2</code> = 1</td></tr>
          <tr><td><code>7 // 2.0</code></td><td><code>3.0</code> (float dès qu'il y a un float) ; <code>2 ** 10</code> = 1024</td></tr>
          <tr><td><code>5 &lt; 7 &lt; 6</code></td><td><code>False</code> : se lit <code>5 &lt; 7 and 7 &lt; 6</code></td></tr>
          <tr><td><code>True or False and False</code></td><td><code>True</code> : <code>and</code> passe avant <code>or</code></td></tr>
          <tr><td><code>0.1 + 0.2 == 0.3</code></td><td><code>False</code> ; <code>True + True</code> = 2</td></tr>
          <tr><td><code>'10' &lt; '9'</code></td><td><code>True</code> (lettre par lettre) ; <code>'Z' &lt; 'a'</code> True</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Listes, copies, chaînes</h2>
        <div class="tbl"><table>
          <tr><td><code>a = [1, 6]</code><br><code>b = a</code><br><code>b.append(9)</code><br><code>print(a)</code></td><td><code>[1, 6, 9]</code> : <code>b = a</code> ne copie pas, c'est la <b>même</b> liste. Avec <code>b = a[:]</code> ou <code>b = list(a)</code> : <code>[1, 6]</code></td></tr>
          <tr><td><code>t = [0, 0]</code></td><td><code>t.append([1, 5])</code> → <code>len(t)</code> = <b>3</b> (un seul élément : la liste)<br><code>t.extend([1, 5])</code> ou <code>t = t + [1, 5]</code> → <b>4</b></td></tr>
          <tr><td><code>t = t.append(9)</code></td><td>t vaut <code>None</code> (append renvoie None)</td></tr>
          <tr><td><code>m = [[0] * 2] * 2</code><br><code>m[0][0] = 7</code></td><td><code>[[7, 0], [7, 0]]</code> : deux fois la même ligne. Avec <code>[[0] * 2 for i in range(2)]</code> : <code>[[7, 0], [0, 0]]</code></td></tr>
          <tr><td><code>m[1][2]</code></td><td>ligne 1 puis colonne 2</td></tr>
          <tr><td><code>s = 'esir'</code></td><td><code>s[len(s)]</code> → <span class="x">IndexError</span> · <code>s[-1]</code> = <code>'r'</code> · <code>s[1:3]</code> = <code>'si'</code> (3 exclu)</td></tr>
          <tr><td><code>t = [10, 20, 30, 40, 50]</code></td><td><code>t[1:3]</code> = <code>[20, 30]</code> · <code>t[-2:]</code> = <code>[40, 50]</code> · <code>t[::-1]</code> renversé · <code>t[10:]</code> = <code>[]</code> sans erreur</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Boucles</h2>
        <ul>
          <li><code>range(a, b)</code> : a … <b>b − 1</b>, soit b − a tours. <code>range(2, 11, 3)</code> → 2, 5, 8 : <b>3</b> tours. <code>range(5, 0, -1)</code> → 5 4 3 2 1.</li>
          <li><code>i = 1</code> ; <code>while i &lt; 20: i = i * 2</code> → i vaut 1, 2, 4, 8, 16, <b>32</b> : la 1<sup>re</sup> puissance de 2 ≥ 20.</li>
        </ul>
<pre><code>def f(t):
    for x in t:
        if x &gt; 4:
            return True
        else:
            return False
print(f([2, 9, 1]))   <span class="c"># False !</span></code></pre>
        <p>Les deux branches font <code>return</code> : f s'arrête au <b>premier</b> élément (2 ≤ 4) sans voir 9.</p>
      </div>

      <div class="blk">
        <h2>Fonctions</h2>
        <div class="tbl"><table>
          <tr><td><code>def f(x):</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;y = x * 2</code><br><code>print(f(3))</code></td><td><code>None</code> : pas de return</td></tr>
          <tr><td><code>def f(x):</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;print(x * 2)</code><br><code>r = f(3)</code><br><code>print(r)</code></td><td><code>6</code> puis <code>None</code> : f <b>affiche</b> 6 mais ne renvoie rien</td></tr>
          <tr><td><code>x = 3</code><br><code>def f():</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;x = 8</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;return x</code><br><code>y = f()</code><br><code>print(x, y)</code></td><td><code>3 8</code> : le x de f est <b>local</b>, le x global ne change pas</td></tr>
          <tr><td>liste en paramètre</td><td><code>t.append(…)</code> ou <code>t[i] = …</code> dans f modifie la liste de l'appelant ; <code>t = t + […]</code> non</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Lire un dictionnaire</h2>
        <p>Avec <code>d = {'a': 4, 'b': 7}</code> :</p>
        <div class="tbl"><table>
          <tr><td><code>print(d['c'])</code></td><td><span class="x">KeyError</span> (tester <code>'c' in d</code> avant)</td></tr>
          <tr><td><code>print(4 in d)</code></td><td><code>False</code> : <code>in</code> teste les <b>clés</b></td></tr>
          <tr><td><code>d['c'] = d['a'] + 1</code><br><code>d['a'] = 0</code> ; <code>len(d)</code></td><td><b>3</b> : une clé ajoutée, une valeur remplacée</td></tr>
          <tr><td><code>d['a'] + d['b']</code></td><td><code>11</code> ; <code>max(d)</code> = <code>'b'</code> (clés) ; <code>d.get('z', 0)</code> = 0</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Complexité : la méthode</h2>
        <ul>
          <li><b>1. n = ?</b> la taille de l'entrée : <code>len(t)</code>, le rang n, le seuil s. Deux tableaux : n et m.</li>
          <li><b>2. Tours</b> de chaque boucle : sur t ou <code>range(n)</code> → n ; <code>while</code> qui avance de 1 → n ; <code>i = i * 2</code> ou <code>n = n // 2</code> → log n ; un indice dans t1, un dans t2, l'un des deux avance à chaque tour → n + m.</li>
          <li><b>3. Coût d'UN tour</b> : regarder dans la boucle. <code>x in t</code>, <code>t.count</code>, <code>t.index</code>, <code>max(t)</code>, <code>sum(t)</code>, <code>t[a:b]</code>, <code>t + u</code>, une fonction qui boucle → n. <code>t[i]</code>, <code>append</code>, <code>d[x]</code>, <code>x in d</code> → 1.</li>
          <li><b>4. Total</b> = tours × coût d'un tour. Boucles successives : on additionne et on garde la plus grosse. Sans les constantes : 2n → O(n), n(n − 1)/2 → O(n²).</li>
        </ul>
        <div class="warn"><b>Pièges :</b> parcourir tout le tableau, c'est <b>O(n)</b>, jamais O(1), même pour un code court. <b>O(log n)</b> seulement si on coupe en deux à chaque tour. <b>m</b> seulement s'il y a deux tailles.</div>
        <div class="tbl"><table>
          <tr><td>O(1)</td><td><code>for i in range(100)</code> ; <code>x = n * n + 3</code> : ne dépend pas de n</td></tr>
          <tr><td>O(log n)</td><td><code>while i &lt; n: i = i * 2</code> ; <code>while n &gt; 0: n = n // 2</code> ; dichotomie</td></tr>
          <tr><td>O(n)</td><td>une boucle <code>for i in range(n)</code> ; deux boucles <b>l'une après l'autre</b> (2n) ; <code>for j in range(5)</code> dans <code>range(n)</code> (5n)</td></tr>
          <tr><td>O(n + m)</td><td>fusion : i dans t1, j dans t2, un des deux avance à chaque tour</td></tr>
          <tr><td>O(n × m)</td><td><code>x in t2</code> (m) pour chaque x de t1 (n)</td></tr>
          <tr><td>O(n²)</td><td>deux boucles <code>range(n)</code> <b>imbriquées</b> ; <code>for j in range(i)</code> dans <code>for i in range(n)</code> : n(n − 1)/2 ; <code>t.count(x)</code> pour chaque x de t ; <code>s = s + u(k)</code> pour k de 0 à n − 1 si u(k) fait k tours</td></tr>
          <tr><td>O(n³)</td><td>trois boucles imbriquées</td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Coût des opérations</h2>
        <div class="tbl"><table>
          <tr><td>O(1)</td><td><code>t[i]</code>, <code>t[i] = x</code>, <code>len(t)</code>, <code>t.append(x)</code>, <code>t.pop()</code>, <code>d[c]</code>, <code>c in d</code></td></tr>
          <tr><td>O(log n)</td><td>dichotomie dans une liste triée</td></tr>
          <tr><td>O(n)</td><td><code>x in t</code>, <code>t.count</code>, <code>t.index</code>, <code>max</code>/<code>min</code>/<code>sum</code>, <code>t.insert(0, x)</code>, <code>t + u</code>, <code>t[a:b]</code>, copie</td></tr>
          <tr><td>O(n log n)</td><td><code>sorted(t)</code>, <code>t.sort()</code></td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Complexité : exemples corrigés</h2>
        <p>n = len(t). Chercher dans la boucle ce qui parcourt tout : il multiplie par n.</p>
        <div class="tbl"><table>
          <tr><td><code>for x in t:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;if x == v:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;return True</code></td><td><b>O(n)</b> : on répond pour le <b>pire cas</b> (v absent, n tours), même si on sort parfois tôt</td></tr>
          <tr><td><code>res = []</code><br><code>for x in t:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;if x not in res:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;res.append(x)</code></td><td><b>O(n²)</b> : <code>not in</code> parcourt la liste res (jusqu'à n cases). Avec un dictionnaire : O(n)</td></tr>
          <tr><td><code>for x in t:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;if x in t[:5]:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;c = c + 1</code></td><td><b>O(n)</b> : <code>t[:5]</code> n'a que 5 cases, coût fixe</td></tr>
          <tr><td><code>for i in range(len(t)):</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;if t[i] == max(t):</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;c = c + 1</code></td><td><b>O(n²)</b> : <code>max(t)</code> refait à chaque tour. <code>m = max(t)</code> avant la boucle : O(n)</td></tr>
          <tr><td><code>s = []</code><br><code>for x in t:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;s = s + [x]</code></td><td><b>O(n²)</b> : <code>s + [x]</code> recopie s à chaque tour. <code>s.append(x)</code> : O(n)</td></tr>
          <tr><td><code>for i in range(n):</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;j = 1</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;while j &lt; n:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;j = j * 2</code></td><td><b>O(n log n)</b> : n tours × log n tours</td></tr>
          <tr><td><code>t = sorted(t)</code><br><code>for x in t:</code><br><code>&nbsp;&nbsp;&nbsp;&nbsp;s = s + x</code></td><td>O(n log n) + O(n) : on garde la plus grosse, <b>O(n log n)</b></td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Les noms d'erreur</h2>
        <div class="tbl"><table>
          <tr><td><span class="x">TypeError</span></td><td><code>'3' + 4</code>, <code>'3' &lt; 4</code>, <code>s[0] = 'x'</code> sur une chaîne ou un tuple, <code>''.join([1, 2])</code></td></tr>
          <tr><td><span class="x">IndexError</span></td><td><code>t[len(t)]</code>, indice trop grand (une tranche ne plante jamais)</td></tr>
          <tr><td><span class="x">KeyError</span></td><td><code>d[c]</code> avec c absent</td></tr>
          <tr><td><span class="x">NameError</span></td><td>variable inconnue, variable locale utilisée hors de la fonction</td></tr>
          <tr><td><span class="x">ValueError</span></td><td><code>int('3.5')</code>, <code>t.remove(x)</code> ou <code>t.index(x)</code> avec x absent</td></tr>
          <tr><td><span class="x">ZeroDivisionError</span></td><td><code>x / 0</code>, <code>x // 0</code>, <code>x % 0</code></td></tr>
        </table></div>
      </div>

      <div class="blk">
        <h2>Rappels Python</h2>
        <ul>
          <li>Listes : <code>t.append(x)</code>, <code>t.extend(u)</code>, <code>t.insert(i, x)</code>, <code>t.pop()</code> (renvoie le dernier), <code>t.remove(x)</code>, <code>del t[i]</code>, <code>t.sort()</code> (renvoie None), <code>sorted(t)</code> (nouvelle), <code>t.index(x)</code>, <code>t.count(x)</code>, <code>x in t</code>, <code>[i * i for i in range(n)]</code>.</li>
          <li>Parcours : <code>for x in t</code> (valeurs), <code>for i in range(len(t))</code> (indices), <code>for i, x in enumerate(t)</code>. Jamais <code>t[x]</code> avec une valeur.</li>
          <li>Chaînes non modifiables : <code>s.split(',')</code>, <code>'-'.join(l)</code>, <code>list(s)</code>, <code>s.upper()</code>, <code>s[::-1]</code>.</li>
          <li>Dictionnaires : <code>for c in d</code> (clés), <code>d.items()</code>, <code>d.values()</code>, <code>del d[c]</code>, clés int, str ou tuple (pas list).</li>
          <li>Faux dans un if : <code>0</code>, <code>''</code>, <code>[]</code>, <code>{}</code>, <code>None</code> ; <code>print(1, 'a')</code> affiche <code>1 a</code>.</li>
        </ul>
      </div>

    </div>
  </section>

  <!-- ============================ VERSO ============================ -->
  <section class="sheet" aria-label="Verso">
    <div class="face"><b>ALGO · CC1 · VERSO · Algorithmes du cours et leur complexité</b><span>Modèles vérifiés dans Python</span></div>
    <div class="cols">

      <div class="blk">
        <h2>À chaque fonction</h2>
        <ul>
          <li>Recopier la <b>signature</b>. Repérer les <b>interdits</b> (<code>min</code>, <code>max</code>, <code>sum</code>, <code>count</code>, <code>sort</code>, <code>sorted</code>, <code>insert</code>, <code>index</code>, <code>in</code>) et « une <b>NOUVELLE</b> liste », « un <b>seul</b> parcours ».</li>
          <li>Accumulateur <b>avant</b> la boucle, <code>return</code> <b>après</b>, pas de <code>print</code>.</li>
          <li>Tester l'exemple et un cas limite : vide, un élément, négatifs, égalités.</li>
        </ul>
        <div class="key"><b>Phrase de complexité :</b> « n = len(t). Une boucle de n tours, chaque tour en O(1) (comparaison, append, accès au dictionnaire) : <b>O(n)</b>. » Imbriquées : on multiplie ; successives : on additionne. Méthode complète au recto.</div>
      </div>

      <div class="blk split">
        <h2>Parcours d'un tableau : min, max, indices</h2>
<pre><code>def minimum(t):         <span class="c"># sans min</span>
    m = t[0]            <span class="c"># PAS 0 : négatifs</span>
    for x in t:
        if x &lt; m:
            m = x
    return m            <span class="c"># O(n)</span></code></pre>
        <h3>Indice du minimum</h3>
<pre><code>def indice_minimum(t):  <span class="c"># sans index</span>
    im = 0
    for i in range(len(t)):
        if t[i] &lt;= t[im]:  <span class="c"># &lt;= : DERNIER</span>
            im = i         <span class="c"># &lt; : PREMIER</span>
    return im</code></pre>
        <p><code>indice_minimum([4, 1, 7, 1])</code> = 3 avec <code>&lt;=</code>, 1 avec <code>&lt;</code>.</p>
        <h3>Min et max en un seul parcours</h3>
<pre><code>def max_min(t):
    mini = t[0]
    maxi = t[0]
    for x in t:
        if x &lt; mini:
            mini = x
        if x &gt; maxi:
            maxi = x
    return (mini, maxi)  <span class="c"># 2n comparaisons</span></code></pre>
        <h3>Nombre de fois où le max apparaît (1 parcours)</h3>
<pre><code>def nb_max(t):
    m = t[0]
    c = 0
    for x in t:
        if x &gt; m:
            m = x
            c = 1        <span class="c"># nouveau max</span>
        elif x == m:
            c = c + 1
    return c     <span class="c"># [3, 7, 2, 7, 7] → 3</span></code></pre>
        <h3>Deuxième plus petit</h3>
<pre><code>def second_min(t):      <span class="c"># len(t) ≥ 2</span>
    a = t[0]
    b = t[1]
    if b &lt; a:
        a, b = b, a     <span class="c"># a ≤ b</span>
    for i in range(2, len(t)):
        if t[i] &lt; a:
            b = a
            a = t[i]
        elif t[i] &lt; b:
            b = t[i]
    return b</code></pre>
        <p>Toutes en <b>O(n)</b>. Trier d'abord coûterait O(n log n).</p>
      </div>

      <div class="blk split">
        <h2>Deux tableaux triés : deux indices</h2>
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
    while i &lt; len(t1):     <span class="c"># fin de t1</span>
        res.append(t1[i])
        i = i + 1
    while j &lt; len(t2):     <span class="c"># fin de t2</span>
        res.append(t2[j])
        j = j + 1
    return res</code></pre>
        <p><b>O(n + m)</b> (n = len(t1), m = len(t2)) : chaque tour ajoute un élément à res. Interdit : <code>sorted(t1 + t2)</code>.</p>
        <div class="nb">
        <h3>À la main : t1 = [1, 4, 9], t2 = [2, 3, 10]</h3>
        <div class="tbl"><table>
          <tr><th>i</th><th>j</th><th>on prend</th><th>i</th><th>j</th><th>on prend</th></tr>
          <tr><td>0</td><td>0</td><td>1</td><td>1</td><td>2</td><td>4</td></tr>
          <tr><td>1</td><td>0</td><td>2</td><td>2</td><td>2</td><td>9</td></tr>
          <tr><td>1</td><td>1</td><td>3</td><td colspan="3">puis t1 est épuisé</td></tr>
        </table></div>
        <p>1<sup>re</sup> boucle : <b>5 tours</b>. Sans les deux dernières boucles : <code>[1, 2, 3, 4, 9]</code> (le 10 est perdu). Résultat : <code>[1, 2, 3, 4, 9, 10]</code>.</p></div>
        <h3>Insérer x dans un tableau trié (nouveau)</h3>
<pre><code>def insere_trie(t, x):  <span class="c"># sans insert</span>
    res = []
    i = 0
    while i &lt; len(t) and t[i] &lt; x:
        res.append(t[i])
        i = i + 1
    res.append(x)
    while i &lt; len(t):
        res.append(t[i])
        i = i + 1
    return res          <span class="c"># O(n)</span></code></pre>
        <h3>Éléments communs (tableaux strictement croissants)</h3>
<pre><code>def intersection_triee(t1, t2):
    res = []
    i = 0
    j = 0
    while i &lt; len(t1) and j &lt; len(t2):
        if t1[i] == t2[j]:
            res.append(t1[i])
            i = i + 1
            j = j + 1
        elif t1[i] &lt; t2[j]:
            i = i + 1
        else:
            j = j + 1
    return res       <span class="c"># O(n + m)</span></code></pre>
        <p><b>Union sans doublon</b> : même boucle, mais on ajoute aussi dans les branches <code>&lt;</code> et <code>&gt;</code>, puis <code>return res + t1[i:] + t2[j:]</code>. Avec <code>x in t2</code> dans une boucle sur t1 : <b>O(n × m)</b>.</p>
      </div>

      <div class="blk split">
        <h2>Suites récurrentes</h2>
        <h3>u₀ = 2, uₙ₊₁ = 3uₙ − 1</h3>
<pre><code>def u(n):
    v = 2               <span class="c"># u0</span>
    for k in range(n):  <span class="c"># n tours</span>
        v = 3 * v - 1
    return v        <span class="c"># 2, 5, 14, 41 : O(n)</span></code></pre>
        <p><code>range(n)</code> fait n tours : <code>u(0)</code> renvoie bien u₀. Calculer u₁, u₂, u₃ à la main pour vérifier.</p>
        <h3>Le rang dans la formule : uₙ₊₁ = uₙ + 2n + 1</h3>
        <p>Le rang est la variable de boucle : <code>v = v + 2 * k + 1</code>.</p>
        <h3>Liste des n premiers termes</h3>
<pre><code>def premiers_termes(n):
    res = []
    v = 2
    for k in range(n):
        res.append(v)
        v = 3 * v - 1
    return res</code></pre>
        <h3>Somme Sₙ = u₀ + … + uₙ (n + 1 termes)</h3>
<pre><code>def somme(n):
    s = 0
    v = 2
    for k in range(n + 1):  <span class="c"># uₙ inclus</span>
        s = s + v
        v = 3 * v - 1
    return s</code></pre>
        <h3>Premier n tel que uₙ &gt; s : while</h3>
<pre><code>def rang(s):
    n = 0
    v = 2
    while v &lt;= s:
        v = 3 * v - 1
        n = n + 1
    return n     <span class="c"># O(log s) : v triple</span></code></pre>
        <h3>Deux termes : u₀ = 0, u₁ = 1, uₙ₊₂ = uₙ₊₁ + 2uₙ</h3>
<pre><code>def u2(n):
    x = 0               <span class="c"># uᵢ</span>
    y = 1               <span class="c"># uᵢ₊₁</span>
    for i in range(n):
        z = y + 2 * x   <span class="c"># auxiliaire</span>
        x = y
        y = z
    return x            <span class="c"># 0, 1, 1, 3, 5</span></code></pre>
        <h3>Syracuse : étapes pour arriver à 1</h3>
<pre><code>def temps_de_vol(x):
    n = 0
    while x != 1:
        if x % 2 == 0:
            x = x // 2  <span class="c"># // sinon float</span>
        else:
            x = 3 * x + 1
        n = n + 1
    return n            <span class="c"># 3 → 7 étapes</span></code></pre>
        <div class="warn"><b>Complexité :</b> recalculer <code>u(k)</code> depuis le début (k tours) pour chaque k de 0 à n − 1 : 0 + 1 + … + (n − 1) = n(n − 1)/2, <b>O(n²)</b>. Garder v d'un tour à l'autre : <b>O(n)</b>.</div>
      </div>

      <div class="blk split">
        <h2>Dictionnaires : compter, regrouper</h2>
        <h3>Le schéma de base : compter</h3>
<pre><code>def compte(t):
    d = {}
    for x in t:
        if x in d:
            d[x] = d[x] + 1
        else:
            d[x] = 1
    return d</code></pre>
        <h3>Le plus fréquent, le premier en cas d'égalité</h3>
<pre><code>def plus_frequent(t):   <span class="c"># sans count</span>
    d = compte(t)
    best = t[0]
    for x in t:         <span class="c"># ordre de t</span>
        if d[x] &gt; d[best]:
            best = x
    return best</code></pre>
        <h3>Premier caractère unique</h3>
<pre><code>def premier_unique(s):
    d = compte(s)
    for c in s:
        if d[c] == 1:
            return c
    return None     <span class="c"># 'abacabad' → 'c'</span></code></pre>
        <h3>Anagrammes : 'chien' et 'niche'</h3>
<pre><code>def sont_anagrammes(m1, m2):
    return compte(m1) == compte(m2)</code></pre>
        <h3>Regrouper (valeur = liste)</h3>
<pre><code>def regroupe(mots):     <span class="c"># par longueur</span>
    d = {}
    for m in mots:
        k = len(m)
        if k in d:
            d[k].append(m)
        else:
            d[k] = [m]
    return d</code></pre>
        <p>Inverser nom → note en note → noms : même schéma, avec <code>for nom in d:</code> et la clé <code>d[nom]</code>.</p>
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
        <h3>Fusionner deux stocks sans les modifier</h3>
<pre><code>def fusion_stocks(d1, d2):
    res = dict(d1)      <span class="c"># COPIE de d1</span>
    for p in d2:
        if p in res:
            res[p] = res[p] + d2[p]
        else:
            res[p] = d2[p]
    return res</code></pre>
        <div class="warn"><b>Complexité :</b> <code>x in d</code>, <code>d[x]</code> sont en O(1), donc ces fonctions sont en <b>O(n)</b>. Avec <code>t.count(x)</code> ou <code>x in liste</code> dans la boucle : <b>O(n²)</b>.</div>
      </div>
      <div class="blk">
        <h2>Quand aucun modèle ne colle</h2>
        <ul>
          <li>Une <b>variable de plus</b> mise à jour à chaque tour : plus petit vu, somme courante, longueur de la série en cours.</li>
          <li>Tableau trié : <b>deux indices</b> ; à chaque tour, lequel bouge ?</li>
          <li><b>Fenêtre</b> de k cases : + celle qui entre, − celle qui sort.</li>
          <li><b>Dictionnaire des déjà vus</b> au lieu d'une 2e boucle : O(n).</li>
          <li>Suites liées : <code>u, v = u + v, u - v</code> ; terme lointain : liste.</li>
        </ul>
      </div>
    </div>
  </section>
`
};
