window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.excel = {
 "absolute": {
  "title": "Références absolues",
  "summary": "Verrouillez une cellule avec $ pour qu’elle ne bouge pas lors de la copie.",
  "group": "Fondamentaux",
  "why": "<p>Les références relatives se déplacent lorsqu’on les copie. Parfois, c’est une erreur : un seul taux d’imposition dans une cellule doit rester fixe pour chaque ligne.</p>\n      <p>Un <b>$</b> verrouille ce qui le suit. <code>$B$1</code> désigne toujours B1. <code>B$1</code> verrouille seulement la ligne, et <code>$B1</code> seulement la colonne.</p>\n      <p>Pendant la saisie d’une référence, appuyez sur <kbd>F4</kbd> pour parcourir les types de verrouillage. Le test est simple : si la référence doit rester sur la même cellule après la copie, verrouillez-la.</p>",
  "quiz": {
   "q": "Vous recopiez =B4*B1 vers le bas. C5 affiche =B5*B2 et le résultat est faux. Qu’est-ce qui corrige cela ?",
   "opts": [
    "Remplacer par =B4*$B$1 avant de recopier",
    "Recopier vers la droite au lieu du bas",
    "Saisir le taux d’imposition dans chaque formule"
   ]
  },
  "guided": {
   "task": "Dans <b>C4</b>, calculez l’impôt sur B4 avec le taux de <b>B1</b>, puis recopiez vers le bas jusqu’à <b>C6</b>. Le taux doit rester verrouillé.",
   "steps": [
    "Dans C4, saisissez =B4*B1.",
    "Pendant que le curseur touche B1, appuyez sur F4 pour obtenir $B$1.",
    "Appuyez sur Entrée, sélectionnez C4:C6, puis appuyez sur Ctrl+D."
   ]
  },
  "unguided": {
   "task": "Dans <b>C4:C6</b>, calculez la commission sur chaque vente (colonne B) avec le taux de <b>B1</b>.",
   "hint": "Verrouillez la cellule du taux avec F4 avant de recopier vers le bas."
  },
  "real": "Dans Excel, cliquez dans une référence de la barre de formule et appuyez plusieurs fois sur F4 pour voir les quatre types de verrouillage se succéder."
 },
 "formulas": {
  "title": "Formules et références de cellules",
  "summary": "Pourquoi les formules utilisent des adresses plutôt que des nombres saisis.",
  "group": "Fondamentaux",
  "why": "<p>Une formule commence par <b>=</b>. Au lieu de saisir <code>=40*3</code>, vous désignez des cellules : <code>=B1*B2</code>.</p>\n      <p>La logique : une formule mémorise <b>où</b> se trouvent les nombres, et non les nombres eux-mêmes. Modifiez B1 et le résultat se met à jour tout seul. Un nombre saisi à la main est une erreur cachée qui attend le prochain changement.</p>\n      <p>Les opérateurs sont <code>+ - * /</code>. Excel respecte l’ordre habituel des calculs, et les parenthèses le modifient.</p>",
  "quiz": {
   "q": "B3 contient =B1*2. Vous remplacez B1 de 5 à 6. Que se passe-t-il dans B3 ?",
   "opts": [
    "Il se met à jour automatiquement",
    "Il reste identique jusqu’à ce que vous le saisissiez à nouveau",
    "Il affiche une erreur"
   ]
  },
  "guided": {
   "task": "Dans <b>B3</b>, multipliez le prix par la quantité en utilisant des références de cellules.",
   "steps": [
    "Cliquez sur B3.",
    "Saisissez = puis cliquez sur B1 (ou saisissez B1).",
    "Saisissez * puis B2, et appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Dans <b>B3</b>, soustrayez les coûts (B2) des ventes (B1).",
   "hint": "Commencez par = et utilisez les adresses, pas les nombres."
  },
  "real": "Dans Excel, cliquez sur une cellule, saisissez =, puis cliquez sur d’autres cellules au lieu de saisir les adresses. Observez les contours colorés qui correspondent à chaque référence."
 },
 "sum": {
  "title": "SOMME et somme automatique",
  "summary": "Plages, fonctions et la façon la plus rapide de totaliser une colonne.",
  "why": "<p>Une <b>plage</b> comme <code>B1:B4</code> signifie « de B1 à B4 ». Une <b>fonction</b> est un calcul nommé, et <code>SOMME</code> (SUM en anglais) additionne tout ce que vous lui donnez.</p>\n      <p><code>=SOMME(B1:B4)</code> est préférable à <code>=B1+B2+B3+B4</code> : la formule reste courte et facile à vérifier. Elle ignore aussi le texte, donc un intitulé dans la plage ne la fausse pas.</p>\n      <p><b>La somme automatique</b> devine la plage à partir des nombres situés juste au-dessus (ou à gauche). Le raccourci est <kbd>Alt</kbd>+<kbd>=</kbd>. Vérifiez toujours la plage proposée avant d’appuyer sur Entrée.</p>",
  "quiz": {
   "q": "Que additionne =SOMME(B1:B4) ?",
   "opts": [
    "B1 et B4 seulement",
    "B1, B2, B3 et B4",
    "Seulement les nombres au-dessus de B1"
   ]
  },
  "guided": {
   "task": "Totalisez la colonne B dans <b>B5</b> avec la <b>somme automatique</b>.",
   "steps": [
    "Cliquez sur B5, la cellule vide sous les nombres.",
    "Dans l’onglet Accueil, cliquez sur Somme automatique (ou appuyez sur Alt+=).",
    "Vérifiez que la plage indique B1:B4, puis appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Totalisez la colonne C dans <b>C6</b>.",
   "hint": "Sélectionnez C6 et utilisez la somme automatique ou Alt+=."
  },
  "real": "Dans Excel, sélectionnez la cellule sous une colonne de nombres et appuyez sur Alt+=. Ce seul raccourci fait gagner plus de temps que presque tous les autres."
 },
 "relative": {
  "title": "Références relatives et remplissage vers le bas",
  "summary": "Écrivez une formule, puis recopiez-la correctement dans une colonne.",
  "why": "<p>Lorsque vous écrivez <code>=A2*B2</code> en C2, Excel ne retient pas « A2 ». Il retient « deux cellules à ma gauche, et celle qui est juste à côté ». C’est une <b>référence relative</b>.</p>\n      <p>Ainsi, lorsque vous copiez la formule une ligne plus bas, les références se décalent aussi d’une ligne, et C3 devient <code>=A3*B3</code>. C’est pourquoi une seule formule peut remplir mille lignes correctement.</p>\n      <p><b>Remplir vers le bas</b> copie la cellule du haut d’une sélection dans les autres : sélectionnez C2:C4 et appuyez sur <kbd>Ctrl</kbd>+<kbd>D</kbd>. Écrivez la formule une fois, puis remplissez.</p>",
  "quiz": {
   "q": "=A2*B2 en C2 est copié en C3. Que contient C3 ?",
   "opts": [
    "=A2*B2",
    "=A3*B3",
    "=A3*B2"
   ]
  },
  "guided": {
   "task": "En <b>C2</b>, multipliez le prix par la quantité, puis remplissez la formule vers le bas jusqu’à <b>C4</b>.",
   "steps": [
    "En C2, saisissez =A2*B2 et appuyez sur Entrée.",
    "Sélectionnez C2:C4 en faisant glisser vers le bas.",
    "Appuyez sur Ctrl+D (ou utilisez Remplir vers le bas dans le ruban)."
   ]
  },
  "unguided": {
   "task": "Dans <b>C2:C5</b>, calculez le bénéfice : chiffre d’affaires (A) moins coût (B), pour chaque ligne.",
   "hint": "Écrivez la formule une fois en C2, sélectionnez C2:C5, puis appuyez sur Ctrl+D."
  },
  "real": "Dans Excel, écrivez une formule, puis double-cliquez sur le petit carré au coin de la cellule (la poignée de recopie) pour remplir jusqu’à la fin des données."
 },
 "format": {
  "title": "Mettre en forme les nombres et les titres",
  "summary": "La mise en forme change l’affichage d’une valeur, jamais la valeur elle-même.",
  "group": "Fondamentaux",
  "why": "<p>La mise en forme ne change que l’<b>affichage</b>. Si vous mettez 3,5 en monétaire, la cellule affiche 3,50 $, mais elle contient toujours 3,5, et les formules utilisent toujours 3,5.</p>\n      <p>Sélectionnez d’abord, puis mettez en forme : tout ce qui est sélectionné reçoit la modification. Sélectionnez toute une plage à la fois plutôt que de mettre en forme cellule par cellule.</p>\n      <p><b>Le gras</b> aide le lecteur à repérer les titres, et un format de nombre identique dans une colonne montre le même type de valeur. Utilisez le raccourci <kbd>Ctrl</kbd>+<kbd>B</kbd> pour le gras.</p>",
  "quiz": {
   "q": "Vous mettez 3,5 en monétaire et il affiche 3,50 $. Que contient la cellule ?",
   "opts": [
    "3,5",
    "3,50 $ sous forme de texte",
    "350"
   ]
  },
  "guided": {
   "task": "Mettez <b>A1:B1</b> en gras et affichez <b>B2:B3</b> en monétaire.",
   "steps": [
    "Sélectionnez A1:B1 et appuyez sur Ctrl+B (ou sur le bouton B).",
    "Sélectionnez B2:B3 en faisant glisser.",
    "Cliquez sur le bouton $ de l’onglet Accueil."
   ]
  },
  "unguided": {
   "task": "Mettez <b>A1:B1</b> en gras et affichez <b>B2:B3</b> en pourcentage.",
   "hint": "Sélectionnez d’abord la plage, puis utilisez le bouton %."
  },
  "real": "Dans Excel, appuyez sur Ctrl+1 pour ouvrir Format de cellule et voir les nombreux formats derrière les boutons $ et %."
 },
 "enter-data": {
  "title": "Saisir et modifier des données",
  "summary": "Cellules, adresses, texte et nombres, et déplacement sans souris.",
  "group": "Fondamentaux",
  "why": "<p>Chaque cellule a une <b>adresse</b> : sa lettre de colonne puis son numéro de ligne. La cellule de la colonne B, ligne 3 est <b>B3</b>. Excel utilise partout les adresses, donc toutes les compétences suivantes reposent sur cela.</p>\n      <p>Excel détermine ce que vous avez saisi. Les <b>nombres</b> s’alignent à droite et peuvent être calculés. Le <b>texte</b> s’aligne à gauche et ne peut pas l’être. Si un nombre est aligné à gauche, Excel le traite comme du texte, ce qui est une cause fréquente de totaux faux.</p>\n      <p>La saisie remplace le contenu de la cellule. <b>Entrée</b> valide et descend, <b>Tab</b> valide et va à droite, <b>Échap</b> annule. Saisir une liste en colonne ou en ligne ne demande aucune souris.</p>",
  "quiz": {
   "q": "Une cellule affiche 12 aligné à gauche. Quelle est la cause la plus probable ?",
   "opts": [
    "Excel le traite comme du texte",
    "La colonne est trop étroite",
    "C’est une formule"
   ]
  },
  "guided": {
   "task": "Saisissez <b>Apples</b> en A1, puis <b>12</b> en B1.",
   "steps": [
    "Sélectionnez A1 (elle est déjà sélectionnée) et saisissez Apples.",
    "Appuyez sur <kbd>Tab</kbd> pour valider et passer à droite, en B1.",
    "Saisissez 12 et appuyez sur <kbd>Entrée</kbd>."
   ]
  },
  "unguided": {
   "task": "Saisissez <b>Rent</b> en A2 et <b>950</b> en B2.",
   "hint": "Cliquez sur A2, saisissez, appuyez sur Tab, saisissez le nombre, puis appuyez sur Entrée."
  },
  "real": "Dans Excel, saisissez un nom en A1, appuyez sur Tab, saisissez un nombre, puis Entrée. Remarquez que le curseur revient au début de la ligne suivante : un raccourci qu’Excel réel ajoute."
 },
 "nav": {
  "title": "Se déplacer et sélectionner rapidement",
  "summary": "Ctrl+Flèche et Ctrl+Maj+Flèche : l’écart entre minutes et secondes.",
  "group": "Rapidité",
  "why": "<p>La rapidité dans Excel tient surtout au <b>déplacement et à la sélection</b>. Faire défiler ou faire glisser une longue liste fait perdre du temps et manque la fin. Les experts ne quittent pas le clavier pour cela.</p>\n      <p><kbd>Ctrl</kbd>+<kbd>Flèche</kbd> saute jusqu’au <b>bord des données</b> : dans un bloc de cellules remplies, il va à la dernière cellule remplie, et depuis une cellule vide, à la suivante remplie. Ajoutez <kbd>Maj</kbd> et vous <b>sélectionnez</b> tout ce que vous franchissez.</p>\n      <p>Même idée : <kbd>Ctrl</kbd>+<kbd>Début</kbd> va en A1, <kbd>Ctrl</kbd>+<kbd>Fin</kbd> à la dernière cellule utilisée, et <kbd>Ctrl</kbd>+<kbd>A</kbd> sélectionne tout le bloc de données. Ici, chaque déplacement compte comme une étape : maintenir une touche fléchée vous coûte cher.</p>",
  "quiz": {
   "q": "Votre liste compte 5 000 lignes. Quelle commande atteint la dernière ligne de données en une seule étape ?",
   "opts": [
    "Ctrl+Flèche bas",
    "Maintenir la touche Flèche bas",
    "Faire glisser la barre de défilement"
   ]
  },
  "guided": {
   "task": "Allez à la <b>dernière ligne des données</b> dans la colonne A.",
   "steps": [
    "Vous commencez en A1.",
    "Maintenez Ctrl et appuyez une fois sur la Flèche bas."
   ]
  },
  "unguided": {
   "task": "Sélectionnez toutes les notes : de <b>B2 jusqu’à la dernière ligne</b>.",
   "hint": "Cliquez sur B2, puis appuyez sur Ctrl+Maj+Flèche bas."
  },
  "real": "Dans Excel, essayez Ctrl+Flèche bas sur une cellule vide : elle saute à la cellule remplie suivante. Appuyez deux fois sur Ctrl+A pour sélectionner toute la feuille."
 },
 "if-logic": {
  "title": "Prendre des décisions avec SI",
  "summary": "Laisser une formule choisir entre deux résultats.",
  "group": "Logique et recherche",
  "why": "<p><code>SI(test ; si vrai ; si faux)</code> fait <b>décider</b> une formule. Le test est une comparaison, vraie ou fausse : <code>&gt;</code> <code>&lt;</code> <code>&gt;=</code> <code>&lt;=</code> <code>=</code> <code>&lt;&gt;</code> (différent de). Dans Excel anglais, cette fonction s’appelle IF.</p>\n      <p>Les résultats <b>textes</b> vont entre guillemets (<code>\"Pass\"</code>), les nombres non. L’erreur classique concerne la <b>limite</b> : « 50 ou plus » s’écrit <code>&gt;=50</code>, alors que « plus de 50 » s’écrit <code>&gt;50</code>. Testez toujours la valeur limite exacte.</p>\n      <p>Écrivez la formule une fois, puis remplissez vers le bas. Utilisez <code>ET(...)</code> ou <code>OU(...)</code> dans le test pour plusieurs conditions.</p>",
  "quiz": {
   "q": "Que montre =SI(B2>=50;\"Pass\";\"Fail\") lorsque B2 vaut 49 ?",
   "opts": [
    "Fail",
    "Pass",
    "49"
   ]
  },
  "guided": {
   "task": "En <b>C2:C5</b>, afficher <b>Pass</b> lorsque le score est de <b>50 ou plus</b>, sinon <b>Fail</b>.",
   "steps": [
    "En C2 saisissez =SI(B2>=50;\"Pass\";\"Fail\") et appuyez sur Entrée.",
    "Sélectionnez C2:C5.",
    "Appuyez sur Ctrl+D pour remplir vers le bas."
   ]
  },
  "unguided": {
   "task": "En <b>C2:C5</b>, versez une <b>prime de 10 %</b> sur les ventes <b>supérieures à 1000</b>, sinon <b>0</b>.",
   "hint": "Supérieur à 1000 se traduit par > et non >=. Remplissez vers le bas après la première formule."
  },
  "real": "Dans Excel, cliquez sur le bouton fx à côté de la barre de formule pour ouvrir Insérer une fonction et lire l’aide sur SI."
 },
 "sumif": {
  "title": "SOMME.SI et NB.SI",
  "summary": "Totaliser ou compter seulement les lignes qui correspondent à une condition.",
  "group": "Logique et recherche",
  "why": "<p><code>SOMME</code> additionne tout. <code>SOMME.SI</code> additionne seulement les lignes qui <b>correspondent à une condition</b> : <code>SOMME.SI(plage à examiner ; critère ; plage à additionner)</code>.</p>\n      <p>La plage « à examiner » et la plage « à additionner » doivent avoir la <b>même taille</b>, pour que chaque ligne corresponde. <code>NB.SI(plage à examiner ; critère)</code> compte les lignes correspondantes et n’a pas de troisième argument.</p>\n      <p>Les critères texte vont entre guillemets (<code>\"North\"</code>). Les comparaisons aussi (<code>\"&gt;100\"</code>). Pour modifier la condition plus tard, faites pointer le critère vers une cellule au lieu de le saisir.</p>",
  "quiz": {
   "q": "Dans =SOMME.SI(A2:A9;\"North\";C2:C9), quelles cellules sont additionnées ?",
   "opts": [
    "Les cellules de C dans les lignes où la colonne A indique North",
    "Toutes les cellules de A2:A9",
    "Les cellules de C2:C9 qui indiquent North"
   ]
  },
  "guided": {
   "task": "En <b>F2</b>, totalisez les ventes de <b>North</b>. En <b>F3</b>, comptez les affaires North.",
   "steps": [
    "En F2 saisissez =SOMME.SI(A2:A9;\"North\";C2:C9).",
    "En F3 saisissez =NB.SI(A2:A9;\"North\")."
   ]
  },
  "unguided": {
   "task": "En <b>F2</b>, totalisez les ventes <b>supérieures à 100</b>. En <b>F3</b>, comptez-les.",
   "hint": "Mettez la comparaison entre guillemets, comme \">100\", et utilisez la colonne des ventes comme plage."
  },
  "real": "Dans Excel, essayez aussi SOMME.SI.ENS et NB.SI.ENS, qui acceptent plusieurs conditions à la fois."
 },
 "lookup": {
  "title": "Rechercher des valeurs (RECHERCHEV et RECHERCHEX)",
  "summary": "Aller chercher des données liées dans une liste au lieu de les saisir.",
  "group": "Logique et recherche",
  "why": "<p>Une <b>recherche</b> trouve une clé dans une liste et renvoie une valeur liée, par exemple un prix à partir d’un code produit. Elle évite de saisir les prix à la main : un prix modifié se met à jour partout.</p>\n      <p><code>RECHERCHEV(clé ; table ; numéro de colonne ; FAUX)</code> (VLOOKUP en anglais) : la clé doit se trouver dans la <b>première</b> colonne de la table, et <b>FAUX</b> signifie correspondance exacte. Sans cet argument, Excel suppose une liste <b>triée</b> et peut renvoyer discrètement la mauvaise ligne.</p>\n      <p><code>RECHERCHEX(clé ; colonne de recherche ; colonne de retour ; texte si absent)</code> (XLOOKUP en anglais) est plus simple : pas de numéro de colonne à corriger, et elle gère les clés absentes. Lorsque vous remplissez vers le bas, <b>verrouillez la table</b> avec $ pour qu’elle ne glisse pas. Un résultat #N/A signifie que la clé est introuvable, souvent à cause d’une faute de frappe ou d’un espace.</p>",
  "quiz": {
   "q": "Pourquoi une RECHERCHEV se termine-t-elle par FAUX ?",
   "opts": [
    "Elle demande une correspondance exacte",
    "Elle trie d’abord la table",
    "Elle masque les erreurs"
   ]
  },
  "guided": {
   "task": "En <b>C2:C6</b>, recherchez le <b>prix</b> de chaque commande dans la liste E1:F5, avec une <b>correspondance exacte</b>.",
   "steps": [
    "En C2 saisissez =RECHERCHEV(A2;$E$2:$F$5;2;FAUX).",
    "Sélectionnez C2:C6.",
    "Appuyez sur Ctrl+D."
   ]
  },
  "unguided": {
   "task": "En <b>B2:B5</b>, utilisez <b>RECHERCHEX</b> pour trouver le service de chaque employé à partir de E1:F4. Affichez <b>Not found</b> pour les identifiants absents.",
   "hint": "RECHERCHEX(A2; colonne des identifiants; colonne des services; \"Not found\"), la table étant verrouillée avec $."
  },
  "real": "Dans Excel, un #N/A venant d’une recherche signifie généralement que la clé contient un espace superflu ou une faute de frappe. Essayez SUPPRESPACE sur la clé pour vérifier."
 },
 "sort-filter": {
  "title": "Trier et filtrer les données",
  "summary": "Réorganiser les lignes et n’afficher que l’essentiel, sans rien supprimer.",
  "group": "Organiser et mettre en valeur",
  "why": "<p><b>Trier</b> réorganise des lignes entières selon une colonne, en gardant chaque ligne intacte. Cliquez d’abord sur <b>une cellule</b> à l’intérieur de vos données, pour qu’Excel sache que tout le tableau est concerné. <b>Trier de A à Z</b> signifie du plus petit au plus grand pour les nombres, et <b>Trier de Z à A</b> du plus grand au plus petit.</p>\n      <p><b>Filtrer</b> ajoute une liste déroulante à chaque en-tête. Il <b>masque</b> les lignes qui ne correspondent pas, sans jamais les supprimer, et la barre d’état indique combien d’enregistrements sont affichés. Activez ou désactivez-le avec <kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>L</kbd>.</p>\n      <p>Les deux se combinent : filtrez les lignes qui vous intéressent, puis triez ce qui reste.</p>",
  "quiz": {
   "q": "Que deviennent les lignes qui ne correspondent pas à un filtre ?",
   "opts": [
    "Elles sont masquées, pas supprimées",
    "Elles sont supprimées",
    "Elles passent dans une nouvelle feuille"
   ]
  },
  "guided": {
   "task": "Affichez <b>uniquement les lignes North</b>, avec <b>les ventes les plus élevées en premier</b>.",
   "steps": [
    "Cliquez dans une cellule de la colonne Sales.",
    "Onglet Données, puis Trier de Z à A.",
    "Cliquez sur Filtrer, puis sur la flèche de Region.",
    "Ne laissez coché que North et cliquez sur OK."
   ]
  },
  "unguided": {
   "task": "Affichez <b>uniquement les lignes d’Ana</b>, avec <b>les ventes les plus faibles en premier</b>.",
   "hint": "Triez sur la colonne Sales, puis filtrez la colonne Rep."
  },
  "real": "Dans Excel, appuyez sur Ctrl+Maj+L, ouvrez une flèche de filtre et essayez les sous-menus Filtres de nombres et Filtres de texte."
 },
 "cond-format": {
  "title": "Mise en forme conditionnelle",
  "summary": "Une mise en évidence qui suit les données.",
  "group": "Organiser et mettre en valeur",
  "why": "<p>Colorer une cellule à la main est un <b>instantané</b> : si vous modifiez le nombre, la couleur devient fausse. La <b>mise en forme conditionnelle</b> est une <b>règle</b> : « colorer les cellules qui remplissent cette condition ». Excel vérifie la règle chaque fois que les valeurs changent.</p>\n      <p>Sélectionnez d’abord la plage, car la règle s’applique à ce qui est sélectionné. Choisissez ensuite la condition (supérieur à, inférieur à, égal à) et la valeur.</p>\n      <p>Utilisez des règles pour tout ce qui doit ressortir automatiquement : dates échues, stock faible, notes sous le seuil de réussite.</p>",
  "quiz": {
   "q": "Vous mettez en évidence les cellules supérieures à 70, puis une note passe de 65 à 80. Que se passe-t-il ?",
   "opts": [
    "Elle est mise en évidence automatiquement",
    "Il faut appliquer à nouveau la règle",
    "Rien, les règles ne s’appliquent qu’une fois"
   ]
  },
  "guided": {
   "task": "Mettez en évidence les notes <b>supérieures à 70</b> dans B2:B8, puis modifiez <b>la note de Ben à 80</b> et observez la mise en évidence.",
   "steps": [
    "Sélectionnez B2:B8.",
    "Dans l’onglet Accueil, cliquez sur Mise en forme conditionnelle.",
    "Choisissez Supérieur à, saisissez 70, puis cliquez sur OK.",
    "Cliquez sur B3, saisissez 80 et appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Mettez en évidence les notes <b>inférieures à 60</b> dans B2:B8.",
   "hint": "Sélectionnez d’abord la plage, puis Mise en forme conditionnelle, et choisissez Inférieur à."
  },
  "real": "Dans Excel, Accueil > Mise en forme conditionnelle propose aussi les Échelles de couleurs et les Barres de données, qui montrent les grandeurs d’un coup d’œil."
 },
 "chart": {
  "title": "Choisir et créer un graphique",
  "summary": "Adapter le type de graphique à la question posée.",
  "group": "Synthétiser et présenter",
  "why": "<p>Choisissez le graphique selon la <b>question</b>, pas selon l’apparence. L’<b>histogramme</b> compare des groupes distincts. La <b>courbe</b> montre une tendance dans le temps. Le <b>secteur</b> montre des parties d’un tout, seulement avec quelques tranches.</p>\n      <p>Sélectionnez les données <b>avec leurs en-têtes</b>, pour qu’Excel étiquette le graphique à votre place, puis utilisez l’onglet Insertion. Le graphique reste lié aux cellules : il se met à jour lorsque les nombres changent.</p>\n      <p>Donnez-lui un <b>titre</b> qui indique ce qu’il montre. Un graphique intitulé « Titre du graphique » n’apprend rien au lecteur.</p>",
  "quiz": {
   "q": "Quel graphique convient le mieux pour montrer l’évolution des ventes mois après mois ?",
   "opts": [
    "Une courbe",
    "Un graphique en secteurs",
    "Un simple tableau de nombres"
   ]
  },
  "guided": {
   "task": "Créez un <b>histogramme</b> à partir de tout le tableau (en-têtes compris) et intitulez-le <b>Sales by Month</b>.",
   "steps": [
    "Cliquez dans une cellule du tableau (ou sélectionnez A1:B7).",
    "Onglet Insertion, puis Histogramme.",
    "Cliquez sur le titre du graphique et saisissez Sales by Month."
   ]
  },
  "unguided": {
   "task": "Montrez <b>l’évolution des visiteurs au fil des semaines</b> avec le bon type de graphique, intitulé <b>Weekly visitors</b>.",
   "hint": "Une évolution dans le temps appelle une courbe."
  },
  "real": "Dans Excel, sélectionnez un tableau et appuyez sur Alt+F1 pour insérer un graphique instantanément. Utilisez Création de graphique pour changer le type plus tard."
 },
 "pivot": {
  "title": "Tableaux croisés dynamiques",
  "summary": "Résumer une liste en quelques secondes, sans écrire de formules.",
  "group": "Synthétiser et présenter",
  "why": "<p>Un <b>tableau croisé dynamique</b> résume une longue liste en un court rapport. Vous n’écrivez aucune formule. Vous choisissez quel champ <b>regroupe</b> les lignes et quel champ <b>calculer</b>.</p>\n      <p><b>Lignes</b> détermine les groupes (une ligne par région). <b>Valeurs</b> détermine ce qui est calculé, et <b>Synthétiser par</b> choisit comment : <b>Somme</b> additionne, <b>Nombre</b> compte les entrées, <b>Moyenne</b> calcule la moyenne. Changez un champ et le rapport se reconstruit.</p>\n      <p>La source doit être un tableau propre : une seule ligne d’en-têtes, sans ligne ni colonne vide. Cliquez à l’intérieur, puis Insertion > Tableau croisé dynamique.</p>",
  "quiz": {
   "q": "Dans un tableau croisé dynamique des ventes totales par région, que met-on dans Valeurs ?",
   "opts": [
    "Les ventes, synthétisées par Somme",
    "La région",
    "Le produit"
   ]
  },
  "guided": {
   "task": "Créez un tableau croisé dynamique qui affiche le <b>total des ventes pour chaque région</b>.",
   "steps": [
    "Cliquez dans les données.",
    "Onglet Insertion, puis Tableau croisé dynamique.",
    "Placez Region dans Lignes et Sales dans Valeurs."
   ]
  },
  "unguided": {
   "task": "Créez un tableau croisé dynamique qui affiche <b>le nombre de ventes de chaque produit</b>.",
   "hint": "Lignes : Product. Valeurs : Sales, mais synthétisées par Nombre au lieu de Somme."
  },
  "real": "Dans Excel, construisez le même rapport en faisant glisser les champs dans les zones Lignes et Valeurs, puis faites un clic droit sur le tableau et choisissez Actualiser après une modification des données."
 }
};
