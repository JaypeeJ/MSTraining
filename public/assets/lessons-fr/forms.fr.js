window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.forms = {
 "build-form": {
  "title": "Créer un formulaire avec une question obligatoire",
  "summary": "Un titre clair, une question claire, et des réponses que les gens peuvent choisir.",
  "group": "Bases",
  "why": "<p>Un bon formulaire se remplit vite et s’analyse facilement. Commencez par un <b>titre</b> qui dit à quoi sert le formulaire, car c’est la première chose que les gens lisent.</p>\n      <p>Utilisez une question <b>Choix</b> lorsqu’il existe un ensemble fixe de réponses. Les personnes choisissent au lieu de taper, donc les réponses sont cohérentes et peuvent être comptées. Mettez chaque option sur sa propre ligne.</p>\n      <p>Marquez une question comme <b>Obligatoire</b> seulement lorsque vous ne pouvez pas exploiter la réponse sans elle. Trop de questions obligatoires font abandonner ou deviner.</p>",
  "quiz": {
   "q": "Quand une question Choix est-elle meilleure qu’une question Texte ?",
   "opts": [
    "Quand il existe un ensemble fixe de réponses que vous voulez compter",
    "Quand vous voulez des réponses longues et détaillées",
    "Quand vous ne connaissez pas les réponses possibles"
   ]
  },
  "guided": {
   "task": "Créez un formulaire intitulé <b>Event feedback</b> avec une question <b>Choix</b> obligatoire <b>Which session did you attend?</b> et les options <b>Morning</b> et <b>Afternoon</b>.",
   "steps": [
    "Saisissez le titre du formulaire.",
    "Cliquez sur Choix pour ajouter une question, puis tapez la question.",
    "Saisissez les options, une par ligne, et cochez Obligatoire."
   ]
  },
  "unguided": {
   "task": "Créez un formulaire intitulé <b>Lunch order</b> avec une question Choix obligatoire <b>Pick a meal</b> et les options <b>Veg</b>, <b>Chicken</b> et <b>Fish</b>.",
   "hint": "D’abord le titre, puis une question Choix. Une option par ligne, et cochez Obligatoire."
  },
  "real": "Dans Microsoft Forms, cliquez sur Ajouter, choisissez Choix, et essayez les boutons « Plusieurs réponses » et « Obligatoire » en bas de la question."
 },
 "question-types": {
  "title": "Choisir le bon type de question",
  "summary": "Une échelle pour les évaluations, un texte libre pour les commentaires.",
  "group": "Bases",
  "why": "<p>Le type de question détermine les données que vous récupérez. Une question <b>Évaluation</b> donne des nombres que vous pouvez moyenner et comparer. Une question <b>Texte</b> donne des mots, riches mais longs à analyser.</p>\n      <p>Demandez un nombre lorsque vous voulez un nombre : « Dans quelle mesure êtes-vous satisfait ? » est une évaluation, pas une zone de texte. Gardez <b>une seule</b> question ouverte à la fin pour ce que vous n’avez pas pensé à demander, et rendez-la <b>facultative</b> avec <b>Réponse longue</b> activée.</p>\n      <p>Choisissez le nombre de niveaux d’évaluation une fois et gardez-le identique d’un formulaire à l’autre, pour que les résultats puissent être comparés.</p>",
  "quiz": {
   "q": "Vous voulez une moyenne de satisfaction. Quel type de question donne des nombres à moyenner ?",
   "opts": [
    "Évaluation",
    "Texte",
    "Date"
   ]
  },
  "guided": {
   "task": "Ajoutez une question <b>Évaluation</b> <b>How satisfied are you?</b> (5 niveaux) et une question <b>Texte</b> longue facultative <b>Any other comments?</b>",
   "steps": [
    "Cliquez sur Évaluation et tapez la question.",
    "Cliquez sur Texte et tapez la question.",
    "Activez Réponse longue et laissez Obligatoire désactivé."
   ]
  },
  "unguided": {
   "task": "Ajoutez une question <b>Évaluation</b> <b>Rate the speaker</b> à <b>10 niveaux</b>, et une question <b>Texte</b> longue <b>What should we improve?</b> qui n’est pas obligatoire.",
   "hint": "Passez les niveaux d’évaluation à 10. Réponse longue activée, Obligatoire désactivé."
  },
  "real": "Dans Microsoft Forms, ajoutez une question Évaluation, passez des étoiles aux nombres, puis regardez comment l’onglet Réponses la résume."
 },
 "settings": {
  "title": "Contrôler qui peut répondre",
  "summary": "Restreindre, limiter les doublons et fixer une date de fermeture avant de partager.",
  "group": "Bases",
  "why": "<p>Avant de partager un formulaire, décidez <b>qui</b> peut répondre. « Seules les personnes de mon organisation » garde les retours internes en interne. Un formulaire public peut être rempli par quiconque possède le lien : ne recueillez que ce que vous acceptez de recevoir d’inconnus.</p>\n      <p>Activez <b>une réponse par personne</b> lorsque les doublons fausseraient les résultats, comme pour des votes ou des inscriptions. Cela fonctionne en demandant aux personnes de se connecter.</p>\n      <p>Fixez une <b>date de fermeture</b> pour que le formulaire n’accepte plus de réponses une fois la décision prise, au lieu de recueillir des données que personne ne lira.</p>",
  "quiz": {
   "q": "Vous recueillez des votes et chaque personne ne doit voter qu’une fois. Que devez-vous activer ?",
   "opts": [
    "Une réponse par personne",
    "Obligatoire sur chaque question",
    "Réponse longue"
   ]
  },
  "guided": {
   "task": "Gardez le formulaire <b>dans l’organisation</b>, autorisez <b>une réponse par personne</b>, et fermez-le le <b>2026-12-31</b>.",
   "steps": [
    "Laissez « Seules les personnes de mon organisation » coché.",
    "Cochez Une réponse par personne.",
    "Réglez la date de fermeture."
   ]
  },
  "unguided": {
   "task": "Faites-en une <b>enquête publique</b> (toute personne peut répondre), avec <b>une réponse par personne</b>, qui se ferme le <b>2027-01-31</b>.",
   "hint": "Décochez l’option réservée à l’organisation, puis les deux autres paramètres."
  },
  "real": "Dans Microsoft Forms, ouvrez le menu à trois points, choisissez Paramètres, et regardez qui peut remplir le formulaire ainsi que les dates de début et de fin."
 },
 "branching": {
  "title": "Poser des questions de suivi seulement quand elles s’appliquent",
  "summary": "Ne montrer une question qu’aux personnes concernées.",
  "group": "Formulaires plus intelligents",
  "why": "<p>Toutes les questions ne conviennent pas à tout le monde. Si quelqu’un dit ne pas utiliser un outil, lui demander quelles fonctions il utilise est déroutant et lui fait perdre du temps. La <b>ramification</b> n’affiche une question de suivi que lorsqu’une réponse précédente la rend pertinente.</p>\n      <p>Construisez-la en deux étapes : rédigez la question qui décide du parcours (une question Choix), puis la question de suivi, et faites apparaître cette question seulement pour la réponse qui la demande. Gardez peu de ramifications pour que le formulaire reste facile à terminer.</p>\n      <p>Testez chaque parcours vous-même. Une question de suivi qui n’apparaît jamais, ou qui apparaît pour la mauvaise réponse, est une erreur silencieuse qui n’apparaît que dans les résultats.</p>",
  "quiz": {
   "q": "Vous voulez demander quelles fonctions quelqu’un utilise seulement s’il dit utiliser Excel. Que configurez-vous ?",
   "opts": [
    "Une question de suivi qui n’apparaît que si la réponse est Yes",
    "Une question obligatoire sur chaque page",
    "Un second formulaire pour les utilisateurs d’Excel"
   ]
  },
  "guided": {
   "task": "Ajoutez une question de suivi <b>Which features do you use?</b> qui n’apparaît que si quelqu’un répond <b>Yes</b> à <b>Do you use Excel?</b>.",
   "steps": [
    "Cliquez sur la question de suivi, puis choisissez la question dont elle dépend.",
    "Choisissez Yes comme réponse qui l’affiche."
   ]
  },
  "unguided": {
   "task": "Faites apparaître <b>Describe your project</b> seulement si quelqu’un répond <b>Yes</b> à <b>Are you working on a project?</b>. Laissez l’autre question toujours visible.",
   "hint": "Réglez la question de suivi pour qu’elle dépende de la question Oui/Non, avec Yes comme réponse qui l’affiche."
  },
  "real": "Dans Microsoft Forms, ouvrez une question Choix et utilisez Ajouter une ramification, puis choisissez vers quelle question aller pour chaque réponse."
 },
 "quiz": {
  "title": "Créer un questionnaire avec des points",
  "summary": "Marquer la bonne réponse et attribuer des points, pour que le formulaire se corrige lui-même.",
  "group": "Formulaires plus intelligents",
  "why": "<p>Un <b>questionnaire</b> vérifie ce que les gens savent. Marquez une réponse comme <b>correcte</b> et attribuez-lui des points. Le formulaire additionne automatiquement le score de chaque participant, pour que vous voyiez les résultats sans rien corriger à la main.</p>\n      <p>Rendez les mauvaises réponses plausibles. Une option manifestement absurde n’apprend rien. Donnez à chaque question un nombre de points raisonnable, et gardez un total facile à expliquer.</p>\n      <p>Décidez avant de partager si les personnes voient leur score, et si elles peuvent refaire le questionnaire.</p>",
  "quiz": {
   "q": "Vous voulez que le formulaire corrige automatiquement les réponses. Que réglez-vous sur chaque question ?",
   "opts": [
    "La bonne réponse et ses points",
    "Un mot de passe pour chaque question",
    "Une zone de texte longue"
   ]
  },
  "guided": {
   "task": "Faites de <b>Which tool sends email?</b> une question de questionnaire : la bonne réponse est <b>Outlook</b>, valant <b>2</b> points.",
   "steps": [
    "Cliquez sur la question et définissez-la comme question de questionnaire.",
    "Choisissez Outlook comme bonne réponse et réglez les points à 2."
   ]
  },
  "unguided": {
   "task": "Faites valoir <b>3</b> points à <b>Which file type is a spreadsheet?</b> avec la bonne réponse <b>.xlsx</b>, et <b>1</b> point à <b>What does PDF stand for?</b> avec la bonne réponse <b>Portable Document Format</b>. Qui a les deux bonnes réponses doit obtenir 4.",
   "hint": "Réglez la bonne réponse et les points de chaque question séparément. Le score est la somme."
  },
  "real": "Dans Microsoft Forms, passez le formulaire en mode Questionnaire dans Paramètres, puis réglez les bonnes réponses et les points sur chaque question."
 },
 "results": {
  "title": "Lire les résultats et agir",
  "summary": "Compter les réponses et décider de la suite.",
  "group": "Formulaires plus intelligents",
  "why": "<p>Un formulaire n’est utile que si vous lisez ses résultats. Pour une question à choix, comptez combien de personnes ont choisi chaque réponse. Les chiffres montrent ce que les gens pensent, et l’écart entre les réponses indique où agir.</p>\n      <p>Soyez prudent avec les petits nombres. Dix réponses peuvent beaucoup varier à cause d’une seule personne : décrivez un résultat honnêtement, par exemple « la plupart ont choisi Yes », plutôt que de donner un pourcentage précis que vous ne pouvez pas justifier.</p>\n      <p>Notez la décision qu’un résultat permet de prendre. Si la réponse ne change rien à ce que vous ferez, la question n’en valait peut-être pas la peine.</p>",
  "quiz": {
   "q": "Sur 3 réponses, 2 ont choisi Yes et 1 a choisi No. Quelle est la synthèse honnête ?",
   "opts": [
    "La plupart ont choisi Yes, mais l’échantillon est petit",
    "Exactement 67 % de tout le monde a choisi Yes",
    "Personne n’était d’accord avec la question"
   ]
  },
  "guided": {
   "task": "Comptez les réponses à <b>Do you use Excel?</b>. Yes : 3 personnes, No : 1 personne. Notez la synthèse <b>Most use Excel</b> dans le formulaire.",
   "steps": [
    "Ouvrez l’onglet Réponses et repérez les comptes Yes et No.",
    "Tapez Most use Excel dans la note de synthèse."
   ]
  },
  "unguided": {
   "task": "Comptez les réponses à <b>Would you attend?</b> (Yes : 2, Maybe : 2, No : 1), et notez la synthèse honnête <b>No clear majority yet</b>.",
   "hint": "Comptez chaque option. Quand deux options sont à égalité, il n’y a pas de majorité nette."
  },
  "real": "Dans Microsoft Forms, ouvrez l’onglet Réponses pour voir un graphique de synthèse par question, et utilisez l’export vers Excel pour approfondir l’analyse."
 }
};
