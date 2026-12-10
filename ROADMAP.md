# ROADMAP — Labo base de données, Module 164

## 1. Objectif et priorités

Livrer en priorité une première version utilisable en classe pour les activités **4.1 — Attribuer les types de données** et **4.2 — Attribuer les contraintes**, indépendamment des activités des cours 1 à 3. Les autres activités seront développées après ce premier déploiement.

La roadmap organise les travaux et leur suivi ; elle ne remplace ni `SPECIFICATIONS.md`, ni les fichiers de `docs/activites/`, ni `ARCHITECTURE.md`. Le découpage est provisoire jusqu'à l'analyse technique du projet Pokédex de référence. Les tâches peuvent être regroupées ou réordonnées avec validation du responsable du projet.

## 2. Règles de suivi

- `[ ]` : à réaliser ou à valider ; `[x]` : terminé et vérifié.
- Indiquer les travaux en cours, les blocages et les décisions restantes dans le suivi courant ci-dessous.
- Consulter cette roadmap et les spécifications pertinentes avant chaque lot.
- Travailler uniquement sur le lot demandé ; ne pas démarrer spontanément le suivant.
- Après chaque intervention, documenter les résultats des tests et mettre à jour l'avancement réel. Distinguer implémentation, vérification technique et validation humaine.
- Ne cocher un lot comme terminé qu'après satisfaction de ses critères d'acceptation, tests pertinents et validation du responsable. Une fonctionnalité spécifiée n'est pas une fonctionnalité développée.
- Signaler les travaux supplémentaires découverts sans les entreprendre automatiquement. Actualiser les spécifications lorsque les modifications fonctionnelles sont validées.
- Pour chaque lot : branche dédiée si approprié, implémentation, tests, essai dans le navigateur, ajustements, revue du diff, validation, commit et fusion selon les règles Git du projet.

## 3. Phase 0 — Préparation et conception

- [x] Définir la vision et le périmètre pédagogique.
- [x] Définir les neuf activités et leur progression générale.
- [x] Valider les maquettes générales et du mode formateur.
- [x] Rédiger `README.md` et `SPECIFICATIONS.md`.
- [x] Rédiger les spécifications détaillées des activités 1.1, 4.1 et 4.2.
- [x] Rédiger `docs/references/modeles/modele-pokemon.md` (sans FK évolution, avec FK obligatoires corrigées).
- [x] Mettre à disposition localement le projet Pokédex de référence : `../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/`.
- [ ] Vérifier la présence de tous les documents dans le dépôt cible : programme, cours, anciens exercices, conventions originales et complémentaires, corrigés et maquettes retenues.
- [ ] Vérifier l'accès en lecture de Codex au Pokédex, sans explorer ni modifier les autres projets.
- [ ] Rédiger `AGENTS.md` et définir le périmètre de travail.
- [ ] Définir une première version de `ARCHITECTURE.md`, puis l'affiner après analyse de la référence technique.
- [ ] Effectuer la revue initiale des spécifications, des dépendances, des choix techniques et des risques par Codex, sans implémenter.
- [ ] Arbitrer les points ouverts utiles à 4.1 et 4.2 : conventions exactes, critères des types alternatifs, données initiales et règles de simulation.
- [ ] Valider le plan de développement et versionner la documentation initiale.

**Condition de sortie :** références accessibles, décisions nécessaires au premier lot clarifiées, architecture et instructions de travail validées. Les six autres activités n'ont pas besoin d'être détaillées pour démarrer.

## 4. Phase 1 — Fondations de l'application

- [ ] Initialiser le projet Vue.js avec la stack validée (Composition API, TypeScript, Pinia, Vue Router, Vuetify envisagés).
- [ ] Organiser le code selon les pratiques retenues du Pokédex et les besoins du projet.
- [ ] Configurer les commandes de développement, compilation et tests ; mettre à jour le README.
- [ ] Créer l'en-tête, la navigation latérale par cours et activité et l'espace de travail commun.
- [ ] Définir les composants visuels réutilisables et les styles cohérents avec les maquettes.
- [ ] Prévoir les routes des neuf activités sans implémenter les activités non prioritaires ni présenter leurs écrans comme terminés.
- [ ] Vérifier l'affichage, la navigation et la compilation.

**Condition de sortie :** application démarrable localement, navigation fonctionnelle, structure du projet et base visuelle validées.

## 5. Phase 2 — Mode formateur et configuration partagée

- [ ] Créer et configurer le projet Supabase ; préparer les variables d'environnement publiques et un `.env.example`.
- [ ] Définir le stockage des réglages par activité et versionner les migrations nécessaires.
- [ ] Implémenter la connexion et la déconnexion du formateur autorisé ; aucun compte apprenti.
- [ ] Configurer les politiques RLS : lecture des réglages nécessaires par les apprentis, écriture réservée au formateur autorisé. Vérifier ces droits côté serveur.
- [ ] Implémenter l'écran de gestion par cours : visibilité, verrouillage, affichage de la correction et activation du mode guidé.
- [ ] Implémenter les actions globales et l'enregistrement conformément aux spécifications.
- [ ] Propager les réglages enregistrés aux navigateurs ; gérer les erreurs de connexion et de sauvegarde sans annoncer un succès fictif.
- [ ] Respecter l'accès aux activités, y compris par URL directe, et les règles du mode initial : guidé par défaut s'il est activé, libre uniquement sinon.
- [ ] Vérifier l'accès au guide du formateur et le contrôle pédagogique des corrections ; documenter la limite de confidentialité des corrections embarquées dans le frontend.

**Condition de sortie :** réglages persistants et partagés, authentification et permissions testées, comportement correct depuis un navigateur apprenti distinct.

## 6. Phase 3 — Composants pédagogiques communs

Développer les composants nécessaires à 4.1 et 4.2 en premier, en prévoyant leur réutilisation sans anticiper toutes les fonctionnalités des autres activités. Les phases 3 et 4 peuvent être réalisées par incréments fonctionnels interdépendants.

- [ ] Représenter le modèle Pokémon de référence et ses déclinaisons simplifiée, typée et complète depuis la même définition.
- [ ] Implémenter le MLD interactif : tables, champs, clés, relations, sélection de table et édition contextuelle.
- [ ] Implémenter le panneau latéral escamotable de configuration, synchronisé avec le MLD.
- [ ] Générer le formulaire de la table sélectionnée et afficher ses enregistrements en dessous ; conserver les données des autres tables.
- [ ] Implémenter les opérations de simulation (ajout, modification, suppression), types, PK/FK/PFK, intégrité référentielle et contraintes pertinentes.
- [ ] Signaler les données devenues incompatibles sans modification ni suppression automatique.
- [ ] Séparer la validation des saisies du contrôle pédagogique du modèle ; prévoir l'invalidation des contrôles obsolètes.
- [ ] Mettre en place la fiche de référence, la correction consultable et la progression table par table.
- [ ] Implémenter le système commun de découverte guidée : étapes, missions, questions, révélations, progression et bascule vers le mode libre.
- [ ] Implémenter le guide du formateur, masquable et indépendant du mode d'apprentissage.
- [ ] Sauvegarder localement l'état par activité et prévoir la réinitialisation explicite avec confirmation.
- [ ] Tester les règles communes et les composants réellement utilisés.

**Condition de sortie :** les composants nécessaires aux deux activités prioritaires sont fonctionnels, testés et réutilisables. La simulation des Pokémon reste locale, distincte de Supabase.

## 7. Phase 4 — Activités prioritaires

### 4.1 — Attribuer les types de données

Référence : `docs/activites/4.1-types-de-donnees.md`.

- [ ] Afficher le MLD simplifié conforme au modèle de référence, sans types ni contraintes métier au départ.
- [ ] Permettre les deux méthodes d'attribution des types et de leurs paramètres.
- [ ] Intégrer les besoins métier, la fiche d'aide et les données fictives d'expérimentation.
- [ ] Permettre l'expérimentation des types dans le formulaire et les enregistrements.
- [ ] Contrôler chaque table avec trois niveaux de retour, accepter les alternatives pertinentes et vérifier la compatibilité des clés.
- [ ] Intégrer le tutoriel, notamment le choix d'un type textuel pour les codes métier, et le guide léger du formateur.
- [ ] Vérifier la correction, la persistance et la réinitialisation ; permettre la reprise du MLD typé validé en 4.2.
- [ ] Exécuter les tests et tous les critères d'acceptation du fichier d'activité.
- [ ] Faire tester et valider l'activité par le responsable du projet.

### 4.2 — Attribuer les contraintes

Référence : `docs/activites/4.2-contraintes.md`.

- [ ] Démarrer depuis les types validés de 4.1 si disponibles, sinon depuis le MLD typé de référence.
- [ ] Permettre l'attribution des contraintes par propriétés et directement par stéréotypes, avec synchronisation des deux méthodes.
- [ ] Gérer la présence, l'unicité individuelle et composite, les FK obligatoires et facultatives, sans altérer les clés préexistantes.
- [ ] Permettre de consulter le MCD de référence et d'expérimenter les contraintes dans les formulaires et les données.
- [ ] Contrôler chaque table, accepter les groupes d'unicité équivalents et signaler les erreurs sans dévoiler automatiquement les solutions.
- [ ] Intégrer le tutoriel et le guide léger du formateur ; vérifier les règles de correction et de persistance.
- [ ] Terminer sur le MLD complet validé, sans impression ni export.
- [ ] Exécuter les tests et tous les critères d'acceptation du fichier d'activité.
- [ ] Faire tester et valider l'activité par le responsable du projet.

**Condition de sortie :** les deux activités fonctionnent indépendamment des cours 1 à 3 et satisfont leurs spécifications ; le parcours 4.1 vers 4.2 fonctionne également. Le formateur fournit ensuite le MLD papier commun pour la suite dans MySQL Workbench.

## 8. Phase 5 — Premier déploiement et validation en classe

- [ ] Configurer Vercel et les variables d'environnement ; vérifier la compilation et le fonctionnement des routes après actualisation.
- [ ] Appliquer et vérifier les migrations et politiques de sécurité Supabase de l'environnement utilisé en classe.
- [ ] Tester le parcours apprenti anonyme et le parcours formateur depuis des navigateurs distincts.
- [ ] Tester les modes libre et guidé, les réglages partagés, les corrections, les formulaires, les validations et la persistance.
- [ ] Vérifier que les activités non implémentées ne sont pas présentées comme utilisables.
- [ ] Corriger les problèmes bloquants, valider la version et vérifier l'URL de déploiement.
- [ ] Utiliser les activités 4.1 et 4.2 en situation réelle.
- [ ] Recueillir les retours pédagogiques et ergonomiques et prioriser les corrections.

**Condition de mise en service :** application déployée, accès et sécurité vérifiés, activités prioritaires validées techniquement et fonctionnellement. La validation en classe intervient ensuite et ne doit pas être confondue avec les tests de préproduction.

## 9. Phase 6 — Suite du développement

Pour chaque activité : compléter ou relire la spécification, la faire valider, implémenter, tester, ajuster, puis valider avant de passer à la suivante.

- [ ] 1.1 — Derrière une application (spécification déjà rédigée).
- [ ] 2.1 — Du formulaire aux enregistrements.
- [ ] 2.2 — Structure ou données ?
- [ ] 3.1 — Découvrir la redondance.
- [ ] 3.2 — Séparer et relier les données.
- [ ] 3.3 — Transformer un MCD en MLD.
- [ ] 3.4 — Découvrir les tables associatives.
- [ ] Vérifier la cohérence de la progression complète et la réutilisation des composants.
- [ ] Déployer et valider les activités restantes en situation réelle.

## 10. Suivi courant

| Élément | État |
|---|---|
| Documentation fonctionnelle générale et activités 1.1, 4.1, 4.2 | Rédigées ; intégration locale à vérifier |
| Références pédagogiques et visuelles | Disponibles en grande partie ; intégration et conventions à vérifier |
| Architecture et instructions de l'agent | À rédiger et valider |
| Analyse du Pokédex par Codex | À réaliser |
| Développement, tests et déploiement | Non démarrés selon les informations disponibles |

**Prochaine étape :** préparer `ARCHITECTURE.md` et `AGENTS.md`, vérifier les références puis lancer l'analyse initiale par Codex.

**Points ouverts :** conventions de types et contraintes à vérifier, critères des types alternatifs, jeux de données initiaux, choix techniques après lecture du Pokédex et confirmation des comportements encore proposés dans les spécifications. Le type `Dresseur.prenom` reste à vérifier si le corrigé original non tronqué est disponible.

**Journal de suivi :** ajouter uniquement les validations, changements de priorité et blocages significatifs ; ne pas dupliquer l'historique Git.
