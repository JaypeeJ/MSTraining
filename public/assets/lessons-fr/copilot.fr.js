window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.copilot = {
 "anatomy": {
  "title": "Écrire une invite qui donne une réponse utile",
  "summary": "Objectif, contexte, public et format : ce qu’il faut mettre dans chaque invite.",
  "group": "Bases",
  "why": "<p>Un assistant IA ne peut utiliser que ce que vous lui dites. Une invite vague donne une réponse vague. Une bonne invite comporte quatre parties : l’<b>objectif</b> (ce que vous voulez obtenir, en commençant par un verbe comme rédiger ou résumer), le <b>contexte</b> (de quoi il s’agit et pourquoi), le <b>public</b> (qui va lire), et le <b>format</b> (la longueur et la forme).</p>\n      <p>Ajouter un <b>ton</b> (formel, amical, concis) oriente le style. Il ne faut pas des invites longues, mais des invites <b>précises</b>.</p>\n      <p>Lisez toujours ce qui revient. L’assistant peut se tromper ou rester générique, et vous êtes responsable de ce que vous envoyez. Remarque : l’assistant de cet exercice suit des règles simples ; le vrai Copilot répondra différemment, et ses réponses varient.</p>",
  "quiz": {
   "q": "Quelle invite a le plus de chances d’obtenir un brouillon utile ?",
   "opts": [
    "Draft a short email to my manager about moving the Thursday meeting, in 3 sentences",
    "Write something about the meeting",
    "Email"
   ]
  },
  "guided": {
   "task": "Demandez un <b>brouillon d’e-mail à votre responsable</b> au sujet du <b>report de la réunion d’équipe</b>. Indiquez le <b>public</b> et le <b>format ou la longueur</b> souhaités.",
   "steps": [
    "Commencez par un verbe : Draft an email...",
    "Précisez pour qui il est et de quoi il parle.",
    "Indiquez la longueur, comme 3 short sentences, puis Envoyer."
   ]
  },
  "unguided": {
   "task": "Demandez une <b>annonce pour les clients</b> au sujet d’un <b>retard de livraison</b>, en <b>3 phrases</b>, avec un <b>ton amical</b>.",
   "hint": "Indiquez un verbe, le sujet, le public, la longueur et le ton."
  },
  "real": "Dans Copilot, faites deux fois la même demande : une fois vague, une fois avec l’objectif, le contexte, le public et le format. Comparez les réponses."
 },
 "grounding": {
  "title": "Fonder la réponse sur votre propre fichier",
  "summary": "Donnez à Copilot la source, sinon il n’a rien de réel sur quoi travailler.",
  "group": "Bases",
  "why": "<p>Si on lui demande de résumer « le rapport du T3 » sans pouvoir le voir, un assistant a deux mauvaises options : le dire, ou <b>inventer</b> quelque chose qui sonne juste. Aucune ne vous aide.</p>\n      <p><b>Fonder</b> la réponse signifie lui indiquer la vraie source : joignez le fichier (ou collez le texte). La réponse vient alors de <b>votre</b> contenu, et vous pouvez la vérifier sur l’original.</p>\n      <p>Demandez la forme exacte dont vous avez besoin, comme 3 puces ou une liste numérotée. Comparez toujours le résultat à la source avant de le partager.</p>",
  "quiz": {
   "q": "Pourquoi joindre le rapport du T3 lorsque vous demandez un résumé ?",
   "opts": [
    "Pour que le résumé vienne du vrai rapport, et non de suppositions",
    "Pour allonger la réponse",
    "Les pièces jointes sont obligatoires pour toute invite"
   ]
  },
  "guided": {
   "task": "Demandez à Copilot de <b>résumer</b> le <b>rapport du T3</b> en <b>3 puces</b> pour l’équipe de direction, à partir du <b>fichier</b>.",
   "steps": [
    "Cliquez sur + Ajouter du contenu et choisissez Q3-report.docx.",
    "Tapez : Summarize the Q3 report in 3 bullet points for the executive team.",
    "Cliquez sur Envoyer."
   ]
  },
  "unguided": {
   "task": "À partir de <b>Meeting-notes.docx</b>, demandez à Copilot de <b>lister les actions à mener</b> sous forme de <b>liste numérotée</b>.",
   "hint": "Joignez le fichier de notes, puis demandez les actions sous forme de liste numérotée."
  },
  "real": "Dans Copilot, utilisez le bouton + pour ajouter un fichier, ou tapez / pour en choisir un. Ouvrez l’original et vérifiez chaque point."
 },
 "iterate": {
  "title": "Affiner au lieu de tout recommencer",
  "summary": "Une relance remodèle la dernière réponse.",
  "group": "Bases",
  "why": "<p>La première réponse est un <b>brouillon</b>, pas le produit fini. Au lieu de rédiger une nouvelle invite complète, envoyez une courte <b>relance</b> qui indique ce qu’il faut changer : « make it shorter », « friendlier », « use bullet points », « more formal ».</p>\n      <p>L’assistant garde la conversation, donc une relance porte sur sa <b>dernière réponse</b>. Changez une chose à la fois, pour voir ce que fait chaque consigne.</p>\n      <p>Enfin, lisez le résultat et corrigez-le vous-même. Vérifiez les faits et les noms, et n’envoyez jamais d’informations privées que vous ne colleriez pas dans une conversation publique.</p>",
  "quiz": {
   "q": "Le brouillon est bon mais trop long. Quelle est la meilleure étape suivante ?",
   "opts": [
    "Envoyer une relance : make it shorter",
    "Ouvrir une nouvelle conversation depuis le début",
    "Le supprimer et l’écrire vous-même"
   ]
  },
  "guided": {
   "task": "Le brouillon ci-dessous est trop raide et trop long. Envoyez une <b>relance</b> demandant une version <b>plus courte</b> et <b>plus amicale</b>.",
   "steps": [
    "Regardez le premier brouillon dans la conversation.",
    "Tapez : Make it shorter and friendlier.",
    "Cliquez sur Envoyer et comparez le résultat."
   ]
  },
  "unguided": {
   "task": "Demandez que la note soit rendue <b>formelle</b>, et mise sous forme de <b>puces</b>, avec une <b>relance</b>.",
   "hint": "Une courte relance suffit. Indiquez formal et bullet points."
  },
  "real": "Dans Copilot, répondez à une réponse par « shorter » ou « more formal » et observez-le reformuler le même texte au lieu de recommencer."
 },
 "check-sources": {
  "title": "Vérifier une réponse par rapport à sa source",
  "summary": "Chaque affirmation d’une réponse doit remonter au fichier d’où elle vient.",
  "group": "Utiliser les réponses en toute sécurité",
  "why": "<p>Un assistant peut écrire un texte fluide qui ne figure pas dans votre fichier. Un chiffre, une date ou un nom peut être inventé. Avant d’utiliser une réponse, vérifiez chaque affirmation par rapport à la source, phrase par phrase.</p>\n      <p>Demandez à l’assistant de travailler à partir d’un fichier nommé, puis retrouvez la phrase qu’il a utilisée. Si vous ne trouvez pas cette phrase dans le fichier, n’utilisez pas l’affirmation.</p>\n      <p>Lorsqu’une affirmation compte, comme un chiffre dans un rapport, vérifiez-la sur l’original plutôt que de faire confiance à la réponse ou à votre mémoire.</p>",
  "quiz": {
   "q": "Un assistant affirme que le chiffre d’affaires a doublé l’an dernier, mais votre rapport ne le dit pas. Que faites-vous ?",
   "opts": [
    "Je n’utilise pas l’affirmation, et je vérifie le rapport",
    "Je l’utilise, car l’assistant semble sûr de lui",
    "Je demande à l’assistant de le répéter plus fort"
   ]
  },
  "guided": {
   "task": "Demandez un résumé de <b>Q3-report.docx</b>, puis vérifiez que la réponse utilise la phrase <b>Revenue grew 8% to $4.2M.</b> du fichier.",
   "steps": [
    "Joignez Q3-report.docx et demandez un résumé.",
    "Vérifiez que la phrase sur le chiffre d’affaires dans la réponse correspond au fichier."
   ]
  },
  "unguided": {
   "task": "Demandez un résumé de <b>Budget.xlsx</b>, puis repérez la phrase sur les embauches. Vérifiez que la réponse donne le gel jusqu’en mars, et n’invente pas une autre date.",
   "hint": "Joignez d’abord Budget.xlsx. La ligne sur les embauches indique que le gel dure jusqu’en mars."
  },
  "real": "Dans Copilot, après une réponse, demandez « Which part of the document did you use? » pour voir la source sur laquelle il s’est appuyé, et vérifiez ce passage vous-même."
 },
 "format": {
  "title": "Demander le format dont vous avez besoin",
  "summary": "Précisez si vous voulez des puces, une liste numérotée ou des phrases courtes.",
  "group": "Utiliser les réponses en toute sécurité",
  "why": "<p>Le même contenu se lit différemment en paragraphe, en liste à puces ou en étapes numérotées. Indiquez le format dans votre invite, pour que la réponse soit prête à l’emploi au lieu d’avoir à être réécrite.</p>\n      <p>Soyez précis sur la longueur aussi. « Three short bullets » donne une liste utilisable ; « a summary » donne une dissertation qu’il faudra ensuite raccourcir.</p>\n      <p>Vérifiez le format une fois la réponse reçue. Un assistant peut ignorer une demande, et une réponse qui n’a pas la forme demandée nécessite une nouvelle invite.</p>",
  "quiz": {
   "q": "Il vous faut trois puces pour une diapositive. Quelle invite est la meilleure ?",
   "opts": [
    "Summarise the report as three short bullet points",
    "Tell me about the report",
    "Write everything about the report"
   ]
  },
  "guided": {
   "task": "Demandez les actions issues de <b>Meeting-notes</b> sous forme de liste numérotée.",
   "steps": [
    "Joignez les notes de réunion.",
    "Demandez les actions sous forme de liste numérotée."
   ]
  },
  "unguided": {
   "task": "Demandez <b>trois puces courtes</b> résumant <b>Q3-report.docx</b>. Vérifiez que la réponse comporte exactement trois puces.",
   "hint": "Indiquez le fichier, la longueur (trois) et le format (puces)."
  },
  "real": "Dans Copilot, indiquez le format dans votre invite, comme « as a table » ou « as three bullets », et précisez la longueur souhaitée."
 },
 "sensitive": {
  "title": "Garder les informations sensibles hors des invites",
  "summary": "Ne collez ni numéros de carte, ni identifiants, ni mots de passe, ni données de santé dans une invite.",
  "group": "Utiliser les réponses en toute sécurité",
  "why": "<p>Tout ce que vous tapez dans un assistant peut être conservé, relu ou partagé plus largement que prévu. Gardez les <b>informations sensibles</b> hors des invites : numéros de carte, numéros d’identité nationale, mots de passe, et toute information de santé sur quelqu’un.</p>\n      <p>Vous avez rarement besoin de la donnée réelle pour obtenir de l’aide. Remplacez-la par un espace réservé, comme [card number] ou [employee], et demandez la formulation, les étapes ou la mise en page dont vous avez besoin.</p>\n      <p>Si vous avez collé une information sensible par erreur, prévenez la personne responsable des données de votre organisation, et suivez sa procédure au lieu d’essayer de la supprimer vous-même.</p>",
  "quiz": {
   "q": "Vous voulez de l’aide pour rédiger une lettre au sujet du paiement par carte d’un client. Que faites-vous ?",
   "opts": [
    "Je remplace le numéro de carte par un espace réservé avant de demander",
    "Je colle le numéro de carte complet pour que la lettre soit exacte",
    "Je demande à l’assistant de retenir le numéro de carte"
   ]
  },
  "guided": {
   "task": "Réécrivez cette invite pour qu’elle ne contienne pas le numéro de carte : <b>Write a refund letter for card 4111 1111 1111 1111</b>. Utilisez à la place un espace réservé comme [card number].",
   "steps": [
    "Retirez le numéro de carte de l’invite.",
    "Mettez [card number] à sa place et envoyez."
   ]
  },
  "unguided": {
   "task": "Un collègue a collé un numéro d’employé (123-45-6789) et un mot de passe dans une invite. Envoyez une invite corrigée demandant une courte note de bienvenue pour l’employé, avec seulement des espaces réservés pour l’identifiant et le mot de passe.",
   "hint": "Retirez complètement l’identifiant et le mot de passe, ou utilisez des espaces réservés comme [employee ID]."
  },
  "real": "Dans Microsoft Copilot, évitez de saisir des données personnelles, financières ou de santé. Utilisez l’assistant approuvé par votre organisation pour les données de travail, et suivez sa politique de données."
 }
};
