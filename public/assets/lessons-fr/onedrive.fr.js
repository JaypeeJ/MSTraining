window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.onedrive = {
 "organize": {
  "title": "Dossiers et déplacement de fichiers",
  "summary": "Structurer les fichiers une fois, et déplacer plutôt que copier.",
  "group": "Organiser",
  "why": "<p>Les dossiers donnent à chaque fichier un emplacement clair. Créez un dossier selon son usage (Factures, Rapports), puis <b>déplacez</b> les fichiers dedans.</p>\n      <p><b>Déplacer</b> conserve une seule copie : un seul endroit à mettre à jour et un seul endroit où chercher. <b>Copier</b> crée une seconde version qui se décale peu à peu. Déplacer garde aussi le partage et l’historique des versions avec le fichier.</p>\n      <p>Dans OneDrive, vous pouvez <b>faire glisser</b> un fichier sur un dossier, ou le sélectionner et utiliser <b>Déplacer vers</b>. Double-cliquez sur un dossier pour l’ouvrir.</p>",
  "quiz": {
   "q": "Pourquoi déplacer un fichier plutôt que le copier dans un dossier ?",
   "opts": [
    "Vous gardez une seule copie, donc rien ne devient périmé",
    "La copie n’est pas possible",
    "Déplacer rend le fichier plus petit"
   ]
  },
  "guided": {
   "task": "Créez un dossier nommé <b>Invoices</b> et déplacez-y <b>invoice-1.pdf</b> et <b>invoice-2.pdf</b>. Laissez photo.jpg où il est.",
   "steps": [
    "Cliquez sur Nouveau dossier, saisissez Invoices, puis cliquez sur Créer.",
    "Faites glisser invoice-1.pdf sur le dossier Invoices.",
    "Faites glisser invoice-2.pdf sur le dossier également."
   ]
  },
  "unguided": {
   "task": "Créez un dossier <b>Reports</b> et déplacez-y les trois fichiers <b>report</b>. Ne touchez pas à notes.txt.",
   "hint": "Faites glisser chaque fichier sur le dossier, ou utilisez Déplacer vers."
  },
  "real": "Dans OneDrive, sélectionnez plusieurs fichiers avec Ctrl+clic, puis faites-les glisser tous ensemble sur un dossier."
 },
 "share": {
  "title": "Partager avec la bonne autorisation",
  "summary": "Ne donner aux personnes que l’accès dont elles ont besoin.",
  "group": "Partage",
  "why": "<p>Partager envoie un <b>accès</b>, pas une copie : tout le monde voit le même fichier à jour. Décidez <b>qui</b> et <b>ce qu’il peut faire</b>.</p>\n      <p>La règle est l’<b>accès minimum</b> : choisissez <b>Peut afficher</b>, sauf si la personne doit modifier. Partagez avec des <b>personnes nommées</b> plutôt qu’avec « toute personne disposant du lien », car un lien peut être transféré à n’importe qui.</p>\n      <p>Vous pouvez modifier ou retirer l’accès plus tard, donc commencez restreint.</p>",
  "quiz": {
   "q": "Ana doit seulement lire votre budget. Quelle autorisation lui donnez-vous ?",
   "opts": [
    "Peut afficher",
    "Peut modifier",
    "Toute personne disposant du lien peut modifier"
   ]
  },
  "guided": {
   "task": "Partagez <b>budget.xlsx</b> avec <b>Ana</b>, en <b>lecture seule</b>.",
   "steps": [
    "Cliquez sur budget.xlsx pour le sélectionner.",
    "Cliquez sur Partager.",
    "Choisissez Ana et Peut afficher, puis cliquez sur Partager."
   ]
  },
  "unguided": {
   "task": "Permettez à <b>Ben</b> de <b>modifier</b> <b>plan.docx</b>. Personne d’autre n’a accès.",
   "hint": "Sélectionnez le fichier, Partager, choisissez Ben et Peut modifier."
  },
  "real": "Dans OneDrive, cliquez sur Partager, puis ouvrez les paramètres du lien pour voir qui peut l’utiliser et s’il expire."
 },
 "recover": {
  "title": "Récupérer des fichiers et des versions",
  "summary": "Annuler une suppression ou une mauvaise modification sans paniquer.",
  "group": "Organiser",
  "why": "<p>Les fichiers supprimés vont d’abord dans la <b>Corbeille</b>, donc une suppression est généralement réversible. Ouvrez-la, sélectionnez le fichier et cliquez sur <b>Restaurer</b> pour le remettre à sa place.</p>\n      <p>Les modifications sont protégées aussi. <b>L’historique des versions</b> conserve les versions précédentes d’un fichier. Si une modification récente l’a abîmé, restaurez la dernière bonne version. La restauration ajoute l’ancien contenu comme version la plus récente, donc rien n’est perdu.</p>\n      <p>Regardez dans la Corbeille et l’historique des versions avant de tout reconstruire.</p>",
  "quiz": {
   "q": "Vous avez supprimé un fichier par erreur. Que faut-il essayer en premier ?",
   "opts": [
    "La Corbeille, puis Restaurer",
    "Le recréer de mémoire",
    "Demander à tout le monde une copie"
   ]
  },
  "guided": {
   "task": "Restaurez le fichier supprimé <b>thesis.docx</b>.",
   "steps": [
    "Cliquez sur Corbeille.",
    "Cliquez sur thesis.docx pour le sélectionner.",
    "Cliquez sur Restaurer."
   ]
  },
  "unguided": {
   "task": "La version 3 de <b>budget.xlsx</b> contient des erreurs. <b>Restaurez la version 2</b>.",
   "hint": "Sélectionnez le fichier, ouvrez Historique des versions, puis restaurez la version 2."
  },
  "real": "Dans OneDrive, faites un clic droit sur un fichier et choisissez Historique des versions. Ouvrez la Corbeille depuis le menu de gauche."
 },
 "links": {
  "title": "Partager avec un lien et fixer ses limites",
  "summary": "Un lien est une porte : choisissez ce qu’elle ouvre et quand elle se ferme.",
  "group": "Partage",
  "why": "<p>Un <b>lien</b> permet à quiconque le possède d’atteindre un fichier, même sans partage nommé. C’est pratique pour une remise rapide, mais le lien n’est aussi sûr que les personnes qui le reçoivent.</p>\n      <p>Choisissez d’abord le niveau : <b>afficher</b> permet de lire, <b>modifier</b> permet de changer le fichier. Donnez ensuite au lien une <b>date d’expiration</b> pour que l’accès se termine tout seul. Un lien qui n’expire jamais s’oublie facilement et se transfère facilement.</p>\n      <p>Pour les personnes que vous connaissez, préférez le partage nominatif. Utilisez un lien quand vous en avez vraiment besoin, et revérifiez-le ensuite.</p>",
  "quiz": {
   "q": "Vous voulez qu’un collègue lise un rapport cette semaine seulement. Quel est le lien le plus sûr ?",
   "opts": [
    "Un lien en lecture seule qui expire à la fin de la semaine",
    "Un lien de modification sans date d’expiration",
    "Un lien public publié sur le wiki de l’équipe"
   ]
  },
  "guided": {
   "task": "Créez un lien en <b>lecture seule</b> vers <b>report.pdf</b> qui expire le <b>2026-12-31</b>.",
   "steps": [
    "Cliquez sur report.pdf pour le sélectionner.",
    "Cliquez sur Obtenir le lien.",
    "Choisissez Toute personne disposant du lien peut afficher, réglez la date d’expiration, puis cliquez sur Créer le lien."
   ]
  },
  "unguided": {
   "task": "Créez un lien de <b>modification</b> vers <b>draft.docx</b> qui expire le <b>2027-01-15</b>, pour un contributeur qui doit faire des changements.",
   "hint": "Choisissez Toute personne disposant du lien peut modifier, puis réglez la date."
  },
  "real": "Dans OneDrive, faites un clic droit sur un fichier et choisissez Partager, puis les paramètres du lien pour modifier qui peut l’utiliser et quand il expire."
 },
 "sync": {
  "title": "Garder des fichiers sur votre appareil",
  "summary": "Les fichiers en ligne uniquement ne prennent pas de place ; ceux de l’appareil fonctionnent hors connexion.",
  "group": "Partage",
  "why": "<p>OneDrive peut garder des fichiers uniquement dans le cloud, pour qu’ils ne prennent aucune place sur votre ordinateur. Les ouvrir les télécharge. Vous pouvez aussi choisir de <b>garder un fichier sur cet appareil</b>, pour qu’il fonctionne sans connexion.</p>\n      <p>Gardez sur l’appareil les fichiers dont vous avez besoin hors connexion : une présentation pour un voyage, un document que vous modifiez chaque jour. Laissez le reste en ligne pour gagner de la place.</p>\n      <p>Les fichiers gardés sur l’appareil restent synchronisés : les modifications faites hors connexion sont envoyées dès que vous êtes reconnecté.</p>",
  "quiz": {
   "q": "Vous partez en avion demain et avez besoin d’un document sans Internet. Que faites-vous ?",
   "opts": [
    "Garder ce fichier sur cet appareil avant de partir",
    "Garder tous les fichiers sur l’appareil",
    "Vous envoyer une copie par e-mail"
   ]
  },
  "guided": {
   "task": "Gardez <b>trip-plan.docx</b> sur cet appareil pour qu’il fonctionne hors connexion. Laissez <b>archive.zip</b> en ligne uniquement.",
   "steps": [
    "Cliquez sur trip-plan.docx pour le sélectionner.",
    "Cliquez sur Garder sur cet appareil."
   ]
  },
  "unguided": {
   "task": "Gardez <b>slides.pptx</b> et <b>notes.docx</b> sur cet appareil, et laissez <b>old-data.csv</b> en ligne uniquement.",
   "hint": "Sélectionnez chaque fichier et cliquez sur Garder sur cet appareil. La coche à côté du nom indique qu’il est gardé sur cet appareil."
  },
  "real": "Dans OneDrive, faites un clic droit sur un fichier et choisissez Toujours garder sur cet appareil, ou Libérer de l’espace pour le repasser en ligne uniquement."
 },
 "search": {
  "title": "Trouver un fichier rapidement",
  "summary": "Chercher par nom au lieu d’ouvrir dossier après dossier.",
  "group": "Trouver des fichiers",
  "why": "<p>Quand vous ne vous souvenez plus où se trouve un fichier, <b>cherchez</b> par son nom. OneDrive parcourt tous les dossiers, donc vous n’avez pas besoin de connaître le chemin.</p>\n      <p>Tapez une partie du nom : un mot court et distinctif marche le mieux, comme « budget » plutôt que « le fichier que j’ai fait en mars ». Les résultats indiquent la correspondance, et vous ouvrez le fichier depuis là.</p>\n      <p>Nommez bien vos fichiers pour que la recherche fonctionne : un nom clair avec une date (« budget-2026-t3 ») se retrouve plus vite que « final v2 ».</p>",
  "quiz": {
   "q": "Vous vous souvenez qu’un fichier contenait « budget » dans son nom, mais pas dans quel dossier il est. Que faites-vous ?",
   "opts": [
    "Chercher « budget »",
    "Ouvrir chaque dossier un par un",
    "Demander à un collègue où il se trouve"
   ]
  },
  "guided": {
   "task": "Trouvez le fichier <b>budget-q3.xlsx</b> en cherchant <b>budget</b>, puis ouvrez-le.",
   "steps": [
    "Tapez budget dans la zone de recherche.",
    "Cliquez sur budget-q3.xlsx dans les résultats."
   ]
  },
  "unguided": {
   "task": "Trouvez <b>la présentation du T4</b> en cherchant <b>presentation</b>, puis ouvrez-la.",
   "hint": "Cherchez le mot distinctif, puis ouvrez le résultat."
  },
  "real": "Dans OneDrive, cliquez dans la zone de recherche en haut et tapez une partie du nom. Les résultats incluent les fichiers de tous les dossiers."
 }
};
