window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.sharepoint = {
 "metadata": {
  "title": "Importer et utiliser les métadonnées",
  "summary": "Les colonnes valent mieux que les dossiers pour trouver et filtrer les documents.",
  "group": "Organiser",
  "why": "<p>Une <b>bibliothèque de documents</b> stocke les fichiers d’une équipe. En plus du nom, chaque fichier peut porter des <b>métadonnées</b> : des colonnes supplémentaires comme <b>Statut</b>, projet ou propriétaire.</p>\n      <p>Les métadonnées valent mieux que des dossiers profonds, parce qu’un fichier peut être filtré, trié et regroupé selon n’importe quelle colonne. « Afficher tout ce qui est en révision » fonctionne sans ouvrir dix dossiers, et la recherche peut utiliser ces valeurs. Les valeurs de la colonne Statut sont Draft, In review et Approved, comme dans le simulateur.</p>\n      <p>Importez le fichier, puis remplissez ses colonnes tout de suite, pendant que vous savez ce qu’il est.</p>",
  "quiz": {
   "q": "Pourquoi ajouter une colonne Statut plutôt que ranger les fichiers dans des dossiers Draft et Approved ?",
   "opts": [
    "Vous pouvez filtrer et regrouper par Statut sans déplacer les fichiers",
    "Les dossiers ne peuvent pas contenir de fichiers",
    "Le statut charge les fichiers plus vite"
   ]
  },
  "guided": {
   "task": "Importez <b>campaign-brief.docx</b> et réglez son <b>Statut</b> sur <b>Approved</b>.",
   "steps": [
    "Cliquez sur Importer et choisissez campaign-brief.docx.",
    "Dans la colonne Statut du nouveau fichier, choisissez Approved."
   ]
  },
  "unguided": {
   "task": "Importez <b>budget-q4.xlsx</b> et réglez son <b>Statut</b> sur <b>In review</b>.",
   "hint": "Importez, sélectionnez le fichier, puis utilisez la colonne Statut."
  },
  "real": "Dans SharePoint, ouvrez une bibliothèque, cliquez sur Ajouter une colonne, puis essayez Filtrer par sur l’en-tête d’une colonne."
 },
 "versions": {
  "title": "Historique des versions plutôt que des copies",
  "summary": "Pourquoi « final_v2_FINAL » n’est jamais nécessaire.",
  "group": "Organiser",
  "why": "<p>SharePoint enregistre une <b>version</b> à chaque modification d’un fichier, avec la personne et la date. Un seul fichier avec son historique remplace une pile de copies nommées « final_v2_FINAL ».</p>\n      <p>Plusieurs personnes peuvent <b>co-rédiger</b> le même fichier, et si une modification tourne mal, vous <b>restaurez</b> une version antérieure. La restauration conserve l’historique : l’ancien contenu devient la version la plus récente.</p>\n      <p>Lisez les notes de version pour choisir la dernière bonne version avant de restaurer.</p>",
  "quiz": {
   "q": "Quelqu’un a enregistré de mauvaises modifications dans un fichier partagé. Quelle est la solution la plus propre ?",
   "opts": [
    "Restaurer la dernière bonne version depuis l’historique",
    "Envoyer une nouvelle copie à tout le monde",
    "Supprimer le fichier et recommencer"
   ]
  },
  "guided": {
   "task": "La version 3 de <b>policy.docx</b> était une erreur. <b>Restaurez la version 2</b>.",
   "steps": [
    "Cliquez sur policy.docx pour le sélectionner.",
    "Cliquez sur Historique des versions.",
    "Cliquez sur Restaurer à côté de la version 2."
   ]
  },
  "unguided": {
   "task": "Revenez à tout premier brouillon : <b>restaurez la version 1</b> de <b>handbook.docx</b>.",
   "hint": "L’historique des versions affiche chaque version avec un bouton Restaurer."
  },
  "real": "Dans SharePoint, sélectionnez un fichier, ouvrez le volet des détails et choisissez Historique des versions pour voir qui a modifié quoi et quand."
 },
 "permissions": {
  "title": "Autorisations : groupes et accès minimum",
  "summary": "Donner l’accès à un groupe, sur ce qui en a besoin et rien de plus.",
  "group": "Organiser",
  "why": "<p>Les autorisations SharePoint se <b>transmettent</b> vers le bas : quiconque peut ouvrir la bibliothèque peut ouvrir ce qu’elle contient, sauf si cela est modifié. Donnez l’accès au <b>niveau le plus bas qui fonctionne</b>.</p>\n      <p>Préférez les <b>groupes</b> (comme Marketing) aux personnes individuelles. Quand des personnes arrivent ou partent du groupe, l’accès suit automatiquement, et personne n’est oublié.</p>\n      <p>Choisissez l’autorisation la plus basse qui fait le travail : <b>Peut afficher</b> pour lire, <b>Peut modifier</b> pour changer. Évitez « Tout le monde » ou « Toute personne disposant du lien » pour tout ce qui est privé.</p>",
  "quiz": {
   "q": "L’équipe Marketing doit seulement lire le dossier Brand. Quelle est la meilleure configuration ?",
   "opts": [
    "Donner au groupe Marketing Peut afficher sur le dossier Brand",
    "Donner à Tout le monde Peut modifier sur toute la bibliothèque",
    "Partager le lien publiquement"
   ]
  },
  "guided": {
   "task": "Donnez au <b>groupe Marketing</b> <b>Peut afficher</b> sur le dossier <b>Brand</b> seulement. Ne touchez pas à Finance.",
   "steps": [
    "Cliquez sur le dossier Brand pour le sélectionner.",
    "Cliquez sur Partager.",
    "Choisissez le groupe Marketing et Peut afficher, puis cliquez sur Partager."
   ]
  },
  "unguided": {
   "task": "Donnez à <b>Ana</b> <b>Peut modifier</b> sur le dossier <b>Finance</b> seulement.",
   "hint": "Sélectionnez d’abord le dossier, puis Partager."
  },
  "real": "Dans SharePoint, ouvrez Autorisations du site pour voir les groupes Propriétaires, Membres et Visiteurs, et vérifiez si un dossier a des autorisations propres."
 },
 "checkout": {
  "title": "Extraire un document avant de le modifier",
  "summary": "Le verrouiller pendant votre travail pour que personne n’écrase vos modifications.",
  "group": "Co-rédaction et approbation",
  "why": "<p>Lorsque plusieurs personnes peuvent modifier le même document, <b>extrayez-le</b> avant de commencer. L’extraction le réserve pour vous : les autres peuvent le lire, mais ne peuvent pas l’extraire à leur tour, donc personne n’écrase vos modifications.</p>\n      <p><b>archivez-le</b> à la fin. Cela enregistre une nouvelle version et libère le verrou pour tout le monde. Un document laissé extrait pendant des jours bloque l’équipe, donc archivez-le dès que vous avez fini.</p>\n      <p>Seule la personne qui a extrait un document peut l’archiver. Cela protège le travail en cours.</p>",
  "quiz": {
   "q": "Vous voulez modifier une politique partagée sans que personne n’écrase vos changements. Que faites-vous d’abord ?",
   "opts": [
    "Extraire le document",
    "Le copier sur votre bureau",
    "Prévenir l’équipe par e-mail"
   ]
  },
  "guided": {
   "task": "Extrayez <b>policy.docx</b> pour pouvoir le modifier, puis archivez-le quand vous avez fini.",
   "steps": [
    "Cliquez sur policy.docx pour le sélectionner.",
    "Cliquez sur Extraire.",
    "Plus tard, cliquez sur Archiver pour enregistrer et libérer le document."
   ]
  },
  "unguided": {
   "task": "Extrayez <b>plan.docx</b>, puis constatez que <b>Ben</b> ne peut pas l’extraire à son tour. Laissez-le extrait à votre nom.",
   "hint": "Extrayez d’abord le fichier. La tentative de Ben affichera un message, et le fichier reste extrait à votre nom."
  },
  "real": "Dans SharePoint, sélectionnez un document et choisissez Extraire dans le menu Fichiers. Archivez avec un commentaire pour que l’historique explique la modification."
 },
 "approval": {
  "title": "Soumettre un document à approbation",
  "summary": "Brouillon, révision, approbation : seule la bonne personne peut approuver.",
  "group": "Co-rédaction et approbation",
  "why": "<p>Certains documents doivent être <b>approuvés</b> avant d’être utilisés : une politique, une grille tarifaire, une déclaration publique. La colonne Statut indique où en est le document : <b>Draft</b>, <b>In review</b>, puis <b>Approved</b>.</p>\n      <p>Soumettez à révision quand le document est prêt et archivé. Seul un <b>approbateur</b> peut le passer à Approved. Noter qui l’a approuvé, et quand, donne son sens à l’approbation.</p>\n      <p>Ne marquez pas votre propre travail comme Approved. L’intérêt de l’approbation est qu’une seconde personne le vérifie.</p>",
  "quiz": {
   "q": "Vous avez rédigé un nouveau document de tarifs. Qui doit l’approuver ?",
   "opts": [
    "Un approbateur qui ne l’a pas rédigé",
    "Vous, puisque vous l’avez écrit",
    "Personne, il est prêt dès qu’il est écrit"
   ]
  },
  "guided": {
   "task": "Soumettez <b>pricing.docx</b> à révision, puis faites-le approuver par l’approbateur <b>Ana</b>.",
   "steps": [
    "Cliquez sur pricing.docx, puis sur Soumettre pour révision.",
    "Cliquez sur Approuver, choisissez Ana, puis cliquez sur Approuver."
   ]
  },
  "unguided": {
   "task": "<b>brief.docx</b> est en révision. Approuvez-le en tant qu’<b>Ana</b>. N’approuvez rien d’autre.",
   "hint": "Sélectionnez brief.docx, cliquez sur Approuver, puis choisissez l’approbateur."
  },
  "real": "Dans SharePoint, ajoutez une colonne Statut avec une liste de choix, ou utilisez l’approbation de contenu dans les paramètres de la bibliothèque pour que les approbateurs soient sollicités automatiquement."
 },
 "views": {
  "title": "Filtrer une bibliothèque avec une vue",
  "summary": "Voir seulement ce qui compte maintenant, sans déplacer aucun fichier.",
  "group": "Trouver des documents",
  "why": "<p>Une <b>vue</b> est une manière enregistrée de regarder une bibliothèque. Filtrez-la par une colonne de métadonnées, comme Statut, et vous ne voyez que les documents correspondants, sans déplacer les fichiers dans des dossiers séparés.</p>\n      <p>Les vues gardent la bibliothèque bien rangée : une seule copie de chaque fichier, et une vue pour chaque question posée souvent (« qu’est-ce qui attend une révision ? », « qu’est-ce qui est approuvé ? »).</p>\n      <p>Une vue filtrée ne change que ce que vous voyez. Effacez le filtre pour revenir à la bibliothèque complète.</p>",
  "quiz": {
   "q": "Vous voulez voir seulement les documents en attente de révision. Quelle est la meilleure approche ?",
   "opts": [
    "Une vue filtrée sur Statut = In review",
    "Déplacer ces documents dans un dossier Révision",
    "Ouvrir chaque document un par un"
   ]
  },
  "guided": {
   "task": "Filtrez la bibliothèque pour n’afficher que les documents dont le Statut est <b>Approved</b>.",
   "steps": [
    "Ouvrez les options d’affichage de la bibliothèque.",
    "Filtrez la colonne Statut sur Approved."
   ]
  },
  "unguided": {
   "task": "Filtrez la bibliothèque pour n’afficher que les documents <b>In review</b>. Vérifiez ensuite qu’un seul document s’affiche.",
   "hint": "Filtrez sur Statut, choisissez In review, et comptez les résultats."
  },
  "real": "Dans SharePoint, ouvrez une bibliothèque et utilisez Filtrer sur n’importe quel en-tête de colonne, ou créez une vue depuis le menu Affichage et ajoutez un filtre."
 }
};
