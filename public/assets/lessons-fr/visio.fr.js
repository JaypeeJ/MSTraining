window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.visio = {
 "shapes": {
  "title": "Choisir les bonnes formes d’organigramme",
  "summary": "Chaque forme a une signification, pour que le lecteur suive sans légende.",
  "group": "Diagrammes",
  "why": "<p>Dans un organigramme, la <b>forme fait partie du message</b>. Un ovale (Start/End, Début/Fin) marque le début ou la fin du processus, un rectangle est une action (Process, Processus), et un losange est une <b>décision</b> avec une question et deux sorties ou plus.</p>\n      <p>Avec la bonne forme, chacun lit votre diagramme de la même façon. Une décision dessinée en rectangle cache qu’il y a un choix.</p>\n      <p>Pour ajouter une forme, choisissez-la dans le volet Formes et cliquez sur la page. Forme sélectionnée, <b>commencez simplement à taper</b> pour l’étiqueter, puis appuyez sur Entrée.</p>",
  "quiz": {
   "q": "Quelle forme utilisez-vous pour une question oui/non dans un organigramme ?",
   "opts": [
    "Un losange (Decision, Décision)",
    "Un rectangle (Process, Processus)",
    "Un ovale (Start/End, Début/Fin)"
   ]
  },
  "guided": {
   "task": "Placez une forme <b>Start/End</b> étiquetée <b>Start</b>, un <b>Process</b> étiqueté <b>Pack order</b>, et une <b>Décision</b> étiquetée <b>Shipped?</b>.",
   "steps": [
    "Cliquez sur Start/End dans le volet Formes, puis cliquez sur la page.",
    "La forme étant sélectionnée, tapez Start et appuyez sur Entrée.",
    "Recommencez pour Process (Pack order) et Décision (Shipped?)."
   ]
  },
  "unguided": {
   "task": "Placez un <b>Process</b> étiqueté <b>Review request</b>, une <b>Décision</b> étiquetée <b>Valid?</b> et un <b>Start/End</b> étiqueté <b>End</b>.",
   "hint": "Choisissez la forme, cliquez sur la page, tapez l’étiquette, puis appuyez sur Entrée."
  },
  "real": "Dans Visio, ouvrez Fichier > Nouveau > Organigramme de base et comparez les noms des formes dans le volet Formes. Chaque forme a aussi une info-bulle qui explique sa signification."
 },
 "connect": {
  "title": "Relier des formes",
  "summary": "Les connecteurs restent attachés aux formes quand vous les déplacez.",
  "group": "Diagrammes",
  "why": "<p>Un <b>connecteur</b> est une ligne <b>collée</b> à deux formes. Déplacez une forme, et le connecteur la suit. Une ligne simple tracée près de deux formes resterait en place.</p>\n      <p>Choisissez l’outil <b>Connecteur</b>, cliquez sur la première forme, puis sur la suivante. Le sens compte : la flèche indique l’ordre du processus, donc reliez dans l’ordre où les choses se produisent.</p>\n      <p>Revenez à l’<b>Outil Pointeur</b> pour sélectionner et déplacer à nouveau les formes.</p>",
  "quiz": {
   "q": "Vous déplacez une forme à laquelle des connecteurs sont collés. Que se passe-t-il ?",
   "opts": [
    "Ils suivent la forme",
    "Ils restent à leur place",
    "Ils sont supprimés"
   ]
  },
  "guided": {
   "task": "Reliez <b>Start</b> à <b>Pack order</b>, puis <b>Pack order</b> à <b>End</b>, avec l’outil Connecteur.",
   "steps": [
    "Cliquez sur l’outil Connecteur dans l’onglet Accueil.",
    "Cliquez sur Start, puis sur Pack order.",
    "Cliquez sur Pack order, puis sur End."
   ]
  },
  "unguided": {
   "task": "Reliez les quatre étapes dans l’ordre : <b>Receive, Check, Approve, Archive</b>.",
   "hint": "Outil Connecteur, puis cliquez sur chaque paire dans l’ordre."
  },
  "real": "Dans Visio, faites glisser une forme après l’avoir reliée et observez le connecteur se retracer. Utilisez l’Outil Connecteur, puis l’Outil Pointeur dans l’onglet Accueil, pour passer de l’un à l’autre."
 },
 "decision": {
  "title": "Étiqueter les branches d’une décision",
  "summary": "Chaque sortie d’une décision a besoin d’une étiquette.",
  "group": "Diagrammes",
  "why": "<p>Une décision pose une question, donc chaque ligne qui en sort doit dire <b>quelle réponse</b> elle suit : Yes ou No. Sans étiquette, le lecteur doit deviner.</p>\n      <p>Reliez la décision à chaque résultat, puis cliquez sur un connecteur pour le sélectionner et <b>tapez son étiquette</b>. Vérifiez que les deux branches sont étiquetées et qu’elles mènent à des résultats différents.</p>\n      <p>Une décision a en général une entrée et deux sorties. Si vous avez besoin de plus de deux résultats, étiquetez clairement chacun.</p>",
  "quiz": {
   "q": "Pourquoi étiqueter les lignes qui sortent d’une forme de décision ?",
   "opts": [
    "Pour que les lecteurs sachent quelle réponse mène où",
    "Pour rendre les lignes plus épaisses",
    "Visio exige des étiquettes"
   ]
  },
  "guided": {
   "task": "Reliez <b>In stock?</b> aux deux résultats. Étiquetez la ligne vers <b>Ship order</b> <b>Yes</b> et la ligne vers <b>Back-order</b> <b>No</b>.",
   "steps": [
    "Utilisez l’outil Connecteur de la décision vers chaque résultat.",
    "Cliquez sur un connecteur pour le sélectionner.",
    "Tapez Yes ou No et appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Depuis <b>Approved?</b>, <b>Yes</b> mène à <b>Pay invoice</b> et <b>No</b> mène à <b>Reject</b>.",
   "hint": "Reliez chaque branche, puis sélectionnez le connecteur et tapez son étiquette."
  },
  "real": "Dans Visio, double-cliquez sur un connecteur pour y taper son étiquette. Déplacez l’étiquette en faisant glisser sa poignée jaune."
 },
 "lanes": {
  "title": "Montrer qui fait chaque étape avec des couloirs",
  "summary": "Indiquer le responsable de chaque étape pour voir les responsabilités d’un coup d’œil.",
  "group": "Diagrammes pour les personnes",
  "why": "<p>Un processus inspire davantage confiance quand on voit <b>qui</b> fait chaque étape. Un diagramme à couloirs regroupe les étapes par rôle, pour voir d’un coup où le travail passe d’une personne à une autre, et où il attend.</p>\n      <p>Donnez à chaque forme un <b>responsable</b> comme donnée de forme, plutôt que d’écrire le nom dans l’étiquette. L’étiquette dit ce qui se passe ; le responsable dit qui le fait. Vous pouvez ensuite vérifier que chaque étape a un responsable.</p>\n      <p>Les passages de relais sont les endroits où la plupart des processus cassent. Regardez chaque connecteur qui passe d’un responsable à un autre, et demandez-vous si le destinataire sait que le travail arrive.</p>",
  "quiz": {
   "q": "Pourquoi indiquer un responsable pour chaque étape du diagramme ?",
   "opts": [
    "Pour que le lecteur voie qui est responsable de chaque étape et où le travail change de mains",
    "Pour rendre les formes plus colorées",
    "Visio exige un responsable avant d’enregistrer le fichier"
   ]
  },
  "guided": {
   "task": "Donnez les responsables des étapes : <b>Receive order</b> et <b>Pack order</b> reviennent à <b>Warehouse</b>, et <b>Send invoice</b> revient à <b>Finance</b>.",
   "steps": [
    "Cliquez sur Receive order, puis réglez son responsable sur Warehouse dans les données de forme.",
    "Recommencez pour Pack order et Send invoice."
   ]
  },
  "unguided": {
   "task": "Attribuez les responsables pour que chaque couloir soit clair : <b>Approve refund</b> revient à <b>Manager</b>, et <b>Issue refund</b> revient à <b>Finance</b>.",
   "hint": "Sélectionnez chaque forme et réglez son responsable dans les données de forme."
  },
  "real": "Dans Visio, utilisez Insertion > Couloirs pour dessiner les couloirs, puis faites glisser chaque forme dans le couloir de son responsable. Les Données de forme contiennent des valeurs comme le responsable et le coût."
 },
 "orphans": {
  "title": "Trouver les étapes reliées à rien",
  "summary": "Une étape sans flèche entrante ni sortante est un trou dans le processus.",
  "group": "Diagrammes pour les personnes",
  "why": "<p>Chaque étape d’un organigramme doit être atteinte depuis quelque part et mener quelque part, sauf le début et la fin. Une forme <b>sans connecteur</b> est orpheline : soit une étape oubliée, soit un reste qui n’a plus sa place.</p>\n      <p>Vérifiez le diagramme une fois dessiné. Chaque étape doit avoir une flèche entrante (sauf le début) et une flèche sortante (sauf la fin). Chaque flèche manquante est une question : le processus s’arrête-t-il vraiment ici, ou une liaison a-t-elle disparu ?</p>\n      <p>Un diagramme avec des formes orphelines paraît terminé, mais décrit un processus qui ne peut pas fonctionner tel quel.</p>",
  "quiz": {
   "q": "Une étape de votre organigramme n’a aucune flèche entrante ou sortante. Que signifie cela ?",
   "opts": [
    "C’est un trou : l’étape est oubliée ou n’a pas sa place",
    "C’est une forme de décision normale",
    "Visio la reliera automatiquement"
   ]
  },
  "guided": {
   "task": "Trouvez l’étape reliée à rien, <b>Notify customer</b>, et reliez-la pour qu’elle suive <b>Ship order</b>. Le diagramme n’a alors plus d’orphelines.",
   "steps": [
    "Cherchez la forme qu’aucune flèche ne touche.",
    "Utilisez l’outil Connecteur pour relier Ship order à Notify customer."
   ]
  },
  "unguided": {
   "task": "Le diagramme contient une étape oubliée, <b>Archive file</b>. Reliez-la après <b>Close ticket</b> pour que le processus se termine correctement, sans orpheline.",
   "hint": "Reliez Close ticket à Archive file. Le diagramme n’a alors plus d’étape orpheline."
  },
  "real": "Dans Visio, utilisez les options de Validation du diagramme (onglet Processus) pour repérer les formes non reliées, et corrigez-les avant de partager le diagramme."
 },
 "shape-data": {
  "title": "Attacher des données aux formes",
  "summary": "Stocker les informations d’une étape sur l’étape elle-même, et non dans une liste séparée.",
  "group": "Diagrammes pour les personnes",
  "why": "<p>Les <b>données de forme</b> stockent des informations sur une forme : son responsable, sa durée, son coût, son système. La forme porte les informations, donc elles restent avec l’étape quand le diagramme est déplacé, copié ou réutilisé.</p>\n      <p>Utilisez les données de forme pour les informations qui varient d’une étape à l’autre. Gardez l’étiquette de la forme courte et lisible, et laissez les données contenir le détail. Un lecteur qui a besoin du coût d’une étape le trouve sans tableur séparé.</p>\n      <p>Soyez cohérent : utilisez le même nom pour le même type de donnée (toujours « owner », jamais un mélange de « owner » et « responsible ») pour pouvoir compter, filtrer ou faire un rapport plus tard.</p>",
  "quiz": {
   "q": "Où est-il le mieux de noter la durée de chaque étape ?",
   "opts": [
    "Comme donnée de forme sur cette étape",
    "Dans l’étiquette de la forme, mélangée au texte",
    "Dans un document séparé que personne ne met à jour"
   ]
  },
  "guided": {
   "task": "Notez la durée de <b>Review</b> comme <b>2 days</b> dans ses données de forme, sous le nom <b>time</b>.",
   "steps": [
    "Cliquez sur la forme Review.",
    "Ajoutez une donnée de forme : nommez-la time et réglez-la sur 2 days."
   ]
  },
  "unguided": {
   "task": "Notez le <b>coût</b> de <b>Print</b> comme <b>£40</b> et son <b>système</b> comme <b>Printer 2</b>, tous deux dans ses données de forme.",
   "hint": "Deux valeurs sur la même forme : cost et system."
  },
  "real": "Dans Visio, faites un clic droit sur une forme et choisissez Données de forme, puis ajoutez une ligne pour chaque valeur. L’onglet Données peut lister toutes les formes ayant une valeur donnée."
 }
};
