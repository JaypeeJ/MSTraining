window.LESSON_FR = window.LESSON_FR || {};
window.LESSON_FR.powerapps = {
 "controls": {
  "title": "Ajouter des contrôles et régler leur texte",
  "summary": "Chaque propriété est une formule, et le texte se place entre guillemets.",
  "group": "Bases",
  "why": "<p>Un écran d’application se compose de <b>contrôles</b> : étiquettes, zones de texte, boutons. Vous les ajoutez depuis le menu Insertion, et chacun reçoit un nom comme Label1.</p>\n      <p>Chaque propriété d’un contrôle est une <b>formule</b>, et pas seulement une valeur tapée. C’est pourquoi le texte doit être entre <b>guillemets</b> : <code>\"Welcome\"</code> est le texte Welcome, alors que <code>Welcome</code> sans guillemets est un nom que Power Apps cherche et ne trouve pas.</p>\n      <p>Sélectionnez un contrôle, choisissez la propriété <b>Text</b> dans la liste, tapez la formule dans la barre de formule, puis appuyez sur Entrée.</p>",
  "quiz": {
   "q": "Quelle formule fait afficher le mot Hello à une étiquette ?",
   "opts": [
    "\"Hello\"",
    "Hello",
    "=Hello"
   ]
  },
  "guided": {
   "task": "Ajoutez une <b>étiquette</b> et réglez son <b>Text</b> sur <b>Welcome to the app</b>.",
   "steps": [
    "Cliquez sur Étiquette dans la barre Insertion.",
    "Dans la barre de formule, tapez \"Welcome to the app\" avec les guillemets.",
    "Appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Ajoutez un <b>bouton</b> et réglez son <b>Text</b> sur <b>Submit</b>.",
   "hint": "Insérez un bouton, puis tapez \"Submit\" dans la barre de formule, avec les guillemets."
  },
  "real": "Dans Power Apps Studio, sélectionnez un contrôle et regardez la liste des propriétés et la barre de formule au-dessus de la zone de travail. Modifiez Text et observez le contrôle se mettre à jour pendant que vous tapez."
 },
 "formulas": {
  "title": "Relier les contrôles avec une formule",
  "summary": "Un contrôle lit un autre, et se met à jour tout seul.",
  "group": "Bases",
  "why": "<p>La puissance d’une application tient au fait qu’un contrôle peut <b>lire un autre</b>. <code>TextInput1.Text</code> signifie « ce qui est tapé dans TextInput1 à cet instant ».</p>\n      <p>Assemblez des textes avec <b>&amp;</b> : <code>\"Hello, \" &amp; TextInput1.Text</code> affiche Hello, suivi du nom tapé. L’étiquette se met à jour <b>pendant que l’utilisateur tape</b>, sans bouton d’actualisation, car les formules se recalculent automatiquement.</p>\n      <p>Testez en appuyant sur <b>Lecture</b>, en tapant dans la zone, et en observant l’étiquette changer.</p>",
  "quiz": {
   "q": "Que affiche \"Hello, \" & TextInput1.Text si l’utilisateur tape Ana ?",
   "opts": [
    "Hello, Ana",
    "Hello, TextInput1.Text",
    "Une erreur"
   ]
  },
  "guided": {
   "task": "Faites afficher à <b>Label1</b> <b>Hello, </b> suivi de ce qui est tapé dans <b>TextInput1</b>.",
   "steps": [
    "Cliquez sur Label1 pour le sélectionner.",
    "Dans la formule Text, tapez \"Hello, \" & TextInput1.Text.",
    "Appuyez sur Entrée, puis essayez Lecture."
   ]
  },
  "unguided": {
   "task": "Faites afficher à <b>Label1</b> <b>Full name: </b>, puis le texte de <b>TextInput1</b>, un espace, et le texte de <b>TextInput2</b>.",
   "hint": "Assemblez quatre éléments avec &, et n’oubliez pas l’espace entre les noms."
  },
  "real": "Dans Power Apps Studio, appuyez sur F5 (ou le bouton Lecture), tapez dans une zone de texte, et observez les contrôles qui s’y réfèrent se mettre à jour en direct."
 },
 "button": {
  "title": "Faire agir un bouton",
  "summary": "OnSelect contient l’action, et Notify affiche un message.",
  "group": "Bases",
  "why": "<p>La propriété <b>Text</b> indique ce qu’un contrôle affiche. La propriété <b>OnSelect</b> d’un bouton indique <b>ce qui se passe quand on appuie dessus</b>. Ce sont deux propriétés différentes du même contrôle.</p>\n      <p><code>Notify(\"Saved!\")</code> affiche une bannière de message. Vous pouvez aussi construire le message à partir d’autres contrôles : <code>Notify(\"Thanks, \" &amp; TextInput1.Text &amp; \"!\")</code>.</p>\n      <p>Sélectionnez le bouton, passez la liste des propriétés de Text à <b>OnSelect</b>, puis tapez la formule. Testez-la en mode Lecture.</p>",
  "quiz": {
   "q": "Quelle propriété contient l’action exécutée quand un bouton est pressé ?",
   "opts": [
    "OnSelect",
    "Text",
    "Fill"
   ]
  },
  "guided": {
   "task": "Faites afficher à <b>Button1</b> un message <b>Saved!</b> quand on appuie dessus.",
   "steps": [
    "Cliquez sur Button1 pour le sélectionner.",
    "Passez la liste des propriétés de Text à OnSelect.",
    "Tapez Notify(\"Saved!\") et appuyez sur Entrée."
   ]
  },
  "unguided": {
   "task": "Quand on appuie sur <b>Button1</b>, affichez <b>Thanks, </b>, puis le nom tapé dans <b>TextInput1</b>, puis <b>!</b>",
   "hint": "OnSelect avec Notify, en assemblant trois éléments avec &."
  },
  "real": "Dans Power Apps Studio, sélectionnez un bouton, choisissez OnSelect dans la liste des propriétés, et tapez Notify(\"Hello\"). Appuyez sur Lecture et cliquez sur le bouton."
 },
 "gallery": {
  "title": "Afficher une liste filtrée d’enregistrements",
  "summary": "Une galerie affiche de nombreux enregistrements, filtrés par une formule que vous écrivez.",
  "group": "Données et listes",
  "why": "<p>Une application affiche en général de nombreux enregistrements, comme des tâches ou des commandes. Une <b>galerie</b> affiche une liste de ces enregistrements. Sa propriété <b>Items</b> contient une formule qui décide lesquels apparaissent, donc la liste change quand les données changent.</p>\n      <p><b>Filter</b> ne garde que les enregistrements qui correspondent : par exemple, les tâches affectées à la personne qui utilise l’application. Vérifiez exactement le nom du champ et le texte, car un filtre qui ne correspond à rien affiche une galerie vide, ce qui ressemble à un bogue de l’application.</p>\n      <p>Gardez les filtres simples. Un filtre qu’on ne peut pas expliquer en une phrase est difficile à corriger plus tard.</p>",
  "quiz": {
   "q": "Vous voulez qu’une galerie n’affiche que les tâches de Ana. Que doit faire sa formule Items ?",
   "opts": [
    "Filtrer la table des tâches où owner est Ana",
    "Afficher toutes les tâches et les masquer avec une couleur",
    "Copier les tâches de Ana dans l’application à la main"
   ]
  },
  "guided": {
   "task": "Faites une galerie qui n’affiche que les tâches dont le <b>owner</b> est <b>Ana</b>, depuis la table Tasks.",
   "steps": [
    "Ajoutez une Galerie et réglez son Items sur Filter(Tasks, owner, \"Ana\").",
    "Vérifiez qu’elle ne liste que Write brief et Book room."
   ]
  },
  "unguided": {
   "task": "Faites une galerie qui n’affiche que les tâches <b>terminées</b>, où <b>done</b> vaut <b>yes</b> dans la table Tasks. Utilisez le nom du champ exactement comme il est dans la table.",
   "hint": "Le champ du filtre est done, et la valeur est \"yes\"."
  },
  "real": "Dans Power Apps Studio, ajoutez une Galerie depuis Insertion, sélectionnez-la, puis tapez une formule Filter dans la zone Items. La galerie se met à jour pendant que vous tapez."
 },
 "collect": {
  "title": "Garder une liste en mémoire pendant l’exécution",
  "summary": "Collect conserve les enregistrements choisis par l’utilisateur, jusqu’à la fermeture de l’application.",
  "group": "Données et listes",
  "why": "<p>Parfois, l’application doit retenir ce que l’utilisateur a choisi : un panier d’articles, un ensemble de tâches sélectionnées. Une <b>collection</b> contient ces enregistrements pendant que l’application tourne. Utilisez <b>Collect</b> pour ajouter un enregistrement, par exemple celui sur lequel l’utilisateur a appuyé.</p>\n      <p>Une collection n’existe que dans l’application en cours. Quand l’application se ferme, elle repart vide : ce qui doit durer appartient à la source de données, et non à une collection.</p>\n      <p>Ajoutez chaque enregistrement une seule fois. Collecter deux fois le même enregistrement crée des doublons, qui apparaissent comme le même élément affiché deux fois.</p>",
  "quiz": {
   "q": "Un utilisateur choisit plusieurs tâches à revoir ensemble. Où garder ces choix pendant l’exécution ?",
   "opts": [
    "Dans une collection, avec Collect",
    "Dans une étiquette qui n’affiche que le dernier choix",
    "Nulle part, ils sont affichés à l’écran de toute façon"
   ]
  },
  "guided": {
   "task": "Quand l’utilisateur appuie sur <b>Review deck</b>, ajoutez-la à une collection nommée <b>Picked</b>.",
   "steps": [
    "Réglez le OnSelect du bouton sur Collect(Picked, 2), en utilisant l’identifiant de Review deck.",
    "Appuyez sur Lecture, cliquez sur le bouton, et vérifiez que Picked contient Review deck."
   ]
  },
  "unguided": {
   "task": "Collectez <b>Write brief</b> et <b>Book room</b> dans une collection nommée <b>Picked</b>, une fois chacun, pour qu’elle contienne exactement deux enregistrements.",
   "hint": "Collectez chaque enregistrement une seule fois. Pour chacun : ajoutez un bouton, réglez son OnSelect sur Collect(Picked, id), puis appuyez sur Lecture et cliquez dessus. Collecter deux fois le même crée un doublon."
  },
  "real": "Dans Power Apps, utilisez Collect(NomDeLaCollection, Enregistrement) dans une formule OnSelect. Ici, l’enregistrement est désigné par son identifiant, comme Collect(Picked, 2)."
 },
 "patch": {
  "title": "Enregistrer une modification dans les données",
  "summary": "Patch modifie un seul enregistrement de la source de données, et seulement celui-là.",
  "group": "Données et listes",
  "why": "<p>Quand l’utilisateur modifie quelque chose dans l’application, la modification doit être enregistrée dans les données, sinon elle est perdue à la fermeture. <b>Patch</b> met à jour un enregistrement : vous indiquez la table, l’enregistrement à modifier, et les nouvelles valeurs.</p>\n      <p>Patch ne modifie que les champs que vous listez. Les autres champs de l’enregistrement restent inchangés, donc vous pouvez mettre à jour une seule valeur sans réécrire tout l’enregistrement.</p>\n      <p>Vérifiez d’abord l’identifiant de l’enregistrement. Un Patch visé sur le mauvais enregistrement modifie les données de quelqu’un d’autre, et rien ne vous avertit que ce n’était pas le bon.</p>",
  "quiz": {
   "q": "Un utilisateur marque une tâche comme faite. Quelle modification l’enregistre sans toucher aux autres tâches ?",
   "opts": [
    "Patch l’enregistrement de cette tâche, en réglant done sur yes",
    "Patch toutes les tâches sur done",
    "Collect la tâche dans une liste"
   ]
  },
  "guided": {
   "task": "Quand l’utilisateur appuie sur <b>Done</b> pour <b>Write brief</b> (identifiant 1), modifiez son champ <b>done</b> sur <b>yes</b>. Laissez Book room tel quel.",
   "steps": [
    "Réglez le OnSelect du bouton Done sur Patch(Tasks, 1, \"yes\").",
    "Appuyez sur Lecture, cliquez sur le bouton, et vérifiez que seule Write brief a changé."
   ]
  },
  "unguided": {
   "task": "Marquez <b>Book room</b> (identifiant 2) comme fait, avec <b>done</b> réglé sur <b>yes</b>. Son titre doit rester Book room.",
   "hint": "Patch l’enregistrement d’identifiant 2 en ne modifiant que done. Réglez le OnSelect du bouton, appuyez sur Lecture, puis cliquez dessus."
  },
  "real": "Dans Power Apps, utilisez Patch(SourceDeDonnées, Enregistrement, Valeur) dans une formule OnSelect. Ce simulateur règle le champ done, et l’enregistrement est désigné par son identifiant."
 }
};
