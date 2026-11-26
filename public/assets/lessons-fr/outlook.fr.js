window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.outlook = {
 "compose": {
  "title": "Rédiger et envoyer un e-mail",
  "summary": "À, Cc et Cci, et pourquoi l’objet compte.",
  "group": "Compétences e-mail",
  "why": "<p><b>À</b> est destiné aux personnes qui doivent agir. <b>Cc</b> s’adresse aux personnes qui ont seulement besoin d’être informées. <b>Cci</b> masque les destinataires les uns aux autres : utilisez-le lorsque les personnes ne doivent pas voir leurs adresses respectives.</p>\n      <p>L’<b>objet</b> est ce que les gens parcourent et ce que la recherche retrouve plus tard. Dites de quoi il s’agit et ce dont vous avez besoin, par exemple « Validation du budget nécessaire avant vendredi ».</p>\n      <p>Commencez un message avec <kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>M</kbd> et envoyez-le avec <kbd>Ctrl</kbd>+<kbd>Entrée</kbd>.</p>",
  "quiz": {
   "q": "Vous envoyez un e-mail à 30 clients qui ne doivent pas voir leurs adresses respectives. Quel champ utilisez-vous ?",
   "opts": [
    "Cci",
    "À",
    "Cc"
   ]
  },
  "guided": {
   "task": "Envoyez un e-mail <b>À</b> ben@contoso.com, <b>Cc</b> ana@contoso.com, avec l’objet <b>Budget approval needed</b> et un court message.",
   "steps": [
    "Cliquez sur Nouveau message (ou Ctrl+Maj+M).",
    "Remplissez À, Cc, Objet et le message.",
    "Cliquez sur Envoyer (ou Ctrl+Entrée)."
   ]
  },
  "unguided": {
   "task": "Envoyez un e-mail à <b>ana@contoso.com</b>, avec <b>ben@contoso.com</b> et <b>cy@contoso.com</b> en <b>Cci</b>. Objet : <b>Launch date</b>, avec un court message.",
   "hint": "Utilisez la zone Cci pour que Ben et Cy ne se voient pas."
  },
  "real": "Dans Outlook, appuyez sur Ctrl+Maj+M pour un nouveau message. Si vous ne voyez pas Cci, ouvrez Options > Afficher Cci."
 },
 "reply": {
  "title": "Répondre ou répondre à tous",
  "summary": "Qui reçoit réellement votre réponse, et l’erreur à éviter.",
  "group": "Compétences e-mail",
  "why": "<p><b>Répondre</b> ne s’adresse qu’à l’expéditeur. <b>Répondre à tous</b> s’adresse à toutes les personnes figurant dans les lignes <b>À</b> et <b>Cc</b> du message d’origine.</p>\n      <p>La règle : utilisez Répondre à tous seulement lorsque tout le fil a besoin de votre réponse. Sinon, vous encombrez la boîte de réception des autres, ou vous envoyez une remarque privée à un grand groupe.</p>\n      <p>Regardez toujours les zones de destinataires avant d’envoyer. Raccourcis : <kbd>Ctrl</kbd>+<kbd>R</kbd> répond, et <kbd>Ctrl</kbd>+<kbd>Maj</kbd>+<kbd>R</kbd> répond à tous.</p>",
  "quiz": {
   "q": "Ana vous écrit et met Ben et Cy en Cc pour demander au sujet du déjeuner. Vous ne voulez répondre qu’à Ana. Que choisissez-vous ?",
   "opts": [
    "Répondre",
    "Répondre à tous",
    "Transférer"
   ]
  },
  "guided": {
   "task": "Répondez <b>à Ana seulement</b> : une réponse courte par oui, sans l’envoyer à Ben ni à Cy.",
   "steps": [
    "Cliquez sur le message « Lunch Friday? ».",
    "Cliquez sur Répondre (ou Ctrl+R).",
    "Saisissez votre réponse et cliquez sur Envoyer."
   ]
  },
  "unguided": {
   "task": "Cy a demandé à tout le monde de voter. <b>Tout le fil</b> a besoin de votre réponse : répondez avec <b>Option B</b>.",
   "hint": "Sélectionnez le message et utilisez Répondre à tous. Vérifiez que Cy, Ana et Ben sont tous inclus."
  },
  "real": "Dans Outlook, survolez le bouton Répondre à tous avant de cliquer, et vérifiez les zones À et Cc avant d’envoyer."
 },
 "search-flag": {
  "title": "Rechercher et signaler",
  "summary": "Trouver un message parmi beaucoup avec les opérateurs de recherche.",
  "group": "Compétences e-mail",
  "why": "<p>Faire défiler la liste ne passe pas à l’échelle. La <b>recherche</b> réduit la liste, et les <b>opérateurs</b> la rendent précise. Vous pouvez les combiner en les séparant par des espaces. Les opérateurs restent écrits en anglais, comme dans le simulateur.</p>\n      <p><code>from:ben</code> filtre par expéditeur, <code>subject:invoice</code> par objet, et <code>hasattachments:yes</code> par pièce jointe. Chaque opérateur supplémentaire restreint davantage le résultat.</p>\n      <p>Un <b>indicateur</b> marque un message pour un suivi afin qu’il ne se perde pas. Recherchez d’abord, puis agissez sur le seul message restant.</p>",
  "quiz": {
   "q": "Que montre la recherche « from:ben hasattachments:yes » ?",
   "opts": [
    "Seulement les messages de Ben qui ont des pièces jointes",
    "Tous les messages de Ben et tous les messages avec pièces jointes",
    "Les messages que Ben n’a pas lus"
   ]
  },
  "guided": {
   "task": "Signalez le message de <b>Ben</b> avec <b>invoice</b> dans l’objet qui a une <b>pièce jointe</b>.",
   "steps": [
    "Saisissez from:ben hasattachments:yes subject:invoice dans la zone de recherche et appuyez sur Entrée.",
    "Cliquez sur le seul message restant.",
    "Cliquez sur Indicateur."
   ]
  },
  "unguided": {
   "task": "Signalez l’e-mail de <b>Cy</b> concernant la <b>facture</b>.",
   "hint": "Recherchez avec from: et subject:, puis signalez le résultat."
  },
  "real": "Dans Outlook, cliquez dans la zone de recherche et saisissez from: pour voir les suggestions. Les opérateurs fonctionnent de la même façon."
 },
 "attachments": {
  "title": "Joindre des fichiers avant d’envoyer",
  "summary": "Joignez-le, vérifiez-le, puis envoyez.",
  "group": "Compétences e-mail",
  "why": "<p>Pour envoyer un fichier, <b>joignez-le</b> au message avant d’appuyer sur Envoyer. Un message peut contenir plusieurs fichiers. Le trombone, sur un message de la liste, indique qu’il a des pièces jointes.</p>\n      <p>L’erreur classique consiste à écrire « voir la pièce jointe » et à envoyer sans le fichier. Outlook repère le mot « jointe » et vous prévient, mais ne vous y fiez pas : vérifiez la liste des pièces jointes avant d’envoyer.</p>\n      <p>Lorsque d’autres personnes vont <b>modifier</b> le fichier, partagez un <b>lien</b> vers une copie conservée dans OneDrive ou SharePoint plutôt que de joindre des copies. Il n’existe alors qu’une seule version.</p>",
  "quiz": {
   "q": "Votre message dit « voir la pièce jointe », mais aucun fichier n’est joint. Que faites-vous ?",
   "opts": [
    "Joindre le fichier, puis envoyer",
    "Envoyer maintenant et joindre le fichier dans un second e-mail",
    "Supprimer le mot « jointe »"
   ]
  },
  "guided": {
   "task": "Envoyez un e-mail à <b>ben@contoso.com</b> avec l’objet <b>Budget</b> et le message <b>Please see the attached budget</b>, avec <b>budget.xlsx</b> en pièce jointe.",
   "steps": [
    "Cliquez sur Nouveau message.",
    "Remplissez À, Objet et le message.",
    "Choisissez budget.xlsx, cliquez sur Joindre le fichier, puis sur Envoyer."
   ]
  },
  "unguided": {
   "task": "Envoyez un e-mail à <b>ana@contoso.com</b> avec l’objet <b>Meeting prep</b> et un court message, avec <b>agenda.docx et photo.jpg</b> en pièces jointes.",
   "hint": "Joignez un fichier, puis l’autre, avant d’appuyer sur Envoyer."
  },
  "real": "Dans Outlook, utilisez Joindre un fichier dans l’onglet Insertion, ou faites glisser un fichier dans le message. Essayez Joindre un fichier > Emplacements cloud pour envoyer un lien vers un fichier OneDrive."
 },
 "triage": {
  "title": "Trier votre boîte de réception",
  "summary": "Décider une fois : supprimer, archiver ou signaler.",
  "group": "Gestion de la boîte de réception",
  "why": "<p>La boîte de réception est une <b>liste de tâches</b>, pas une armoire de classement. Traitez chaque message une seule fois, avec l’une de quatre décisions.</p>\n      <p><b>Supprimer</b> ce qui n’a aucune valeur (promotions, bulletins que vous ne lisez jamais). <b>Archiver</b> ce qui est terminé ou seulement pour information : le message disparaît de la vue, mais reste recherchable. <b>Signaler</b> ce qui demande une action plus tard, et le laisser dans la boîte de réception. <b>Répondre</b> immédiatement si cela prend deux minutes.</p>\n      <p>Sélectionnez un message et utilisez la touche Suppr ou le bouton Archiver. Lorsque seuls les éléments signalés restent, la boîte de réception devient une liste claire de ce que vous devez réellement faire.</p>",
  "quiz": {
   "q": "Un message demande une réponse, mais pas tout de suite. Quel est le meilleur moyen de ne pas l’oublier ?",
   "opts": [
    "Le signaler et le laisser dans la boîte de réception",
    "L’archiver pour qu’il ne gêne plus",
    "Le supprimer et s’en souvenir"
   ]
  },
  "guided": {
   "task": "<b>Supprimez</b> les deux messages promotionnels (Weekly newsletter, Flash sale), <b>archivez</b> les deux messages terminés ou pour information (Thanks, all done et FYI: meeting notes), et <b>signalez</b> celui qui demande une réponse. Seul celui-là reste dans la boîte de réception.",
   "steps": [
    "Cliquez sur chaque message promotionnel et appuyez sur Suppr.",
    "Cliquez sur chaque message FYI et cliquez sur Archiver.",
    "Cliquez sur le message budget et cliquez sur Indicateur."
   ]
  },
  "unguided": {
   "task": "<b>Supprimez</b> les trois messages indésirables (Weekly digest, You won a prize, Newsletter: October), <b>archivez</b> les deux messages terminés (Invoice paid, Lunch order), et <b>signalez</b> le message de contrat. Seul celui-là reste dans la boîte de réception.",
   "hint": "Supprimer, Archiver et Indicateur demandent chacun une étape par message."
  },
  "real": "Dans Outlook, sélectionnez un message et appuyez sur Suppr pour le supprimer, ou utilisez le bouton Archiver. Essayez les Actions rapides et le menu des indicateurs pour fixer des dates de suivi."
 },
 "rules": {
  "title": "Trier automatiquement le courrier avec des règles",
  "summary": "Une condition et une action qui s’exécutent à l’arrivée du courrier.",
  "group": "Gestion de la boîte de réception",
  "why": "<p>Une <b>règle</b> trie le courrier à votre place. Elle comporte une <b>condition</b> (« de cet expéditeur », « ce mot dans l’objet ») et une <b>action</b> (déplacer dans un dossier, signaler, supprimer). Outlook l’applique automatiquement à chaque nouveau message.</p>\n      <p>Soyez <b>précis</b>. Une condition vague attrape du courrier qu’elle ne devrait pas. Une règle sur une seule lettre déplacerait la moitié de votre boîte de réception. Utilisez une adresse complète ou un mot distinctif.</p>\n      <p>Une règle ne touche pas au courrier arrivé avant sa création, sauf si vous choisissez de l’appliquer maintenant à la boîte de réception. Le dossier de destination doit exister avant : créez-le avant la règle.</p>",
  "quiz": {
   "q": "Une règle déplace tout le courrier d’une boutique dans un dossier. Quand le fait-elle ?",
   "opts": [
    "À chaque arrivée d’un nouveau message",
    "Seulement lorsque vous cliquez dessus",
    "Une fois par semaine"
   ]
  },
  "guided": {
   "task": "Créez une règle pour que les messages <b>provenant de news@shop.com</b> soient <b>déplacés dans Newsletters</b>. Cliquez ensuite sur <b>Envoyer/Recevoir</b>. Le message de la boutique doit aller dans Newsletters, et le message du déjeuner doit rester dans la boîte de réception.",
   "steps": [
    "Cliquez sur Règles.",
    "Choisissez « provient de », saisissez news@shop.com, choisissez Déplacer et le dossier Newsletters, puis Créer une règle.",
    "Cliquez sur Envoyer/Recevoir."
   ]
  },
  "unguided": {
   "task": "Créez un dossier nommé <b>Invoices</b>, puis une règle qui déplace dans ce dossier tout message contenant <b>invoice</b> dans l’objet. Cliquez sur Envoyer/Recevoir. Seul le message de facture doit être déplacé.",
   "hint": "Créez d’abord le dossier, puis la règle (l’objet contient invoice), puis Envoyer/Recevoir."
  },
  "real": "Dans Outlook, faites un clic droit sur un message et choisissez Règles > Créer une règle, ou utilisez Accueil > Règles > Gérer les règles et alertes pour les modifier et les réordonner."
 },
 "calendar": {
  "title": "Planifier une réunion quand tout le monde est disponible",
  "summary": "Utiliser l’Assistant de planification au lieu de deviner.",
  "group": "Agenda",
  "why": "<p>Une invitation à une réunion qui chevauche l’agenda de quelqu’un est refusée, déplacée ou ignorée. L’<b>Assistant de planification</b> indique quand chaque personne est occupée, pour que vous choisissiez un créneau qui convient à <b>tout le monde</b>, vous compris, avant d’envoyer.</p>\n      <p>Choisissez d’abord les participants, puis essayez des jours et des horaires en observant l’assistant. Il vous indique qui a un conflit sur le créneau choisi. Limitez l’invitation : n’invitez que les personnes qui doivent être présentes.</p>\n      <p>Donnez à la réunion un titre qui indique son objet, et gardez une durée réaliste. Trente minutes suffisent souvent.</p>",
  "quiz": {
   "q": "Pourquoi vérifier l’Assistant de planification avant d’envoyer une invitation ?",
   "opts": [
    "Pour choisir un créneau où tout le monde est disponible",
    "Pour rendre l’invitation plus grande",
    "Outlook n’envoie pas sans cela"
   ]
  },
  "guided": {
   "task": "Planifiez une réunion de <b>30 minutes</b> intitulée <b>Project sync</b> avec <b>Ana et Ben</b>, à un moment où <b>tout le monde, vous compris</b>, est disponible.",
   "steps": [
    "Ouvrez l’Agenda et cliquez sur Nouvelle réunion.",
    "Saisissez le titre et cochez Ana et Ben.",
    "Essayez des jours et des horaires jusqu’à ce que l’assistant indique que tout le monde est libre, puis cliquez sur Envoyer l’invitation."
   ]
  },
  "unguided": {
   "task": "Planifiez une réunion d’<b>1 heure</b> intitulée <b>Planning</b> avec <b>Ana, Ben et Cy</b>, à un moment où <b>tout le monde, vous compris</b>, est disponible.",
   "hint": "Cochez les trois personnes et utilisez l’assistant. Un seul créneau d’une heure convient à vous quatre."
  },
  "real": "Dans Outlook, ouvrez une nouvelle réunion, ajoutez les participants, et cliquez sur Assistant de planification pour voir les créneaux occupés de chacun (cela nécessite des agendas partagés, disponibles au sein d’une organisation). Essayez aussi Horaires suggérés."
 }
};
