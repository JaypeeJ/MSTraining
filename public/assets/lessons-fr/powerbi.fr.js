window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.powerbi = {
 "bar": {
  "title": "Créer un histogramme à partir de champs",
  "summary": "L’axe indique comment grouper, les valeurs indiquent quoi calculer.",
  "group": "Bases",
  "why": "<p>Un visuel de rapport se construit à partir des <b>champs</b> de vos données, et non de nombres saisis. Pour un histogramme, vous choisissez deux choses : l’<b>Axe</b> (comment grouper les barres, comme Region) et les <b>Valeurs</b> (ce qu’il faut mesurer, comme Amount).</p>\n      <p>Choisissez ensuite l’<b>agrégation</b> : <b>Somme</b> additionne les valeurs de chaque groupe, <b>Nombre</b> compte les lignes, et <b>Moyenne</b> calcule la moyenne. Les mêmes données donnent des réponses très différentes selon ce choix : vérifiez qu’il correspond à la question.</p>\n      <p>Le graphique est lié aux données : actualiser les données met le graphique à jour.</p>",
  "quiz": {
   "q": "Vous voulez le total des ventes pour chaque région. Que met-on sur l’Axe ?",
   "opts": [
    "Region",
    "Amount",
    "Units"
   ]
  },
  "guided": {
   "task": "Ajoutez un <b>histogramme</b> qui affiche le <b>total de Amount</b> pour chaque <b>Region</b>.",
   "steps": [
    "Cliquez sur Histogramme dans le volet Visualisations.",
    "Réglez l’Axe sur Region.",
    "Réglez les Valeurs sur Amount (l’agrégation est Somme)."
   ]
  },
  "unguided": {
   "task": "Ajoutez un <b>histogramme</b> qui affiche la <b>moyenne de Units</b> pour chaque <b>Product</b>.",
   "hint": "L’Axe est Product, les Valeurs sont Units, et changez l’agrégation en Moyenne."
  },
  "real": "Dans Power BI Desktop, cliquez sur un histogramme, puis faites glisser les champs dans les zones de l’axe Y et de l’axe X. Cliquez sur la liste déroulante d’un champ de valeur pour passer de Somme à Moyenne ou Nombre."
 },
 "slicer": {
  "title": "Filtrer un rapport avec un segment",
  "summary": "Un seul clic qui filtre tous les autres visuels.",
  "group": "Bases",
  "why": "<p>Un <b>segment</b> est un visuel qui filtre les <b>autres visuels</b> de la page. Cliquez sur une valeur, et chaque graphique et chaque carte se recalcule pour cette seule valeur.</p>\n      <p>C’est le <b>filtrage croisé</b> : les chiffres des cartes changent, mais les données ne changent pas. Effacez le segment, et tout revient à la vue complète.</p>\n      <p>Choisissez soigneusement le champ du segment. Un segment sur Product permet au lecteur de demander « et pour les seuls Pens ? » sans que vous ayez à construire un second rapport.</p>",
  "quiz": {
   "q": "Vous choisissez « Pens » dans un segment Product. Que devient l’histogramme de la page ?",
   "opts": [
    "Il se recalcule pour les seuls Pens",
    "Il est supprimé",
    "Rien, un segment n’est qu’un décor"
   ]
  },
  "guided": {
   "task": "Ajoutez un <b>segment Product</b> et sélectionnez <b>Pens</b>, pour que l’histogramme n’affiche que les ventes de Pens.",
   "steps": [
    "Cliquez sur Segment dans le volet Visualisations.",
    "Réglez son Champ sur Product.",
    "Cliquez sur Pens dans le segment."
   ]
  },
  "unguided": {
   "task": "Ajoutez un <b>segment Region</b> et sélectionnez <b>North</b>, pour que la carte affiche le total Units de North.",
   "hint": "La carte est déjà là. Ajoutez le segment, réglez son champ, cliquez sur North."
  },
  "real": "Dans Power BI Desktop, ajoutez un visuel Segment, faites glisser un champ dedans, et Ctrl+clic pour choisir plusieurs valeurs. Utilisez Modifier les interactions pour choisir les visuels qu’il filtre."
 },
 "measure": {
  "title": "Créer une mesure",
  "summary": "Un calcul réutilisable qui respecte toujours les filtres.",
  "group": "Bases",
  "why": "<p>Une <b>mesure</b> est un calcul nommé écrit en <b>DAX</b>, comme <code>Total Units = SUM(Sales[Units])</code>. Vous la définissez une fois et l’utilisez dans n’importe quel visuel.</p>\n      <p>Les mesures sont calculées <b>lorsque le rapport est consulté</b>, donc elles réagissent automatiquement aux segments et aux filtres. Un nombre saisi dans une cellule ne le ferait pas.</p>\n      <p>Débuts courants : <code>SUM(Sales[Col])</code> additionne une colonne, <code>AVERAGE(Sales[Col])</code> en fait la moyenne, et <code>COUNTROWS(Sales)</code> compte les lignes. Donnez aux mesures des noms clairs, car les lecteurs les verront dans la liste des champs.</p>",
  "quiz": {
   "q": "Pourquoi utiliser une mesure plutôt que de taper un total dans une carte ?",
   "opts": [
    "Une mesure se recalcule quand les filtres changent",
    "Les nombres saisis ne peuvent pas être affichés",
    "Les mesures sont plus rapides à taper"
   ]
  },
  "guided": {
   "task": "Créez une mesure <b>Total Units</b> = <b>SUM(Sales[Units])</b> et affichez-la dans une <b>carte</b>.",
   "steps": [
    "Cliquez sur Nouvelle mesure, saisissez le nom et la formule, puis Enregistrer.",
    "Cliquez sur Carte dans le volet Visualisations.",
    "Choisissez Total Units sous « Ou une mesure »."
   ]
  },
  "unguided": {
   "task": "Créez une mesure <b>Average Order</b> = <b>AVERAGE(Sales[Amount])</b> et affichez-la dans une <b>carte</b>.",
   "hint": "Nouvelle mesure, puis une carte, puis choisissez la mesure dans les paramètres de la carte."
  },
  "real": "Dans Power BI Desktop, utilisez Accueil > Nouvelle mesure et saisissez la formule dans la barre de formule. Essayez-la avec des segments pour voir la valeur changer."
 },
 "page-filter": {
  "title": "Filtrer une page entière",
  "summary": "Un seul filtre qui s’applique à tous les visuels de la page à la fois.",
  "group": "Filtrer et lire les rapports",
  "why": "<p>Un <b>filtre de page</b> limite tous les visuels d’une page à la fois. Utilisez-le lorsque toute la page doit montrer une tranche des données, comme une seule région, plutôt que d’ajouter un segment à chaque graphique.</p>\n      <p>Un filtre de page est défini par l’auteur du rapport, et non par le lecteur : les lecteurs ne peuvent pas le modifier sur la page. Utilisez un segment lorsque les lecteurs doivent choisir la tranche eux-mêmes.</p>\n      <p>Vérifiez que le filtre est bien ce que vous pensez avant de partager le rapport. Une page qui montre une seule région, présentée comme « toutes les régions », induit en erreur tous ceux qui la lisent.</p>",
  "quiz": {
   "q": "Vous voulez que chaque graphique de la page North ne montre que les données de North, sans choix pour le lecteur. Que utilisez-vous ?",
   "opts": [
    "Un filtre de page sur Region = North",
    "Un segment sur Region",
    "Masquer les autres régions en modifiant le graphique"
   ]
  },
  "guided": {
   "task": "Filtrez toute la page sur <b>North</b> seulement, pour que l’histogramme affiche le total Amount de North.",
   "steps": [
    "Choisissez Region comme champ du filtre de page.",
    "Choisissez North comme valeur."
   ]
  },
  "unguided": {
   "task": "Réglez un filtre de page pour que la page n’affiche que les ventes de <b>Pens</b> (Product = Pens). L’histogramme doit alors afficher le total Pens pour chaque Region.",
   "hint": "Le champ du filtre de page est Product, avec la valeur Pens."
  },
  "real": "Dans Power BI Desktop, faites glisser un champ dans le volet Filtres sur cette page et choisissez la valeur. Le filtre s’applique à chaque visuel de cette page."
 },
 "table-totals": {
  "title": "Lire des chiffres exacts dans un tableau",
  "summary": "Un tableau montre chaque valeur et son total, là où un graphique ne fait qu’esquisser.",
  "group": "Filtrer et lire les rapports",
  "why": "<p>Un graphique montre une forme, mais un <b>tableau</b> montre des valeurs exactes. Lorsqu’un lecteur a besoin du chiffre précis pour chaque groupe, ou d’un total à comparer avec un autre rapport, utilisez un tableau.</p>\n      <p>Un bon tableau a une <b>ligne de total</b>, pour que le lecteur puisse vérifier que les parties font bien le tout. Gardez les colonnes à ce dont le lecteur a besoin ; un tableau de douze colonnes est difficile à lire.</p>\n      <p>Arrondissez seulement à la présentation, et non dans les données. Arrondir avant de totaliser peut faire que le total diffère des parties, ce que les lecteurs remarquent.</p>",
  "quiz": {
   "q": "Un lecteur a besoin des ventes exactes par région et d’une vérification de leur somme. Que faut-il utiliser ?",
   "opts": [
    "Un tableau avec une ligne de total",
    "Un graphique en secteurs",
    "Une carte affichant un seul nombre"
   ]
  },
  "guided": {
   "task": "Ajoutez un tableau du total de <b>Amount</b> par <b>Region</b>. Le tableau doit se terminer par une ligne de total.",
   "steps": [
    "Ajoutez un visuel Tableau.",
    "Réglez son Grouper par sur Region et ses Valeurs sur Amount."
   ]
  },
  "unguided": {
   "task": "Ajoutez un tableau du total de <b>Units</b> par <b>Product</b>, et vérifiez que la ligne Total est égale à la somme des lignes de produit.",
   "hint": "Grouper par Product et additionner Units. La ligne de total doit égaler les autres lignes additionnées."
  },
  "real": "Dans Power BI Desktop, choisissez le visuel Tableau, faites glisser les champs dans Colonnes, et activez Totaux dans le volet Mise en forme pour afficher une ligne de total."
 },
 "status-colour": {
  "title": "Montrer si l’objectif est atteint",
  "summary": "Colorer une valeur selon qu’elle a atteint son objectif.",
  "group": "Filtrer et lire les rapports",
  "why": "<p>Un nombre seul ne dit pas s’il est bon. Définissez un <b>objectif</b>, puis montrez si la valeur est <b>dans les temps</b> (égale ou supérieure à l’objectif) ou <b>en dessous</b>. Le lecteur voit la réponse d’un coup d’œil.</p>\n      <p>Choisissez un objectif sur lequel les personnes se sont mises d’accord avant de colorer quoi que ce soit. Un objectif choisi après la publication des résultats ne sert qu’à les justifier.</p>\n      <p>Une valeur vide n’est pas un zéro. Si le chiffre manque, affichez-le comme inconnu, et non en rouge, pour qu’un trou dans les données ne soit pas pris pour un échec.</p>",
  "quiz": {
   "q": "Les ventes sont de 92 pour un objectif de 100. Que doit afficher l’état ?",
   "opts": [
    "En dessous de l’objectif",
    "Dans les temps",
    "Inconnu"
   ]
  },
  "guided": {
   "task": "Le total de North est de <b>550</b> pour un objectif de <b>500</b>. Enregistrez son état sur le rapport sous la clé north.",
   "steps": [
    "Ajoutez une carte pour le total, choisissez sa valeur et son agrégation, puis sélectionnez-la.",
    "Saisissez la clé north et l’objectif 500, puis cliquez sur Enregistrer l’état."
   ]
  },
  "unguided": {
   "task": "Vérifiez deux régions par rapport à un objectif de <b>200</b> : South vaut <b>400</b> et West vaut <b>70</b>. Enregistrez chaque état, et vérifiez qu’une valeur manquante s’affiche comme inconnue, et non en dessous.",
   "hint": "South est égal ou supérieur à 200. West est en dessous. Une valeur vide est inconnue. Enregistrez chacune avec sa propre clé."
  },
  "real": "Dans Power BI Desktop, utilisez la mise en forme conditionnelle sur un tableau ou une carte, avec des règles comme « supérieur ou égal à » votre objectif, pour colorer les valeurs automatiquement."
 }
};
