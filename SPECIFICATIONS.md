# Spécifications fonctionnelles — Labo base de données, Module 164

## 1. Vision et périmètre

Application pédagogique en français pour les apprentis informaticiens de première année et leurs formateurs. Elle accompagne les quatre premiers cours du module 164 et remplace progressivement les exercices de conception concernés, notamment la finalisation du MLD précédemment réalisée dans UMLet. Elle complète les présentations du formateur, sans remplacer l'enseignement ni le travail SQL dans MySQL Workbench.

Le contexte Pokémon sert de fil conducteur. L'application rend observables les liens entre besoins métier, MCD, MLD, formulaires et enregistrements, sans imposer la manipulation d'un logiciel de dessin complexe.

Ce document définit les comportements communs. Les fichiers de `docs/references/activites/` précisent les comportements propres à chaque activité. Les détails techniques figurent dans `ARCHITECTURE.md`.

## 2. Sources de référence et priorité

- `docs/references/cours/` : Programme.webp, quatre supports de cours et Module164-exercices.pdf. Ils définissent le contexte, le vocabulaire et la progression pédagogique ; les anciens exercices ne sont pas à reproduire automatiquement.
- `docs/references/conventions/` : conventions originales de modélisation, types et contraintes. `conventions-complementaires.md` prévaut explicitement sur les autres conventions en cas de divergence (notamment nommage des tables associatives par les deux noms au singulier séparés par `_`).
- `docs/references/modeles/modele-pokemon.md` : modèle pédagogique commun actualisé ; il prévaut sur les captures originales pour les adaptations validées. Conserver les noms exacts des tables et des champs. Ne pas réintroduire `fk_evolution`. Respecter les FK obligatoires corrigées.
- `docs/wireframes/` : maquettes indicatives de l'interface générale et du mode formateur. Les exigences fonctionnelles priment sur les anciennes propositions graphiques, notamment pour le quatrième réglage du mode guidé et l'absence de profils apprenants.
- `docs/references/activites/` : règles spécifiques, scénarios, objectifs et critères d'acceptation. En cas de divergence apparente avec une règle commune, appliquer la précision propre à l'activité lorsqu'elle constitue une exception explicite ; sinon signaler le conflit avant d'implémenter.

Ne pas inventer de convention, de règle métier ni de champ manquant. La référence technique externe Pokédex n'impose pas les fonctionnalités du nouveau projet.

## 3. Principes pédagogiques

- Dévoilement progressif des notions ; ne pas exiger de prérequis non encore enseignés.
- Alterner questionnement, prédiction, manipulation, observation et conceptualisation.
- Faire correspondre les représentations synchronisées et rendre visibles les conséquences des choix.
- Autoriser les modèles techniquement exploitables mais pédagogiquement incorrects lorsqu'ils servent à l'expérimentation. Ne pas corriger automatiquement le travail.
- Distinguer l'erreur technique, la violation d'une contrainte du modèle courant et l'inadéquation aux besoins métier.
- Ne pas révéler prématurément les réponses ; fournir une aide générale et des retours utiles.
- Les objectifs pédagogiques propres aux activités précisent comportement observable, conditions et performance minimale. Les seuils indicatifs de première tentative ne constituent pas des verrous logiciels.

## 4. Utilisateurs et interface générale

Deux usages : apprenti anonyme et formateur authentifié. Aucun compte, profil, nom ou suivi individuel centralisé d'apprenti n'est requis.

En-tête : icône de base de données, titre « Labo base de données — Module 164 », sous-titre « Apprendre les bases de données pas à pas ». Indication « Mode formateur actif » uniquement lorsqu'il est actif ; accès aux réglages par une icône d'engrenage. Un bouton voisin permet de basculer entre thème clair et thème sombre. Le choix est mémorisé dans le navigateur. Pas de cloche, profil apprenti, bouton d'aide global ni menu de profil superflu.

La navigation latérale présente le numéro et le titre des quatre cours, avec leurs activités en sous-entrées dépliables. Les onglets au-dessus de la zone centrale reprennent ces mêmes libellés et indiquent le cours actif. L’activité active est clairement identifiable. La visibilité et le verrouillage s’appliquent aussi lors de l’accès par lien direct.

L'espace de travail présente le titre, les consignes utiles, le simulateur et les commandes pertinentes. Les maquettes ne figent pas les dimensions ; privilégier la lisibilité sur ordinateur et au projecteur. Les états et erreurs ne reposent pas uniquement sur la couleur.

## 5. Catalogue des activités

| Cours | Activité | Intention | Statut fonctionnel |
|---|---|---|---|
| 1 | 1.1 — Derrière une application | Manipuler une mini-application Pokémon, révéler les données brutes sous forme de fichier texte et comparer la persistance simulée. | [Spécifiée](docs/references/activites/1.1-derriere-une-application.md) |
| 2 | 2.1 — Du formulaire aux enregistrements | Relier champs de saisie, colonnes, table et enregistrements. | À détailler |
| 2 | 2.2 — Structure ou données ? | Prédire et observer les effets des modifications de structure et de données. | À détailler |
| 3 | 3.1 — Découvrir la redondance | Modifier des valeurs répétées dans un fichier plat et constater les incohérences. | À détailler |
| 3 | 3.2 — Séparer et relier les données | Séparer les informations, relier les occurrences, puis révéler les identifiants et introduire PK/FK. | À détailler |
| 3 | 3.3 — Transformer un MCD en MLD | Construire des clés dans un MLD et tester les choix avec des missions métier et des saisies. | À détailler |
| 3 | 3.4 — Découvrir les tables associatives | Comparer une FK de chaque côté et une table associative sur les mêmes missions N:N. | À détailler |
| 4 | 4.1 — Attribuer les types de données | Compléter le MLD simplifié avec les types et paramètres, expérimenter et contrôler les tables. | [Implémentée](docs/references/activites/4.1-types-de-donnees.md) |
| 4 | 4.2 — Attribuer les contraintes | Compléter le MLD typé avec les contraintes, expérimenter et contrôler les tables. | [Implémentée](docs/references/activites/4.2-contraintes.md) |

Utiliser les neuf entrées du catalogue pour préparer la navigation et les lignes de gestion du formateur. Un écran limité au titre peut servir à vérifier le squelette et les réglages, avec un état « À venir » tant que l’exercice est en préparation. Les six activités à détailler restent au stade de l’intention pédagogique. Les activités 4.1 et 4.2 sont prévues au cours 4, après les PK/FK du cours 3. Chacune démarre indépendamment à partir du modèle de référence.

## 6. Modes d'apprentissage

### Exploration libre

Accès direct au simulateur, sans étapes imposées. L'utilisateur manipule le modèle ou les données dans le périmètre de l'activité et peut révéler les représentations prévues, consulter les aides, contrôler les réponses lorsque cette fonction existe et recommencer. Aucun tutoriel intrusif.

### Découverte guidée

Même simulateur et mêmes données, enrichis d'un scénario pas à pas : question, manipulation, observation, révélation progressive et explication. Prévoir précédent, suivant, indication de progression et possibilité de recommencer. Les actions exigées par une étape sont définies dans sa spécification ; ne pas imposer une évaluation automatique des réponses libres. Une étape ne doit pas révéler une notion ou une solution avant le moment prévu. En 4.1, des repères textuels indiquent les étapes et distinguent l’étape active. Le bouton Suivant fait défiler les explications et attend les manipulations demandées dans la table Dresseur. Le bouton « Terminer le tutoriel » apparaît à l’étape 7 des deux guides.

### Disponibilité et mode initial

| Réglage formateur | À l'ouverture ou actualisation | Modes disponibles |
|---|---|---|
| Mode guidé désactivé | Exploration libre | Libre uniquement ; sélecteur masqué |
| Mode guidé activé | Découverte guidée | Guidé et libre |

Le changement manuel de mode conserve les manipulations et la progression. Si le travail local empêche une manipulation exigée par le parcours guidé, expliquer le conflit et proposer le mode libre avec le travail conservé ou une réinitialisation confirmée de cette activité pour démarrer le guidé. Appliquer la même règle à l’ouverture ou à l’actualisation lorsqu’un travail est restauré. Les réglages publiés s’appliquent à la prochaine ouverture ou actualisation de l’activité. Un parcours guidé déjà ouvert peut se poursuivre après sa désactivation par le formateur.

## 7. Mode formateur et administration

Le formateur dispose d'une authentification dédiée. Les apprentis n'ont pas besoin de compte. Le réglage d'affichage ou d'accès à l'entrée du mode formateur ne remplace jamais l'authentification ni les autorisations serveur.

Le mode formateur permet de gérer les activités du cours sélectionné et d'accéder aux guides pédagogiques. Prévoir une indication claire de son activation et une action « Quitter le mode formateur ». La sortie met fin aux privilèges dans l'interface ; les opérations réservées au formateur restent protégées par les autorisations serveur.

### Gestion des activités du jour

Pour chaque activité, présenter quatre interrupteurs indépendants :

| Réglage | Effet |
|---|---|
| Visible dans le menu | Désactivé : activité absente de la navigation apprenti et inaccessible par accès direct. |
| Verrouillée | Activé : si visible, activité grisée et non ouvrable par les apprentis. |
| Afficher la correction | Autorise la consultation du corrigé, sans modifier le travail réalisé ni débloquer une activité. |
| Mode guidé | Autorise le tutoriel et le sélectionne par défaut conformément à la section 6. |

La visibilité et le verrouillage prévalent sur les deux autres réglages pour l'accès apprenti. Le formateur authentifié peut préparer et tester une activité masquée ou verrouillée.

L'écran comporte les boutons « Tout cocher », « Tout décocher », « Enregistrer » et « Quitter le mode formateur », ainsi qu'une légende des options et des états. Les deux actions globales modifient littéralement tous les interrupteurs du cours affiché, y compris le verrouillage. Elles ne publient pas avant « Enregistrer ». Indiquer les changements non enregistrés ; ne pas présenter une sauvegarde comme réussie avant confirmation. Signaler les erreurs et permettre de réessayer. Les réglages enregistrés sont partagés et persistants ; ils s'appliquent sans redéploiement. Le menu se met à jour à réception des changements. Une nouvelle ouverture, y compris via un lien direct, ou une actualisation applique les derniers réglages. Une publication ne recharge, ne ferme et ne change pas le mode d’une activité déjà ouverte. Le travail local est conservé si l’activité devient indisponible.

### Guide pédagogique

Guide indépendant des deux modes d'apprentissage, réservé au formateur dans l'interface. Panneau ouvrable et masquable pendant une démonstration ; fermé, il n'affiche pas les réponses attendues au projecteur. Le guide contient selon l'activité : questions à poser, manipulations, moments de révélation, compréhension attendue et points de vigilance. Sa longueur varie selon le besoin ; guide léger pour 4.1 et 4.2. Il ne s'agit pas d'un troisième mode d'apprentissage ni d'un éditeur de cours.

## 8. Représentations et espace de modélisation

Le MCD de référence est distinct du MLD construit et des enregistrements. Dans les exercices de transformation, le MCD reste fixe. Les représentations modifiables et les opérations permises dépendent de l'activité ; ne pas afficher les PK/FK, types ou contraintes avant leur introduction lorsque ce n'est pas prévu.

Pour les activités 4.1 et 4.2, et comme principe réutilisable lorsqu'il convient aux autres activités :

- Le MLD interactif est l'espace principal, en haut. Afficher les tables, champs, clés, relations et propriétés pertinentes selon les conventions. Identifier clairement la table active.
- Cliquer sur le nom d'une table sélectionne celle-ci et actualise le panneau de configuration. Cliquer sur un champ ouvre un éditeur contextuel compact pour modifier directement sa propriété. Les deux méthodes partagent le même état, sans dupliquer visuellement deux éditeurs principaux.
- En dessous du MLD : formulaire de la seule table sélectionnée, puis ses seuls enregistrements. Le changement de table actualise ces espaces sans effacer les données des autres tables. Aucun grand formulaire regroupant l'ensemble du modèle.
- Fiche de référence, besoins métier et contrôle de la table sont accessibles à proximité. La fiche d'aide n'affiche pas directement les réponses de l'exercice.

En 4.1 et en 4.2, le panneau de configuration de la table active est toujours affiché dans l’onglet MLD. Le MLD occupe toute la largeur disponible, suivi du formulaire d’application de la table active et de ses données enregistrées en base de données. Le glossaire donne le sens des champs. Les données d’exemple permettent d’en observer les valeurs. Seules les propriétés de type et leurs paramètres sont éditables en 4.1. En 4.2, seules les contraintes supplémentaires sont éditables. Les noms, relations et clés préexistants restent fixes. Les exceptions et choix propres à une activité sont définis dans son fichier.

Les deux activités présentent les onglets MCD puis MLD et s’ouvrent sur le MLD. Le MCD reste consultable pendant l’exercice.

## 9. Formulaires et enregistrements simulés

Le formulaire reflète le modèle réellement construit, même si celui-ci ne répond pas aux besoins métier. Les contrôles sont générés selon les types et contraintes applicables au stade pédagogique : texte, nombre, date, longueur, présence, unicité, etc. Les contraintes non encore enseignées ne doivent pas être introduites prématurément. Présenter les comportements qui dépendent de la configuration de la base dans le contexte de l’activité.

Lorsque les clés sont introduites, les PK simples peuvent être générées automatiquement par la simulation ; les FK/PFK utilisent des listes d'occurrences existantes avec libellés lisibles. Les enregistrements affichent les valeurs effectivement stockées, notamment les identifiants numériques. Une PFK n'est pas générée indépendamment ; la clé composite porte sur la combinaison des champs. Respecter l'intégrité référentielle ; ne pas inventer de cascade de suppression. Le refus de suppression d'une ligne référencée est le comportement prudent proposé dans les activités 4.1 et 4.2.

Selon l'activité, permettre ajout, modification, suppression et réinitialisation. Utiliser des jeux de données fictifs cohérents, suffisants pour expérimenter immédiatement. Une insertion ou modification refusée ne doit pas enregistrer de ligne invalide. Si une modification de structure, type ou contrainte rend des données existantes incompatibles, les signaler sans les modifier ni les supprimer automatiquement, sauf scénario explicite de perte de données annoncé à l'utilisateur. Ne pas confondre NULL et chaîne vide ; respecter les règles MySQL pertinentes lorsqu'elles sont simulées.

La mini-application 1.1 constitue une exception : représentation sous forme de fichier texte simulé, sans table relationnelle ni moteur SQL apparent.

## 10. Validation et corrections

Deux actions distinctes :

| Action | Question vérifiée |
|---|---|
| Enregistrer | Les données saisies sont-elles compatibles avec le modèle actuellement construit ? |
| Contrôler cette table | Le modèle construit satisfait-il les besoins métier de l'activité ? |

Le contrôle de la conception est effectué à la demande lorsqu'il est prévu. Pour 4.1, le contrôle peut porter sur la table active ou sur les six tables. Appliquer la [grille de contrôle des types](docs/references/activites/4.1-types-de-donnees.md#grille-de-contrôle-des-types) et afficher le résultat sur chaque champ du MLD avec une icône et une explication à la demande. Vérifier aussi la compatibilité des clés. Pour 4.2, distinguer correct et incorrect et accepter des numéros de groupes équivalents selon la fiche d’activité.

Afficher l'avancement table par table ; invalider un contrôle devenu obsolète après une modification, y compris sur les tables liées si nécessaire. Les retours indiquent ce qui doit être revu sans révéler immédiatement la solution. La réussite d'une expérimentation n'est obligatoire pour terminer que si la spécification de l'activité l'exige.

La correction de référence est consultable uniquement si autorisée par le formateur (ou dans son espace réservé). Pour une activité accessible dont le corrigé est disponible et autorisé, le menu latéral propose « Voir le corrigé » sous le titre. Ce lien ouvre l’activité avec le corrigé affiché. Le corrigé ne remplace pas les choix ni les données de l’apprenti. Le contrôle pédagogique reste disponible indépendamment. Le masquage de corrigés intégrés au frontend est un contrôle pédagogique, pas une garantie de confidentialité face à l'inspection du code ; toute exigence de confidentialité réelle nécessite une décision technique explicite.

## 11. Persistance et réinitialisation

Conserver localement, par activité, les choix de modélisation, enregistrements expérimentaux et progression guidée. Changer de table ou de mode ne perd pas le travail. Séparer les scénarios et ne pas propager des modifications entre activités sans transfert explicitement prévu. La persistance locale réelle ne doit pas être confondue avec la simulation du stockage de la 1.1.

Prévoir une réinitialisation explicite qui restaure l'état initial prévu, avec confirmation avant perte de travail. Une réinitialisation ne doit pas modifier les réglages partagés du formateur ni les autres activités. En 4.1 et 4.2, la réinitialisation des six tables est aussi possible depuis les enregistrements et conserve le travail de modélisation.

La 4.1 démarre depuis le MLD simplifié. La 4.2 démarre et se réinitialise depuis le MLD typé de référence, avec une copie indépendante du jeu de données initial de la 4.1.

Les réglages formateur sont conservés côté service partagé (Supabase envisagé), accessibles en lecture selon les besoins et modifiables uniquement par le formateur autorisé. Les simulations et progrès des apprentis ne nécessitent pas de stockage distant.

## 12. Fin du parcours et exclusions

La 4.2 se termine avec le MLD complet et validé. Le formateur fournit lui-même le MLD papier commun à toute la classe, puis les apprentis travaillent dans MySQL Workbench avec la véritable base Pokémon.

Hors périmètre initial : impression/export du MLD, génération ou exécution de SQL, véritable BDD des données Pokémon simulées, comptes apprenants, classement, suivi individuel centralisé, éditeur généraliste de MCD, développement anticipé des activités non spécifiées. Le recours à Supabase pour les réglages formateur ne contredit pas l'absence de base Pokémon réelle dans le simulateur.

## 13. Critères d'acceptation transversaux

- [ ] Interface générale et navigation conformes aux exigences, en français.
- [ ] Une activité invisible ou verrouillée ne peut pas être ouverte ou actualisée par les apprentis, même par URL directe. Une publication conserve l’activité déjà ouverte et son mode courant.
- [ ] Les quatre paramètres du formateur sont enregistrés, persistants et synchronisés ; un apprenti ne peut pas les modifier côté serveur.
- [ ] Les deux modes partagent le simulateur ; priorité du guidé respectée à l'ouverture et à l'actualisation.
- [ ] Le guide formateur est accessible dans son mode et masquable.
- [ ] Les données et choix sont conservés localement, isolés par activité et réinitialisables.
- [ ] Les représentations, formulaires et enregistrements restent synchronisés ; les erreurs sont explicites.
- [ ] Les contrôles de saisie et de modélisation sont distincts ; le corrigé ne remplace jamais le travail.
- [ ] Les activités prioritaires 4.1 et 4.2 fonctionnent sans les autres activités et respectent leurs critères détaillés.
- [ ] Aucun SQL simulé, export ou compte apprenti n'est imposé.

## 14. Décisions restant à préciser

- Spécifications détaillées des activités 2.1 à 3.4.
- Contenu des fiches d'aide selon les conventions originales et jeux de données initiaux.
- Vérification du type de `Dresseur.prenom` sur le corrigé UMLet original si disponible (VARCHAR(50) retenu provisoirement dans le modèle de référence).
- Valeurs initiales des quatre réglages par activité et modalités détaillées des saisies simulées.

Statut : spécifications générales actualisées à partir des décisions de conception ; aucun développement n'est déclaré terminé par ce document.
