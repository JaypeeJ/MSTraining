window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.project = {
 "link-tasks": {
  "title": "Relier les tâches par des dépendances",
  "summary": "Laisser les prédécesseurs, et non des dates saisies, décider du calendrier.",
  "group": "Dépendances et contraintes",
  "why": "<p>Un plan de projet, ce sont des tâches et des <b>dépendances</b>. Un <b>prédécesseur</b> est une tâche qui doit se terminer avant qu’une autre commence (fin-début). Reliez les tâches, et Project calcule pour vous chaque début et chaque fin.</p>\n      <p>Ne saisissez jamais les dates de début à la main. Quand une tâche prend du retard, les tâches liées se décalent automatiquement. Les tâches qui ne dépendent <b>pas</b> l’une de l’autre peuvent se dérouler en <b>parallèle</b>, ce qui raccourcit le projet.</p>\n      <p>Sélectionnez des tâches (clic, puis Maj+clic) et utilisez <b>Lier les tâches</b> pour une chaîne simple. Pour le reste, saisissez les numéros des prédécesseurs dans la colonne Prédécesseurs, séparés par des virgules.</p>",
  "quiz": {
   "q": "La tâche B a la tâche A comme prédécesseur. Que signifie cela ?",
   "opts": [
    "B ne peut pas commencer avant la fin de A",
    "A et B commencent toujours ensemble",
    "B doit être plus courte que A"
   ]
  },
  "guided": {
   "task": "Reliez les quatre tâches pour que chacune commence à la fin de la précédente. Le projet doit se terminer au <b>jour 11</b>.",
   "steps": [
    "Cliquez sur la première tâche, puis Maj+clic sur la dernière.",
    "Cliquez sur Lier les tâches.",
    "Vérifiez le jour de fin dans la barre d’état."
   ]
  },
  "unguided": {
   "task": "B suit A. <b>C et D suivent tous deux B</b> et peuvent se dérouler en parallèle. <b>E suit à la fois C et D</b>.",
   "hint": "Saisissez les numéros des prédécesseurs dans la colonne Prédécesseurs. E en a besoin de deux, comme 3,4."
  },
  "real": "Dans Project, sélectionnez des tâches et utilisez Lier les tâches pour les relier. Double-cliquez sur une tâche et ouvrez l’onglet Prédécesseurs pour changer le type de lien."
 },
 "critical-path": {
  "title": "Trouver et raccourcir le chemin critique",
  "summary": "Seule la chaîne de tâches la plus longue fixe la date de fin.",
  "group": "Dépendances et contraintes",
  "why": "<p>Le <b>chemin critique</b> est la chaîne de tâches liées la plus longue. C’est lui qui détermine la date de fin du projet. Une tâche critique a une <b>marge nulle</b> : si elle prend un jour de retard, le projet entier prend un jour de retard.</p>\n      <p>Les autres tâches ont une <b>marge</b> : du temps disponible qu’elles peuvent utiliser sans repousser la fin. Raccourcir une tâche qui a de la marge ne change rien. Pour finir plus tôt, il faut raccourcir une tâche <b>critique</b>.</p>\n      <p>Activez <b>Tâches critiques</b> pour mettre le chemin en évidence en rouge, et regardez-le en premier. Après une modification, le chemin critique peut passer sur une autre chaîne : vérifiez de nouveau.</p>",
  "quiz": {
   "q": "Vous raccourcissez de 2 jours une tâche qui n’est pas sur le chemin critique. Que devient la date de fin ?",
   "opts": [
    "Elle ne change pas",
    "Elle avance de 2 jours",
    "Elle recule de 2 jours"
   ]
  },
  "guided": {
   "task": "Le lancement est au <b>jour 12</b> mais doit avoir lieu au plus tard au <b>jour 10</b>. Raccourcissez le calendrier pour que le projet se termine au plus tard au jour 10.",
   "steps": [
    "Cliquez sur Tâches critiques pour mettre le chemin en rouge.",
    "Choisissez une tâche rouge et raccourcissez sa durée.",
    "Vérifiez que le jour de fin est 10 ou moins."
   ]
  },
  "unguided": {
   "task": "Le projet se termine au <b>jour 16</b>. Ramenez-le au <b>jour 13 ou avant</b>.",
   "hint": "Affichez d’abord les tâches critiques. La chaîne la plus longue fixe la fin."
  },
  "real": "Dans Project, cochez Tâches critiques dans l’onglet Format. Project affiche aussi la marge dans la colonne Marge totale du tableau Planning."
 },
 "milestone": {
  "title": "Ajouter un jalon",
  "summary": "Un repère de durée nulle pour le moment qui compte.",
  "group": "Dépendances et contraintes",
  "why": "<p>Un <b>jalon</b> est une tâche de <b>durée nulle</b>. Il marque un moment, comme « Lancement » ou « Approbation reçue », et non un travail. Il apparaît sous la forme d’un losange sur le diagramme.</p>\n      <p>Reliez un jalon au travail qui doit être terminé avant lui. Il se déplace alors automatiquement lorsque le calendrier change, et vous voyez toujours la vraie date de l’événement.</p>\n      <p>Pour en créer un, ajoutez une tâche, nommez-la, mettez sa durée à 0 et indiquez son prédécesseur.</p>",
  "quiz": {
   "q": "Qu’est-ce qui distingue une tâche jalon ?",
   "opts": [
    "Sa durée est nulle, donc elle marque un moment",
    "Elle n’a aucun prédécesseur",
    "Elle est toujours sur le chemin critique"
   ]
  },
  "guided": {
   "task": "Ajoutez un jalon nommé <b>Launch</b> qui survient juste après <b>Build</b>.",
   "steps": [
    "Cliquez sur Ajouter une tâche.",
    "Nommez-la Launch et mettez la durée à 0.",
    "Indiquez comme prédécesseur Build (tâche 2)."
   ]
  },
  "unguided": {
   "task": "Ajoutez un jalon nommé <b>Go-live</b> après la dernière tâche, <b>Training</b>.",
   "hint": "Durée nulle, avec Training comme prédécesseur."
  },
  "real": "Dans Project, saisissez 0 comme durée et la tâche devient un jalon, ou cochez « Marquer la tâche comme jalon » dans les Informations sur la tâche."
 },
 "lag": {
  "title": "Ajouter un délai entre des tâches liées",
  "summary": "Attendre un nombre de jours fixe, comme le séchage de la peinture, avant la tâche suivante.",
  "group": "Dépendances et contraintes",
  "why": "<p>Tous les écarts ne sont pas du travail. La peinture doit <b>sécher</b> avant d’aménager une pièce. Cette attente est un <b>délai</b> : un nombre de jours fixe entre la fin d’une tâche et le début de la suivante.</p>\n      <p>Un délai n’est pas une tâche. Une tâche mobilise des personnes ; un délai mobilise du temps. Donnez à l’attente ses propres jours sur le lien, plutôt que d’inventer une tâche « attendre » que personne n’exécute.</p>\n      <p>Utilisez un délai <b>négatif</b> (appelé avance) lorsque la tâche suivante peut chevaucher la fin de la précédente. N’utilisez un délai que là où l’attente est réelle, car chaque jour de délai repousse la date de fin.</p>",
  "quiz": {
   "q": "La peinture doit sécher un jour avant d’aménager la pièce. Que faut-il ajouter ?",
   "opts": [
    "Un délai d’un jour sur le lien de Séchage vers Aménagement",
    "Une tâche « Attendre » d’une journée",
    "Rien, les tâches sont déjà liées"
   ]
  },
  "guided": {
   "task": "La pièce a besoin d’<b>un jour</b> de délai entre <b>Dry</b> (tâche 2) et <b>Furnish</b> (tâche 3). Vérifiez que le projet se termine au <b>jour 7</b>.",
   "steps": [
    "Sélectionnez la tâche Furnish.",
    "Réglez son délai après la tâche 2 à 1 jour.",
    "Vérifiez le jour de fin dans la barre d’état."
   ]
  },
  "unguided": {
   "task": "Les tests et la validation ont besoin de <b>deux jours de délai</b>, et non d’une tâche. Réglez le délai de <b>Sign-off</b> (tâche 3) après <b>Test</b> (tâche 2), et faites en sorte que le projet se termine au <b>jour 9</b>.",
   "hint": "Ajoutez le délai sur le lien plutôt qu’une nouvelle tâche. Vérifiez la fin."
  },
  "real": "Dans Project, ouvrez les Informations sur la tâche, allez dans l’onglet Prédécesseurs, et saisissez le délai après le prédécesseur, comme FD+1 jours."
 },
 "constraints": {
  "title": "Définir une contrainte de début au plus tôt",
  "summary": "Retenir une tâche jusqu’à une date réelle, même si ses liens permettraient plus tôt.",
  "group": "Dépendances et contraintes",
  "why": "<p>Parfois une tâche ne peut pas commencer avant une date fixe : un fournisseur livre le 6, un lieu ouvre le 10, un paiement est débloqué le 1er. Une <b>contrainte</b> retient la tâche jusqu’à cette date, même si ses liens permettraient de commencer plus tôt.</p>\n      <p>Une contrainte est un engagement : réservez-les aux dates externes réelles. Trop de contraintes masquent la logique du plan, et le calendrier cesse de réagir aux changements.</p>\n      <p>Une contrainte peut repousser la fin, donc vérifiez le jour de fin après en avoir ajouté une.</p>",
  "quiz": {
   "q": "La livraison arrive au jour 6, mais le lien ferait commencer l’installation au jour 3. Que faut-il utiliser ?",
   "opts": [
    "Une contrainte de début au plus tôt au jour 6 sur l’installation",
    "Supprimer le lien",
    "Raccourcir la tâche d’installation"
   ]
  },
  "guided": {
   "task": "Le fournisseur livre au <b>jour 6</b>. Réglez la tâche <b>Install</b> (tâche 2) pour qu’elle commence au plus tôt au jour 6, et vérifiez que la fin est au jour 9.",
   "steps": [
    "Sélectionnez la tâche Install.",
    "Réglez Début au plus tôt sur 6.",
    "Vérifiez le jour de fin."
   ]
  },
  "unguided": {
   "task": "Le lieu ouvre au <b>jour 4</b>, donc la tâche <b>Setup</b> (tâche 2) ne peut pas commencer plus tôt. Définissez la contrainte et faites en sorte que le projet se termine au <b>jour 7</b>.",
   "hint": "Réglez le premier jour de début sur Setup. Vérifiez la fin."
  },
  "real": "Dans Project, ouvrez les Informations sur la tâche, choisissez l’onglet Avancé, et réglez le Type de contrainte sur Début au plus tôt avec une date."
 },
 "baseline": {
  "title": "Enregistrer une référence et suivre les retards",
  "summary": "Garder le plan initial pour voir ce qui a bougé.",
  "group": "Dépendances et contraintes",
  "why": "<p>Un plan change. Sans trace de l’original, vous ne pouvez pas savoir si une tâche est en retard ou si elle était prévue ainsi depuis le début. Une <b>référence</b> est une copie enregistrée des dates de début et de fin du plan.</p>\n      <p>Enregistrez la référence <b>une seule fois</b>, lorsque le plan est accepté. Ensuite, le calendrier montre l’écart entre le plan et la réalité, pour que vous signaliez les retards honnêtement et tôt.</p>\n      <p>Enregistrer une nouvelle référence remplace l’ancienne. Ne le faites que lorsque l’équipe a accepté un nouveau plan, et non pour masquer un retard.</p>",
  "quiz": {
   "q": "Une tâche a été décalée de deux jours par rapport au prévu. Qu’est-ce qui vous le montre ?",
   "opts": [
    "L’écart entre la référence enregistrée et le calendrier actuel",
    "La couleur de la tâche",
    "Demander à l’équipe comment elle se sent"
   ]
  },
  "guided": {
   "task": "Enregistrez maintenant la référence, puis <b>allongez Paint</b> (tâche 1) à 5 jours. Vérifiez que la tâche décalée apparaît.",
   "steps": [
    "Enregistrez la référence.",
    "Passez Paint à 5 jours.",
    "Regardez les tâches décalées dans la barre d’état."
   ]
  },
  "unguided": {
   "task": "Enregistrez la référence, puis passez la tâche <b>Test</b> (tâche 2) à 4 jours. Seuls <b>Test</b> et la tâche qui la suit doivent apparaître comme décalés, pas <b>Build</b>.",
   "hint": "Enregistrez d’abord la référence, puis modifiez Test. Vérifiez quelles tâches affichent un décalage."
  },
  "real": "Dans Project, choisissez Projet > Définir la référence, puis utilisez le tableau Écarts pour comparer les dates prévues et actuelles après les modifications."
 },
 "resources": {
  "title": "Affecter des personnes et repérer un conflit",
  "summary": "Une personne ne peut pas faire deux tâches en même temps.",
  "group": "Ressources et charge",
  "why": "<p>Les tâches demandent des <b>personnes</b> autant que du temps. Affectez chaque tâche à la personne qui la fera. Un <b>conflit</b> survient lorsqu’une personne est planifiée sur deux tâches le même jour. Le plan paraît correct sur le papier, puis une personne se retrouve en double réservation.</p>\n      <p>Vérifiez les conflits après chaque modification du plan. Quand deux tâches entrent en conflit, vous avez trois options honnêtes : en confier une à quelqu’un d’autre, en repousser une, ou accepter le retard. Faites ce choix en connaissance de cause, plutôt que de laisser le calendrier se dégrader sans que personne ne le voie.</p>\n      <p>Deux tâches qui ne se chevauchent pas dans le temps ne sont pas en conflit, même si la même personne les fait. La vérification se fait sur les dates, et non sur la liste.</p>",
  "quiz": {
   "q": "Ana est affectée à deux tâches qui ont toutes deux lieu au jour 4. Quel est le problème ?",
   "opts": [
    "Elle est en double réservation, donc une des tâches prendra du retard",
    "Aucun, les tâches peuvent partager une personne librement",
    "Le plan se termine plus tôt que prévu"
   ]
  },
  "guided": {
   "task": "Affectez <b>Build</b> et <b>Docs</b> à <b>Ana</b>. Docs a lieu du jour 0 au jour 2 et Build du jour 3 au jour 7, donc il n’y a pas de conflit. Affectez ensuite <b>Test</b> à <b>Ana</b> aussi : il a lieu du jour 4 au jour 6, ce qui entre en conflit avec Build. Résolvez-le en faisant commencer Test après Build.",
   "steps": [
    "Cliquez sur Build, saisissez Ana comme ressource.",
    "Cliquez sur Docs et Test, et affectez Ana à chacun.",
    "Cliquez sur Test et réglez Pas avant le jour à 8."
   ]
  },
  "unguided": {
   "task": "Deux développeurs, <b>Ben</b> et <b>Cy</b>, ont chacun deux tâches. Répartissez les tâches pour que personne ne soit en double réservation, sans déplacer aucune tâche.",
   "hint": "Repérez les tâches qui se chevauchent dans le temps. Mettez les tâches qui se chevauchent sur des personnes différentes."
  },
  "real": "Dans Microsoft Project, utilisez la Feuille de ressources pour ajouter des personnes, affectez-les dans la colonne Noms des ressources, puis ouvrez la vue Utilisation des ressources. Le rouge indique une surcharge."
 },
 "workload": {
  "title": "Résoudre un conflit en déplaçant une tâche",
  "summary": "Repousser une tâche, et vérifier que le conflit a vraiment disparu.",
  "group": "Ressources et charge",
  "why": "<p>Lorsqu’une personne est en double réservation, la solution consiste en général à déplacer une tâche. Choisissez celle qui a la plus grande <b>marge</b>, celle qui peut bouger sans retarder la fin. Déplacer une tâche du chemin critique déplace tout le projet.</p>\n      <p>Après tout déplacement, vérifiez à nouveau. Un déplacement peut résoudre un conflit et en créer un autre, donc contrôlez le plan entier, pas seulement la tâche déplacée.</p>\n      <p>Notez ce que vous avez modifié et pourquoi. La personne qui lira le plan ensuite ne devrait pas avoir à reconstituer vos raisons.</p>",
  "quiz": {
   "q": "Deux tâches entrent en conflit pour la même personne. Laquelle faut-il déplacer ?",
   "opts": [
    "Celle qui a de la marge et ne retardera pas la fin",
    "La tâche critique, car c’est la plus importante",
    "Celle qui est listée en premier"
   ]
  },
  "guided": {
   "task": "Ben est en double réservation sur <b>Review</b> et <b>Report</b>, qui ont lieu tous deux au jour 6. Résolvez le conflit sans repousser la fin du projet au-delà du jour 10. Repousser Report ferait reculer la fin, donc réaffectez-le plutôt à <b>Cy</b>.",
   "steps": [
    "Cliquez sur Report et mettez sa ressource à Cy.",
    "Vérifiez que le conflit a disparu et que la fin est toujours au jour 10 ou avant."
   ]
  },
  "unguided": {
   "task": "Cy est en double réservation sur <b>Build</b> et <b>Demo</b>. Résolvez le conflit en déplaçant la tâche qui a le plus de marge, et gardez la fin au jour 9 ou avant.",
   "hint": "Regardez la marge de chaque tâche. Déplacez celle qui n’affecte pas la fin."
  },
  "real": "Dans Microsoft Project, sélectionnez une tâche et regardez sa Marge totale dans le tableau Planning. Utilisez la vue Utilisation des ressources pour voir le conflit, et Nivellement des ressources seulement si vous acceptez les changements de calendrier qu’il produit."
 },
 "calendar": {
  "title": "Planifier autour d’une date fixe",
  "summary": "Certaines tâches doivent avoir lieu un jour précis, et cela change le plan.",
  "group": "Ressources et charge",
  "why": "<p>Toutes les dates ne sont pas flexibles. Une <b>date fixe</b> (une livraison d’un fournisseur, une échéance légale, une conférence) doit être respectée ce jour-là. Réglez-la comme une contrainte sur la tâche, pour que le plan la respecte.</p>\n      <p>Une date « pas avant » empêche une tâche de commencer trop tôt, comme un test qui a besoin que le logiciel soit d’abord livré. Utilisez les contraintes avec parcimonie : chacune retire un peu de souplesse au plan.</p>\n      <p>Si une tâche à date fixe ne tient pas dans le plan, c’est le plan qui est faux, pas la date. Dites-le, et cherchez le compromis.</p>",
  "quiz": {
   "q": "Un fournisseur livre au jour 12 quoi qu’il arrive. Comment le plan doit-il le traiter ?",
   "opts": [
    "En réglant une date fixe au jour 12 sur la tâche de livraison",
    "En l’ignorant et en espérant qu’il arrive à l’heure",
    "En faisant commencer la tâche de livraison au jour 1"
   ]
  },
  "guided": {
   "task": "La <b>Livraison</b> arrive au jour 5 et ne doit pas commencer avant. Réglez Pas avant le jour de Livraison à 5, puis vérifiez que la tâche <b>Install</b> commence au jour 5 ou après.",
   "steps": [
    "Cliquez sur Livraison et réglez Pas avant le jour à 5.",
    "Vérifiez que Install commence au jour 5 ou après."
   ]
  },
  "unguided": {
   "task": "Le <b>Lieu</b> n’est libre qu’à partir du jour 6 (il ne doit pas commencer plus tôt), et <b>Setup</b> dépend du Lieu. Définissez la contrainte et gardez la fin au jour 10 ou avant.",
   "hint": "Réglez Pas avant le jour sur la tâche Lieu. Setup suit automatiquement."
  },
  "real": "Dans Microsoft Project, double-cliquez sur une tâche, ouvrez Avancé, et réglez une contrainte comme Doit commencer le ou Début au plus tôt. Vérifiez la colonne Type de contrainte."
 }
};
