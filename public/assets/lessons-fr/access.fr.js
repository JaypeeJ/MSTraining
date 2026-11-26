window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.access = {
 "tables": {
  "title": "Créer une table avec une clé primaire",
  "summary": "Une table par sujet, les bons types de données et une clé unique.",
  "group": "Bases",
  "why": "<p>Une base de données range chaque type d’élément dans sa <b>propre table</b> : les clients dans l’une, les commandes dans une autre. Chaque ligne est un <b>enregistrement</b>, et chaque colonne un <b>champ</b>.</p>\n      <p>Chaque table a besoin d’une <b>clé primaire</b> : un champ dont la valeur est <b>unique pour chaque enregistrement</b>, comme CustomerID. Les noms ne sont pas uniques : deux enregistrements « Ana » seraient ambigus. Le type <b>NuméroAuto</b> crée des numéros uniques pour vous.</p>\n      <p>Choisissez le <b>type de données</b> avec soin. Les nombres se trient et s’additionnent, les dates se classent dans l’ordre du temps, et Oui/Non contient vrai ou faux. Du texte dans un champ numérique, ou des nombres enregistrés comme texte, cassent le tri et les calculs ensuite.</p>",
  "quiz": {
   "q": "Pourquoi Name est-il une mauvaise clé primaire pour une table Clients ?",
   "opts": [
    "Deux clients peuvent avoir le même nom, donc il n’est pas unique",
    "Les champs texte ne peuvent pas être des clés",
    "Les noms changent de longueur"
   ]
  },
  "guided": {
   "task": "Créez une table <b>Customers</b> avec : <b>CustomerID</b> (NuméroAuto, clé primaire), <b>Name</b> (Texte court), <b>Email</b> (Texte court), <b>Joined</b> (Date/Heure).",
   "steps": [
    "Cliquez sur Création de table dans l’onglet Créer.",
    "Saisissez le nom de la table et les quatre champs, en choisissant chaque type.",
    "Cochez Clé primaire sur CustomerID, puis cliquez sur Enregistrer."
   ]
  },
  "unguided": {
   "task": "Créez une table <b>Products</b> avec <b>ProductID</b> (NuméroAuto, clé), <b>ProductName</b> (Texte court), <b>Price</b> (Nombre) et <b>InStock</b> (Oui/Non).",
   "hint": "Choisissez Nombre pour Price et Oui/Non pour InStock. Marquez ProductID comme clé."
  },
  "real": "Dans Access, ouvrez Créer > Création de table, définissez un champ comme clé avec l’icône de clé, et essayez de saisir du texte dans un champ Nombre pour voir qu’il le refuse."
 },
 "relationships": {
  "title": "Relier des tables",
  "summary": "Relier des tables par une clé, sans répéter les données.",
  "group": "Bases",
  "why": "<p>Si chaque commande enregistre le nom et l’adresse du client, les mêmes informations sont répétées et peuvent se contredire. Il vaut mieux que la commande ne garde que l’<b>identifiant</b> du client, et qu’une <b>relation</b> la lie à la table Customers.</p>\n      <p>Le côté « un » est la <b>clé primaire</b> (Customers.CustomerID). Le côté « plusieurs » contient une <b>clé étrangère</b> (Orders.CustomerID). Un client peut avoir plusieurs commandes.</p>\n      <p>Cochez <b>Imposer l’intégrité référentielle</b> pour qu’Access refuse une commande pour un client qui n’existe pas. La relation permet ensuite à une requête de rassembler les données des clients et des commandes.</p>",
  "quiz": {
   "q": "Que fait une clé étrangère comme Orders.CustomerID ?",
   "opts": [
    "Elle relie chaque commande à un seul enregistrement client",
    "Elle rend chaque numéro de commande unique",
    "Elle stocke l’adresse complète du client"
   ]
  },
  "guided": {
   "task": "Reliez <b>Customers.CustomerID</b> (un) à <b>Orders.CustomerID</b> (plusieurs) et <b>imposez l’intégrité référentielle</b>.",
   "steps": [
    "Cliquez sur Relations dans Outils de base de données.",
    "Choisissez Customers.CustomerID comme côté « un » et Orders.CustomerID comme côté « plusieurs ».",
    "Cochez Imposer l’intégrité référentielle et cliquez sur Créer."
   ]
  },
  "unguided": {
   "task": "Reliez <b>Authors.AuthorID</b> à <b>Books.AuthorID</b>, avec l’intégrité référentielle imposée.",
   "hint": "La table de la clé est le côté « un »."
  },
  "real": "Dans Access, ouvrez Outils de base de données > Relations, faites glisser un champ clé sur l’autre, et cochez Imposer l’intégrité référentielle."
 },
 "query": {
  "title": "Poser une question avec une requête",
  "summary": "Choisir les champs, définir les critères, trier et exécuter.",
  "group": "Interroger",
  "why": "<p>Une <b>requête</b> pose une question à vos tables et renvoie une liste de résultats. Elle ne modifie pas les données. Vous décidez de trois choses : quels <b>champs</b> afficher, quels <b>enregistrements</b> garder (les <b>critères</b>), et l’<b>ordre de tri</b>.</p>\n      <p>Les critères se placent sous le champ qu’ils testent. Un texte s’écrit tel quel, comme <code>London</code>, et les nombres peuvent utiliser des comparaisons comme <code>&gt;100</code>. Les critères sur plusieurs champs doivent <b>tous</b> être vrais.</p>\n      <p>Enregistrez la requête pour la relancer plus tard. Les résultats reflètent toujours les données actuelles.</p>",
  "quiz": {
   "q": "Que fait une requête qui renvoie les clients de Londres à la table Customers ?",
   "opts": [
    "Rien : elle lit seulement les données et les affiche",
    "Elle supprime les clients qui ne sont pas de Londres",
    "Elle déplace les clients de Londres dans une nouvelle table"
   ]
  },
  "guided": {
   "task": "Affichez le <b>Name</b> et la <b>City</b> des clients de <b>London</b>, triés par <b>Name</b> de A à Z. Exécutez-la.",
   "steps": [
    "Cliquez sur Création de requête et choisissez Customers.",
    "Cochez Name et City, puis saisissez London sous le critère de City.",
    "Triez par Name croissant et cliquez sur Exécuter."
   ]
  },
  "unguided": {
   "task": "Affichez le <b>OrderID</b> et le <b>Total</b> des commandes <b>supérieures à 100</b>, <b>plus grand Total en premier</b>. Exécutez-la.",
   "hint": "Le critère de Total est >100, et le tri de Total est décroissant."
  },
  "real": "Dans Access, ouvrez Créer > Création de requête, ajoutez une table, double-cliquez sur les champs pour les placer dans la grille, et remplissez la ligne Critères. Passez en Affichage SQL pour voir la même requête en SQL."
 },
 "join": {
  "title": "Joindre deux tables dans une requête",
  "summary": "Afficher le nom d’un client à côté de ses commandes, grâce à la relation.",
  "group": "Joindre et saisir",
  "why": "<p>Vos données sont dans des tables séparées : les clients dans l’une, les commandes dans une autre. Une <b>jointure</b> les rassemble pour une question, en reliant chaque commande à son client par la clé de la <b>relation</b>.</p>\n      <p>La clé doit correspondre des deux côtés. Une commande enregistre l’identifiant du client, et la requête utilise cet identifiant pour trouver le nom. Affichez un champ de chaque table lorsque vous avez besoin des deux moitiés de l’information.</p>\n      <p>Dans une requête jointe, les champs s’écrivent avec leur table, comme Customers.Name, pour qu’Access sache d’où vient chacun.</p>",
  "quiz": {
   "q": "Vous voulez afficher chaque commande avec le nom du client. Qu’est-ce qui le permet ?",
   "opts": [
    "La relation entre Customers et Orders sur CustomerID",
    "Saisir le nom dans chaque commande",
    "Trier les commandes par nom"
   ]
  },
  "guided": {
   "task": "Affichez le <b>total de chaque commande</b> avec le <b>nom du client</b> qui l’a passée, pour les commandes de <b>Ana</b>.",
   "steps": [
    "Ouvrez Création de requête et ajoutez Customers et Orders.",
    "Choisissez Customers.Name et Orders.Total comme champs.",
    "Sous Customers.Name, saisissez Ana, puis exécutez."
   ]
  },
  "unguided": {
   "task": "Affichez le <b>total de chaque commande</b> avec le <b>nom du client</b>, pour <b>toutes</b> les commandes supérieures à 100.",
   "hint": "Joignez les deux tables, choisissez Customers.Name et Orders.Total, et mettez le critère de Total à >100."
  },
  "real": "Dans Access, ouvrez Création de requête, ajoutez les deux tables (la relation trace une ligne de jointure), puis ajoutez les champs. Passez en Affichage SQL pour voir la jointure écrite."
 },
 "validation": {
  "title": "Bloquer les mauvaises données avec des règles",
  "summary": "Vérifier une valeur pendant la saisie, pour que les erreurs n’atteignent jamais la table.",
  "group": "Joindre et saisir",
  "why": "<p>Une base de données ne vaut que par ses données. Une <b>règle de validation</b> vérifie chaque valeur <b>avant</b> son enregistrement : un prix négatif ou un client manquant est refusé au moment de la saisie, au lieu d’être découvert des mois plus tard dans un rapport.</p>\n      <p>Règles courantes : <b>Required</b> (le champ doit avoir une valeur), <b>Positive</b> (un nombre supérieur à zéro, comme un prix), et <b>Unique</b> (deux enregistrements ne partagent pas la valeur, comme pour une clé). Définissez la règle sur le champ, et non sur le formulaire.</p>\n      <p>Lorsqu’une règle refuse une valeur, Access indique laquelle, pour que vous la corrigiez et enregistriez à nouveau.</p>",
  "quiz": {
   "q": "Un champ de prix ne doit jamais être nul ou négatif. Où l’imposez-vous ?",
   "opts": [
    "Par une règle de validation sur le champ Price",
    "Par une note demandant d’être prudent",
    "En vérifiant le rapport à la fin du mois"
   ]
  },
  "guided": {
   "task": "Ajoutez une règle de validation pour que le <b>Total</b> des <b>Orders</b> soit <b>supérieur à 0</b>. Essayez ensuite d’enregistrer une commande avec Total -5 (elle doit être refusée), puis une avec 40.",
   "steps": [
    "Ajoutez une règle Positive sur le champ Total.",
    "Essayez d’ajouter l’enregistrement avec -5. Access le refuse.",
    "Ajoutez l’enregistrement avec 40."
   ]
  },
  "unguided": {
   "task": "Rendez <b>Email</b> obligatoire dans <b>Customers</b>, puis ajoutez un client sans e-mail (il doit être refusé) et un autre avec <b>ana@x.com</b>.",
   "hint": "Ajoutez une règle Required sur Email, puis ajoutez l’enregistrement qui a une valeur."
  },
  "real": "Dans Access, ouvrez une table en Mode Création, sélectionnez un champ, et réglez Obligatoire sur Oui et Règle de validation sur quelque chose comme >0 dans les propriétés du champ."
 },
 "form": {
  "title": "Saisir des enregistrements avec un formulaire",
  "summary": "Un formulaire est une manière sûre de saisir les enregistrements, un par un.",
  "group": "Joindre et saisir",
  "why": "<p>Un <b>formulaire</b> est un écran pour saisir les enregistrements un par un, avec une case pour chaque champ. C’est plus simple et plus sûr que de taper directement dans une table, parce que les règles définies (validation, champs obligatoires) sont vérifiées pour chaque enregistrement.</p>\n      <p>Remplissez le formulaire de haut en bas, puis enregistrez. Le formulaire passe à un nouvel enregistrement vide, pour continuer sans perdre ce que vous avez saisi.</p>\n      <p>Utilisez le formulaire pour la saisie courante, et la table pour vérifier et modifier les lignes existantes.</p>",
  "quiz": {
   "q": "Pourquoi saisir de nouveaux clients avec un formulaire plutôt que directement dans la table ?",
   "opts": [
    "Le formulaire applique les règles de validation à chaque enregistrement",
    "Les formulaires sont le seul moyen d’enregistrer des données",
    "Les tables ne peuvent pas stocker de noms"
   ]
  },
  "guided": {
   "task": "Utilisez le formulaire pour ajouter un nouveau client : <b>Name Dee</b>, <b>Email dee@x.com</b>. Enregistrez-le.",
   "steps": [
    "Ouvrez le formulaire Customers.",
    "Saisissez Dee dans Name et dee@x.com dans Email.",
    "Enregistrez l’enregistrement."
   ]
  },
  "unguided": {
   "task": "Ajoutez deux clients avec le formulaire : <b>Eve</b> avec <b>eve@x.com</b>, puis <b>Fay</b> avec <b>fay@x.com</b>.",
   "hint": "Remplissez le formulaire, enregistrez, et remplissez-le à nouveau pour la deuxième personne."
  },
  "real": "Dans Access, utilisez Créer > Formulaire, ou sélectionnez une table et cliquez sur Formulaire. Appuyez sur Ctrl+S pour enregistrer, puis utilisez le navigateur d’enregistrements en bas pour passer de l’un à l’autre."
 }
};
