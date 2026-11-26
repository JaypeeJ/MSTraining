window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.powerautomate = {
 "trigger-action": {
  "title": "Créer un flux : déclencheur et action",
  "summary": "Chaque automatisation est « quand ceci arrive, faire cela ».",
  "group": "Bases",
  "why": "<p>Un flux comporte toujours deux parties. Le <b>déclencheur</b> est l’événement qui le démarre (« quand une nouvelle réponse est envoyée », « chaque jour »). Les <b>actions</b> sont ce qu’il fait ensuite, dans l’ordre.</p>\n      <p>Choisissez d’abord le déclencheur, car tout ce qui suit dépend des informations qu’il fournit. Ajoutez ensuite chaque action et remplissez ses champs obligatoires : un e-mail a besoin d’un <b>À</b>, une publication Teams a besoin d’un canal et d’un message.</p>\n      <p>Commencez petit : faites fonctionner un déclencheur et une action avant d’en ajouter d’autres. Un flux de deux étapes qui fonctionne vaut mieux qu’un flux de dix qui échoue.</p>",
  "quiz": {
   "q": "Qu’est-ce qui lance l’exécution d’un flux ?",
   "opts": [
    "Le déclencheur",
    "La dernière action",
    "La condition"
   ]
  },
  "guided": {
   "task": "Créez un flux : quand une <b>nouvelle réponse est envoyée</b>, <b>envoyez un e-mail</b> à <b>manager@contoso.com</b> avec l’objet <b>New response</b>.",
   "steps": [
    "Cliquez sur Déclencheur et choisissez « Quand une nouvelle réponse est envoyée ».",
    "Cliquez sur Envoyer un e-mail.",
    "Remplissez À et Objet."
   ]
  },
  "unguided": {
   "task": "Créez un flux qui s’exécute <b>chaque jour (Récurrence)</b> et <b>publie dans Teams</b> dans le canal <b>General</b> avec le message <b>Daily stand-up</b>.",
   "hint": "Déclencheur d’abord : Récurrence. Ensuite, l’action Teams a besoin d’un canal et d’un message."
  },
  "real": "Dans Power Automate, choisissez Créer > Flux cloud automatisé, recherchez un déclencheur, puis cliquez sur Nouvelle étape pour ajouter une action."
 },
 "condition": {
  "title": "Ajouter une condition (ramification)",
  "summary": "Laisser le flux emprunter un chemin différent selon les données.",
  "group": "Bases",
  "why": "<p>Une <b>condition</b> vérifie une valeur et envoie le flux sur l’un de deux chemins : <b>oui</b> ou <b>non</b>. C’est l’équivalent de SI dans un flux.</p>\n      <p>Choisissez le <b>champ</b> à tester, la <b>comparaison</b> et la <b>valeur</b>. La comparaison compte à la limite : « supérieur à 1000 » n’inclut pas exactement 1000, alors que « égal à » ne retient qu’une valeur précise.</p>\n      <p>Choisissez ensuite ce qui se passe sur chaque chemin. Une bonne habitude est de donner un rôle aux <b>deux</b> chemins, même si l’un n’envoie qu’un bref avis, pour que rien ne soit ignoré en silence.</p>",
  "quiz": {
   "q": "Une condition teste « Amount est supérieur à 1000 ». Un montant de exactement 1000 emprunte quel chemin ?",
   "opts": [
    "Non",
    "Oui",
    "Il provoque une erreur"
   ]
  },
  "guided": {
   "task": "Ajoutez une condition : si <b>Amount</b> est <b>supérieur à 1000</b> alors <b>Start approval</b>, sinon <b>Send an email</b>.",
   "steps": [
    "Cliquez sur Condition.",
    "Réglez la comparaison sur « > » et la valeur sur 1000.",
    "Choisissez Start approval pour oui et Send an email pour non."
   ]
  },
  "unguided": {
   "task": "Ajoutez une condition : si <b>Status</b> <b>est égal à Urgent</b> alors <b>Publier un message dans Teams</b>, sinon <b>Créer une tâche dans Planner</b>.",
   "hint": "Changez le champ en Status. La comparaison « = » est déjà sélectionnée."
  },
  "real": "Dans Power Automate, ajoutez un contrôle Condition, puis développez les cadres « Si oui » et « Si non » et faites glisser les actions dans chacun."
 },
 "test-and-fix": {
  "title": "Tester un flux et corriger l’erreur",
  "summary": "Le lancer, lire le message, corriger la cause, le relancer.",
  "group": "Bases",
  "why": "<p>Un flux jamais testé est une supposition. Utilisez <b>Tester</b> avec des données d’exemple avant de vous y fier, et testez les <b>chemins</b> autant que le cas idéal.</p>\n      <p>Quand un test échoue, <b>lisez le message</b>. Il nomme l’étape et le champ qui pose problème, comme « À est obligatoire ». Corrigez exactement ce point, puis testez à nouveau. Modifier le flux efface l’ancien résultat, donc relancez toujours pour confirmer.</p>\n      <p>Pour un flux avec une condition, choisissez des données de test qui empruntent chaque chemin, par exemple un montant au-dessus de la limite et un autre en dessous.</p>",
  "quiz": {
   "q": "Un test échoue avec « Send an email : To is required. ». Que faites-vous ?",
   "opts": [
    "Je remplis le champ À, puis je teste à nouveau",
    "Je supprime le déclencheur",
    "Je l’ignore, le flux fonctionne quand même"
   ]
  },
  "guided": {
   "task": "Le flux ci-dessous échoue. <b>Lancez un test</b>, lisez l’erreur, <b>corrigez-la</b>, et relancez le test jusqu’à ce qu’il réussisse.",
   "steps": [
    "Cliquez sur Tester et lisez le message.",
    "Remplissez le champ manquant (une adresse e-mail quelconque).",
    "Cliquez à nouveau sur Tester."
   ]
  },
  "unguided": {
   "task": "Testez le flux avec <b>Amount = 1500</b>. Corrigez ce qui échoue jusqu’à ce qu’il <b>réussisse sur le chemin Oui</b>.",
   "hint": "Saisissez 1500 dans le champ Amount, testez, et lisez le message."
  },
  "real": "Dans Power Automate, cliquez sur Tester, choisissez Manuellement, et lancez-le. Ouvrez l’historique des exécutions pour voir quelle étape a échoué et pourquoi."
 },
 "loops": {
  "title": "Répéter une action pour chaque élément",
  "summary": "Exécuter une action pour chaque ligne d’une liste, au lieu de la reconstruire sans fin.",
  "group": "Répéter et récupérer",
  "why": "<p>Souvent, une action doit se produire pour <b>chaque élément</b> d’une liste : envoyer un rappel à chaque personne, créer une tâche pour chaque ligne d’un tableur, publier chaque nouvelle commande. Construire l’action une fois par élément est lent, et cela casse dès que la liste change.</p>\n      <p><b>Appliquer à chaque élément</b> prend une liste et exécute l’action intérieure une fois pour chaque élément, donc le flux fonctionne pour trois lignes comme pour trois cents. Vérifiez que la liste n’est pas vide, car une liste vide n’exécute rien et vous pourriez ne pas le remarquer.</p>\n      <p>Assurez-vous que l’action dépend de l’élément en cours, comme « envoyer à l’adresse de cette ligne », et non à une adresse fixe. Sinon, chaque exécution envoie le même message à la même personne.</p>",
  "quiz": {
   "q": "Vous devez envoyer un rappel à chacune des 40 personnes d’une liste. Quel est le bon outil ?",
   "opts": [
    "Appliquer à chaque élément, avec l’action e-mail à l’intérieur",
    "Quarante actions e-mail séparées",
    "Un seul e-mail à la première personne de la liste"
   ]
  },
  "guided": {
   "task": "Envoyez un rappel à chaque adresse de la liste <b>Team</b> (trois personnes : <b>ana@x.com</b>, <b>ben@x.com</b>, <b>cy@x.com</b>), avec une seule action dans Appliquer à chaque élément.",
   "steps": [
    "Cliquez sur Appliquer à chaque élément, puis saisissez les trois adresses dans sa zone de liste.",
    "Ajoutez un Envoyer un e-mail juste après. Il rejoint la boucle et s’exécute une fois pour chaque adresse."
   ]
  },
  "unguided": {
   "task": "Créez une tâche Planner pour chacune des quatre lignes <b>Orders</b> (numéros de commande 101 à 104), avec un seul Appliquer à chaque élément. Vérifiez que la liste n’est pas vide.",
   "hint": "Cliquez sur Appliquer à chaque élément et saisissez les quatre numéros de commande dans sa zone de liste. Ajoutez ensuite une tâche Planner juste après."
  },
  "real": "Dans Power Automate, ajoutez Appliquer à chaque élément depuis les actions de contrôle, puis placez-y une action. Son contenu dynamique choisit l’élément en cours."
 },
 "error-handling": {
  "title": "Garder un flux en marche quand une étape échoue",
  "summary": "Décider de ce qui se passe quand une étape échoue, au lieu de tout arrêter.",
  "group": "Répéter et récupérer",
  "why": "<p>Les étapes échouent : une adresse est fausse, un service est en panne, un fichier est verrouillé. Par défaut, une étape en échec arrête le flux, et le reste du travail n’est jamais fait. <b>Configurer l’exécution après</b> permet de dire ce qui doit se passer quand une étape échoue.</p>\n      <p>Ajoutez une étape de gestion d’erreur qui s’exécute <b>quand l’étape échoue</b>, par exemple pour transmettre le problème à une personne qui le corrigera. Le reste du flux peut alors continuer pour les éléments qui ont fonctionné.</p>\n      <p>Ne masquez pas les échecs. Un gestionnaire qui ne fait rien en silence est pire qu’un flux arrêté, car personne n’apprend que du travail a été perdu.</p>",
  "quiz": {
   "q": "Une étape qui envoie un e-mail échoue pour une adresse. Que doit faire le flux ?",
   "opts": [
    "Exécuter une étape d’erreur qui prévient quelqu’un, et continuer avec le reste",
    "S’arrêter en silence sans rien signaler",
    "Réessayer indéfiniment jusqu’à réussir"
   ]
  },
  "guided": {
   "task": "Ajoutez une étape d’erreur qui s’exécute quand l’étape Send email <b>échoue</b>, pour que l’échec soit envoyé à <b>support@x.com</b>.",
   "steps": [
    "Ouvrez l’étape Send email et choisissez Configurer l’exécution après.",
    "Cochez a échoué, puis ajoutez un Envoyer un e-mail à support@x.com qui s’exécute après."
   ]
  },
  "unguided": {
   "task": "Quand <b>Create task</b> échoue, le flux doit prévenir <b>manager@x.com</b>. Mettez cela en place pour que le reste du flux continue quand la tâche réussit.",
   "hint": "Configurer l’exécution après sur l’étape de tâche, avec a échoué coché, et un e-mail au responsable."
  },
  "real": "Dans Power Automate, cliquez sur les trois points d’une étape, choisissez Configurer l’exécution après, et cochez a échoué pour n’exécuter une étape que lorsque la précédente échoue."
 },
 "approvals": {
  "title": "Attendre une approbation avant de continuer",
  "summary": "Envoyer une demande à une personne et agir selon sa réponse.",
  "group": "Répéter et récupérer",
  "why": "<p>Certains travaux ont besoin d’une décision avant de continuer : un achat, une demande de congé, un contrat. Une étape d’<b>approbation</b> envoie la demande à une personne nommée, attend sa réponse, puis le flux continue sur le chemin approuvé ou refusé.</p>\n      <p>Nommez clairement l’approbateur, et précisez dans la demande ce qu’il approuve et pour quand. Une demande vague reçoit une réponse lente, ou aucune.</p>\n      <p>Décidez de ce qui se passe pour chaque réponse. Une demande approuvée doit avancer ; une demande refusée doit indiquer au demandeur pourquoi, plutôt que de finir en silence.</p>",
  "quiz": {
   "q": "Un achat de plus de 500 £ doit être approuvé par un responsable avant d’être engagé. Que doit faire le flux ?",
   "opts": [
    "Démarrer une approbation pour le responsable, et ne continuer que si elle est approuvée",
    "Envoyer l’achat directement",
    "Demander au demandeur d’approuver son propre achat"
   ]
  },
  "guided": {
   "task": "Ajoutez une approbation pour le <b>Finance lead</b> qui s’exécute avant l’achat. L’approbation doit donner les détails <b>Office chairs, £480</b>.",
   "steps": [
    "Cliquez sur Start approval, puis réglez l’approbateur sur Finance lead et les détails sur Office chairs, £480.",
    "Utilisez Monter pour placer l’approbation avant l’e-mail d’achat."
   ]
  },
  "unguided": {
   "task": "Avant tout envoi d’achat, une approbation part vers <b>Manager</b> avec les détails <b>Laptop stand, £60</b>. L’e-mail d’achat doit venir après.",
   "hint": "L’approbation se place avant l’e-mail dans le flux, avec l’approbateur et les détails renseignés."
  },
  "real": "Dans Power Automate, utilisez Démarrer une approbation depuis le connecteur Approbations. Le flux se met en pause jusqu’à ce que l’approbateur réponde dans Teams ou Outlook."
 }
};
