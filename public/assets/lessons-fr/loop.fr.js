window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.loop = {
 "component": {
  "title": "Créer un composant Loop",
  "summary": "Un petit élément de contenu que vous pouvez déposer n’importe où.",
  "group": "Bases",
  "why": "<p>Un <b>composant Loop</b> est un petit élément de contenu vivant, comme une liste de tâches, un tableau ou une liste de contrôle. Contrairement à un document, il est fait pour être <b>déposé ailleurs</b> (une page, une conversation, un e-mail) et modifié à cet endroit.</p>\n      <p>Commencez par ajouter le composant et lui donner un <b>titre clair</b>, car il apparaîtra seul dans d’autres applications et les gens doivent savoir de quoi il s’agit. Ajoutez ensuite ses éléments.</p>\n      <p>Gardez un composant pour un seul objectif. Une liste de tâches pour un lancement se partage et se tient à jour plus facilement qu’une liste de tout.</p>",
  "quiz": {
   "q": "Qu’est-ce qu’un composant Loop ?",
   "opts": [
    "Un petit bloc de contenu vivant que vous placez dans différentes applications",
    "Un type de dossier de messagerie",
    "Un raccourci vers un document"
   ]
  },
  "guided": {
   "task": "Ajoutez une <b>Liste de tâches</b> intitulée <b>Launch tasks</b> avec les éléments <b>Draft email</b> et <b>Review deck</b>.",
   "steps": [
    "Cliquez sur + Liste de tâches.",
    "Remplacez le titre par Launch tasks.",
    "Tapez chaque élément et appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Ajoutez une <b>Liste de tâches</b> intitulée <b>Event checklist</b> avec <b>Book venue</b>, <b>Send invites</b> et <b>Order food</b>.",
   "hint": "D’abord le titre, puis un élément par Entrée."
  },
  "real": "Dans Loop, ouvrez un espace de travail et une page, tapez / pour insérer un composant, et choisissez Liste de tâches."
 },
 "live-sync": {
  "title": "Un composant, affiché partout",
  "summary": "Un composant partagé est le même objet, pas une copie.",
  "group": "Bases",
  "why": "<p>Lorsque vous partagez un composant Loop dans une conversation, vous <b>n’envoyez pas</b> une copie. La conversation et la page montrent le <b>même objet vivant</b>. Une modification faite à un endroit apparaît immédiatement à l’autre.</p>\n      <p>C’est l’intérêt : personne n’a besoin de demander « est-ce la dernière version ? », car il n’en existe qu’une. Cela demande aussi de la prudence. Une modification faite dans la conversation change aussi la page.</p>\n      <p>Utilisez les composants pour ce qui change souvent et est utilisé par plusieurs personnes, comme les listes de tâches et les ordres du jour.</p>",
  "quiz": {
   "q": "Vous cochez un élément d’un composant partagé dans une conversation. Que se passe-t-il sur la page d’origine ?",
   "opts": [
    "L’élément est coché là aussi, car c’est un seul composant vivant",
    "Rien, la conversation contient une copie",
    "La page vous demande de l’approuver"
   ]
  },
  "guided": {
   "task": "<b>Copiez la liste de tâches dans la conversation Teams</b>, puis cochez <b>Draft email</b> <b>depuis la copie de la conversation</b>. Vérifiez que la page l’affiche coché aussi.",
   "steps": [
    "Cliquez sur Copier dans la conversation Teams sous la liste.",
    "Dans le volet de la conversation Teams, cochez Draft email.",
    "Regardez la page : l’élément y est coché aussi."
   ]
  },
  "unguided": {
   "task": "Partagez <b>Agenda</b> dans la conversation, puis ajoutez l’élément <b>Budget review</b> <b>depuis la copie de la conversation</b>.",
   "hint": "Utilisez la zone Ajouter un élément dans le volet de la conversation Teams."
  },
  "real": "Dans Loop, cliquez sur Copier le composant, collez-le dans une conversation Teams, et modifiez-le là. Rouvrez ensuite la page Loop pour voir la modification."
 },
 "assign": {
  "title": "Affecter des éléments dans un composant",
  "summary": "Faire de chaque élément le travail de quelqu’un.",
  "group": "Bases",
  "why": "<p>Un élément sans responsable n’est qu’un souhait. Dans un composant de liste de tâches, vous pouvez <b>affecter</b> chaque élément à une personne, pour savoir clairement qui fait quoi.</p>\n      <p>Affectez au moment où le travail est réparti, et cochez les éléments au fur et à mesure qu’ils sont <b>faits</b>. Comme le composant est vivant, chacun voit les responsables et l’avancement sans réunion de suivi.</p>\n      <p>Un seul responsable par élément fonctionne le mieux. Deux responsables aboutissent souvent à ce que personne n’agisse.</p>",
  "quiz": {
   "q": "Combien de responsables un élément de tâche doit-il avoir ?",
   "opts": [
    "Un seul, pour que l’on sache clairement qui agit",
    "Autant que possible",
    "Aucun, affectez toute la liste"
   ]
  },
  "guided": {
   "task": "Affectez <b>Review deck</b> à <b>Ben</b> et cochez <b>Draft email</b> comme terminé.",
   "steps": [
    "Choisissez Ben dans la zone Affecter à côté de Review deck.",
    "Cochez Draft email."
   ]
  },
  "unguided": {
   "task": "Affectez <b>Book venue</b> à <b>Ana</b> et <b>Send invites</b> à <b>Cy</b>.",
   "hint": "Utilisez la zone Affecter à côté de chaque élément."
  },
  "real": "Dans Loop, tapez @ suivi d’un nom dans un élément de liste de tâches pour l’affecter, et ajoutez une date d’échéance depuis le menu de l’élément."
 },
 "due-dates": {
  "title": "Donner une date d’échéance aux éléments partagés",
  "summary": "Une date d’échéance sur un élément affiche l’échéance partout où la liste apparaît.",
  "group": "Garder les composants à jour",
  "why": "<p>Une liste de tâches partagée n’est utile que si chacun sait quand les choses sont attendues. Une <b>date d’échéance</b> sur chaque élément affiche l’échéance dans la liste, pour que toutes les personnes qui voient le composant voient la même date.</p>\n      <p>Mettez la date sur l’élément, pas dans son texte. « Send invites (by 1 Dec) » ne peut ni se trier ni se vérifier, alors qu’une vraie date d’échéance le peut. Gardez les dates dans un seul format, pour que chacun les lise de la même façon.</p>\n      <p>Revoyez les dates quand le plan change. Une date qui n’est plus vraie est pire que pas de date, car les gens agissent encore dessus.</p>",
  "quiz": {
   "q": "Où doit figurer l’échéance d’une tâche partagée ?",
   "opts": [
    "Comme date d’échéance sur cet élément",
    "Tapée dans le texte de l’élément",
    "Dans un message séparé que personne ne lit"
   ]
  },
  "guided": {
   "task": "Donnez à <b>Send invites</b> la date d’échéance <b>2026-12-01</b>, pour que l’échéance s’affiche dans la liste.",
   "steps": [
    "Ouvrez le composant Event checklist.",
    "Réglez la date d’échéance de Send invites sur 2026-12-01."
   ]
  },
  "unguided": {
   "task": "Réglez <b>Book venue</b> pour qu’il soit dû le <b>2026-11-28</b> et <b>Order food</b> pour qu’il soit dû le <b>2026-12-05</b>. Laissez <b>Send invites</b> sans date.",
   "hint": "Chaque élément a sa propre date d’échéance. Utilisez le format de date 2026-12-05."
  },
  "real": "Dans Loop, tapez / et choisissez Date, ou ajoutez une date d’échéance à un élément de liste de tâches depuis son menu, pour qu’elle s’affiche partout où le composant est partagé."
 },
 "progress": {
  "title": "Suivre l’avancement d’une liste partagée",
  "summary": "Voir combien d’éléments sont faits, sans compter à l’œil.",
  "group": "Garder les composants à jour",
  "why": "<p>Une liste de dix éléments dont sept sont cochés indique à un lecteur où en est le travail. Calculez l’avancement honnêtement : les éléments faits sur l’ensemble des éléments, et non seulement ceux dont vous vous souvenez.</p>\n      <p>Cochez un élément quand il est réellement fait, et non quand il est commencé. Une liste qui affiche 100 % alors qu’une étape est encore ouverte donne une fausse impression que le travail est terminé.</p>\n      <p>Quand vous retirez un élément qui ne s’applique plus, l’avancement se recalcule. Vérifiez que le total que vous communiquez veut encore dire ce que vous voulez dire.</p>",
  "quiz": {
   "q": "Votre liste compte quatre éléments et vous en avez coché deux. Quel avancement faut-il annoncer ?",
   "opts": [
    "50 %, deux sur quatre faits",
    "100 %, car deux sont en cours",
    "2 %, car la liste est courte"
   ]
  },
  "guided": {
   "task": "Cochez <b>Book venue</b> et <b>Send invites</b> dans l’Event checklist, pour que le composant affiche deux éléments faits sur trois.",
   "steps": [
    "Cochez Book venue.",
    "Cochez Send invites."
   ]
  },
  "unguided": {
   "task": "La liste Launch tasks compte quatre éléments, et <b>Draft email</b> n’est plus nécessaire. Retirez-le, puis cochez les deux autres éléments terminés pour que l’avancement affiche 100 %.",
   "hint": "Retirez l’élément qui ne s’applique plus, puis cochez les autres. L’avancement porte sur les éléments restants."
  },
  "real": "Dans Loop, cochez un élément pour le marquer comme fait. L’avancement s’affiche sur le composant, pour que quiconque l’ouvre voie où en est le travail."
 },
 "tidy": {
  "title": "Retirer ce qui ne s’applique plus",
  "summary": "Supprimer les éléments terminés ou devenus inutiles, pour que la liste reste utile.",
  "group": "Garder les composants à jour",
  "why": "<p>Une liste partagée s’allonge avec le temps, et les anciens éléments cachent ceux qui comptent. Retirez les éléments qui ne s’appliquent plus, plutôt que de les laisser cochés ou ignorés.</p>\n      <p>Soyez prudent avec les éléments ajoutés par quelqu’un d’autre. Vérifiez avant de supprimer, car ils peuvent encore être utiles. Une courte note sur ce que vous avez retiré et pourquoi évite une question plus tard.</p>\n      <p>Comme un composant est partagé, une suppression est visible partout où la liste apparaît. Faites-la avec le même soin que pour une modification d’un document en cours d’utilisation.</p>",
  "quiz": {
   "q": "Un élément d’une liste partagée n’est plus nécessaire, mais un collègue l’a ajouté. Que faites-vous d’abord ?",
   "opts": [
    "Je vérifie avec le collègue, puis je le supprime",
    "Je le supprime sans vérifier",
    "Je le laisse, car il ne m’appartient pas"
   ]
  },
  "guided": {
   "task": "Retirez l’élément <b>Old venue quote</b> de l’Event checklist. Laissez les autres éléments en place.",
   "steps": [
    "Sélectionnez Old venue quote.",
    "Retirez-le de la liste."
   ]
  },
  "unguided": {
   "task": "Retirez les deux éléments marqués comme terminés dans la liste Launch tasks (<b>Draft email</b> et <b>Review deck</b>, tous deux cochés). Gardez <b>Book room</b>, qui n’est pas encore fait.",
   "hint": "Retirez seulement les deux éléments cochés. Book room reste."
  },
  "real": "Dans Loop, ouvrez le menu de l’élément et choisissez Supprimer. Retirer un élément d’une copie d’un composant partagé le retire de toutes les copies."
 }
};
