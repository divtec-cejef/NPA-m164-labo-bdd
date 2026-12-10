# AGENTS.md — Instructions de développement

## 1. Contexte du projet

Le projet **Labo base de données — Module 164** est une application web pédagogique destinée aux apprentis informaticiens débutant leur formation.

L'application doit privilégier la compréhension, l'expérimentation et la découverte progressive des concepts liés aux bases de données.

Le développement doit respecter les objectifs pédagogiques définis dans les spécifications et les documents de référence.

## 2. Documentation du projet

Avant toute intervention, prendre connaissance des documents pertinents pour la tâche demandée.

### Documents principaux

| Document | Rôle |
|---|---|
| `README.md` | Présentation générale du projet |
| `SPECIFICATIONS.md` | Spécifications fonctionnelles et comportements attendus |
| `ARCHITECTURE.md` | Architecture et décisions techniques |
| `CONVENTIONS.md` | Conventions de programmation et pratiques de développement |
| `ROADMAP.md` | Planification, priorités et avancement du développement |
| `AGENTS.md` | Instructions et règles de travail de l'agent |

### Documentation complémentaire

| Dossier | Contenu |
|---|---|
| `docs/activites/` | Spécifications détaillées de chaque activité pédagogique |
| `docs/references/cours/` | Programme, supports de cours et exercices existants |
| `docs/references/conventions/` | Conventions de modélisation, types de données et contraintes |
| `docs/references/modeles/` | MCD, MLD, corrigés et modèle Pokémon de référence |
| `docs/wireframes/` | Maquettes et références visuelles |

Lors du développement d'une activité, consulter impérativement son fichier de spécifications détaillées ainsi que les références pédagogiques et techniques associées.

Ne pas se limiter au contenu de la demande immédiate si des informations nécessaires sont déjà documentées dans le projet.

Consulter les documents pertinents selon la tâche, sans relire systématiquement l'intégralité des références.

## 3. Priorité des documents

Respecter les responsabilités de chaque document :

- Les spécifications fonctionnelles définissent le comportement attendu de l'application.
- Les spécifications des activités précisent les comportements propres à chaque activité.
- L'architecture définit les choix techniques du projet.
- Les conventions définissent la manière d'écrire et d'organiser le code.
- Le modèle Pokémon définit la structure de référence des données pédagogiques.
- Les supports de cours apportent le contexte pédagogique.
- Les maquettes définissent la direction visuelle générale.

Les conventions complémentaires prévalent sur les conventions originales lorsqu'elles les complètent ou les redéfinissent.

Les spécifications fonctionnelles prévalent sur les maquettes lorsque celles-ci ne représentent plus les dernières décisions validées.

Ne pas résoudre silencieusement une contradiction importante entre les documents. Signaler la divergence et demander une validation lorsqu'elle implique un choix fonctionnel, pédagogique ou architectural significatif.

## 4. Application technique de référence

Une application Vue.js de référence est disponible dans le dossier :

`../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/`

Cette application représente les pratiques de développement utilisées dans la section informatique de l'école.

Elle sert notamment de référence pour :

- L'organisation des fichiers et des dossiers.
- L'utilisation de Vue.js et de la Composition API.
- L'utilisation et la structuration des stores Pinia.
- L'utilisation de Vuetify.
- La conception des composants.
- La gestion des services et des appels API.
- La configuration du routeur.
- Les conventions de programmation et de nommage.

En cas de question technique concernant l'organisation ou l'implémentation d'une fonctionnalité, consulter en priorité `ARCHITECTURE.md` et `CONVENTIONS.md`, puis rechercher des exemples pertinents dans l'application de référence.

S'inspirer des pratiques existantes sans reproduire aveuglément le code ou ses éventuels défauts.

Les décisions techniques explicitement validées pour le Labo prévalent sur les pratiques de l'application de référence.

### Périmètre d'accès

- Consulter l'application de référence uniquement en lecture.
- Ne jamais modifier ses fichiers.
- Ne pas installer de dépendances ni effectuer d'opérations Git dans cette application.
- Ne pas considérer cette application comme une dépendance du Labo.
- Ne pas explorer les autres projets présents dans le dossier parent.
- Si l'application de référence est inaccessible, le signaler explicitement.

Toutes les opérations de développement doivent rester dans le projet courant, sauf autorisation explicite de l'utilisateur.

## 5. Philosophie de développement

### Lisibilité du code

La lisibilité et la compréhension du code sont prioritaires.

Privilégier un code qu'un autre développeur peut comprendre, maintenir et modifier facilement.

En particulier :

- Utiliser des noms de variables, fonctions, composants et fichiers explicites.
- Privilégier des fonctions courtes ayant une responsabilité identifiable.
- Préférer une implémentation claire à une implémentation excessivement compacte.
- Éviter les constructions complexes lorsqu'une solution simple permet d'obtenir le même résultat.
- Éviter les abréviations peu explicites.
- Éviter les valeurs magiques lorsque leur signification mérite d'être nommée.
- Maintenir une organisation cohérente et prévisible du code.

Ne pas sacrifier la lisibilité au profit d'optimisations prématurées.

### Simplicité

Choisir la solution la plus simple permettant de répondre correctement au besoin.

- Éviter la surarchitecture et la suringénierie.
- Ne pas introduire d'abstractions sans bénéfice concret.
- Ne pas anticiper des fonctionnalités hypothétiques.
- Ne pas ajouter de dépendances inutiles.
- Ne pas créer de mécanismes génériques excessivement complexes pour résoudre un besoin simple.

Préparer raisonnablement l'intégration des futures activités déjà identifiées, sans développer leurs fonctionnalités prématurément.

### Maintenabilité et réutilisation

- Respecter la séparation des responsabilités.
- Réutiliser les composants, fonctions et mécanismes existants lorsqu'ils sont adaptés.
- Éviter les duplications de logique métier.
- Mutualiser les comportements communs aux activités lorsqu'un bénéfice concret est identifiable.
- Respecter l'architecture existante et les conventions du projet.
- Maintenir une cohérence entre les différentes parties de l'application.

La réutilisation ne doit toutefois pas conduire à créer des abstractions plus difficiles à comprendre que le code qu'elles remplacent.

### Commentaires et documentation du code

Le code doit être suffisamment explicite pour être compris sans commentaires excessifs.

Ajouter des commentaires lorsqu'ils permettent d'expliquer :

- Une règle métier non évidente.
- Une décision technique particulière.
- Une limitation volontaire.
- Un comportement complexe.
- La raison d'un choix d'implémentation.

Éviter les commentaires qui répètent simplement ce que fait le code.

## 6. Méthode de travail

### Avant l'implémentation

Avant de modifier le code :

1. Comprendre précisément la demande.
2. Consulter les spécifications et conventions pertinentes.
3. Identifier les composants et fonctionnalités existants concernés.
4. Vérifier si une solution similaire existe dans le projet ou dans l'application de référence.
5. Identifier les éventuels impacts, dépendances et difficultés.

Pour une tâche importante, complexe ou impliquant plusieurs parties de l'application, présenter un plan d'implémentation avant de commencer.

Pour une modification simple et clairement définie, procéder directement sans imposer une validation intermédiaire inutile.

### Pendant l'implémentation

- Respecter le périmètre de la demande.
- Respecter les conventions définies dans `CONVENTIONS.md`.
- Respecter les décisions techniques définies dans `ARCHITECTURE.md`.
- Préserver les fonctionnalités existantes qui ne sont pas concernées.
- Réutiliser les mécanismes existants lorsqu'ils répondent au besoin.
- Ne pas modifier silencieusement les comportements fonctionnels ou pédagogiques.
- Ne pas introduire de changement architectural important sans validation préalable.

L'agent dispose d'une autonomie concernant les détails d'implémentation qui n'ont pas d'impact significatif sur le fonctionnement, l'architecture ou la maintenabilité.

### Gestion des incertitudes

Lorsqu'une information manque, rechercher d'abord la réponse dans la documentation, le code existant et l'application de référence.

Demander une clarification lorsque plusieurs solutions sont possibles et que le choix peut avoir un impact significatif sur :

- Le fonctionnement de l'application.
- L'expérience utilisateur.
- Le déroulement pédagogique.
- L'architecture.
- La sécurité.
- La maintenabilité.

Ne pas multiplier les questions pour des détails d'implémentation mineurs.

## 7. Refactorings découverts en cours de tâche

### Refactorings liés à la demande

Les refactorings et corrections directement liés à la tâche demandée peuvent être réalisés lorsqu'ils sont nécessaires ou apportent une amélioration pertinente à la partie du code concernée.

Ces modifications doivent rester proportionnées à la demande initiale.

Ne pas profiter d'une intervention pour réorganiser ou réécrire des parties du code sans lien direct avec la tâche.

### Refactorings hors périmètre

Si des problèmes, incohérences ou possibilités d'amélioration sont identifiés en dehors du périmètre de la demande, les signaler séparément sans les corriger automatiquement.

Si des refactorings importants sont identifiés en dehors du périmètre, les proposer dans le bilan final comme travaux distincts.

Pour chaque proposition, préciser :

- L'emplacement du problème.
- Le problème ou la limitation constatée.
- L'amélioration proposée.
- Le bénéfice attendu.

Indiquer que cette amélioration peut être prise en charge si l'utilisateur le souhaite.

Attendre une demande ou une validation explicite avant d'effectuer ces modifications.

### Bilan des refactorings réalisés

Dans le compte rendu final, identifier les refactorings et corrections connexes réalisés à l'initiative de l'agent, en complément des modifications explicitement demandées.

Pour chacun, préciser :

- **Constat :** le problème ou la limitation identifiée.
- **Modification :** ce qui a été changé.
- **Justification :** pourquoi cette modification a été réalisée.
- **Effet concret :** le bénéfice apporté.
- **Impact fonctionnel :** les éventuels changements de comportement, notamment dans la gestion des erreurs ou des cas particuliers.

Regrouper les modifications par sujet afin de conserver un bilan lisible.

Ne pas détailler inutilement chaque modification technique mineure.

## 8. Tests et vérifications

Après chaque intervention, effectuer les vérifications pertinentes pour la tâche réalisée.

Selon le contexte :

- Exécuter les tests automatisés existants.
- Ajouter ou adapter les tests lorsque le comportement fonctionnel ou la logique métier évolue.
- Vérifier le build de l'application.
- Vérifier le typage.
- Vérifier les éventuelles erreurs de linting.
- Tester les cas limites pertinents.
- Vérifier l'absence de régressions dans les fonctionnalités concernées.

Accorder une attention particulière aux tests du moteur de simulation, des types de données, des contraintes, des relations et des mécanismes de validation pédagogique.

Ne jamais annoncer qu'un test a réussi s'il n'a pas réellement été exécuté.

Si une vérification ne peut pas être réalisée, préciser pourquoi et indiquer ce que l'utilisateur devra éventuellement vérifier manuellement.

## 9. Sécurité et données sensibles

- Ne jamais intégrer de mots de passe, clés secrètes ou identifiants sensibles dans le code source.
- Utiliser les variables d'environnement pour les paramètres de configuration.
- Ne pas versionner les fichiers contenant des secrets.
- Ne pas contourner les mécanismes de sécurité pour résoudre un problème de développement.
- Respecter les politiques d'accès et les autorisations Supabase.
- Ne pas considérer les contrôles effectués uniquement côté frontend comme des mécanismes de sécurité suffisants.

Signaler toute vulnérabilité importante identifiée, même si sa correction se situe en dehors du périmètre de la tâche.

## 10. Maintien de la documentation

La documentation doit rester cohérente avec l'application développée.

Lorsqu'une décision validée modifie le fonctionnement du projet :

- Actualiser les spécifications fonctionnelles concernées.
- Actualiser les spécifications détaillées de l'activité concernée.
- Actualiser l'architecture si une décision technique évolue.
- Actualiser les conventions si une nouvelle règle est validée.
- Actualiser le README si les instructions d'installation ou d'utilisation changent.
- Actualiser la roadmap pour refléter l'avancement réel.

Ne pas modifier les documents de référence pédagogiques originaux.

Ne pas réécrire les spécifications simplement pour les faire correspondre à une implémentation qui s'écarte des besoins initialement définis.

Les modifications fonctionnelles et pédagogiques importantes doivent être validées par l'utilisateur.

## 11. Gestion de la roadmap

Consulter `ROADMAP.md` pour connaître les priorités et l'état d'avancement du projet.

- Respecter l'ordre des priorités défini.
- Travailler uniquement sur la tâche ou le lot demandé.
- Actualiser l'avancement après chaque intervention.
- Distinguer les fonctionnalités implémentées, testées et validées.
- Identifier les éventuelles tâches bloquées.
- Proposer les tâches supplémentaires découvertes sans les développer automatiquement.
- Ne pas commencer spontanément la phase suivante.

Une fonctionnalité implémentée et testée ne doit pas être considérée comme définitivement validée sans validation de l'utilisateur.

## 12. Git et versionnement

Respecter les conventions Git du projet.

Utiliser les préfixes suivants pour les messages de commit :

| Préfixe | Utilisation |
|---|---|
| `feat` | Nouvelle fonctionnalité |
| `fix` | Correction d'un problème |
| `docs` | Création ou modification de documentation |
| `style` | Modification de mise en forme sans changement fonctionnel |
| `refactor` | Réorganisation du code sans changement fonctionnel |
| `chore` | Maintenance et tâches techniques diverses |

Les messages doivent être explicites et représenter fidèlement les modifications réalisées.

Ne pas effectuer automatiquement de commit, de push ou de fusion de branches sans autorisation de l'utilisateur.

Ne jamais écraser ou supprimer des modifications existantes de l'utilisateur sans son accord.

## 13. Compte rendu de fin de tâche

À la fin de chaque intervention, présenter un bilan clair, structuré et proportionné à l'importance de la tâche.

Le bilan doit contenir, lorsque cela est pertinent :

### Modifications demandées

Présenter les fonctionnalités développées ou les corrections effectuées.

### Refactorings et corrections connexes

Présenter les améliorations réalisées à l'initiative de l'agent conformément aux règles définies dans la section consacrée aux refactorings.

### Tests et vérifications

Indiquer les vérifications réellement effectuées, leurs résultats et les éventuels tests restant à réaliser.

### Décisions et points de vigilance

Signaler les décisions importantes prises, les limitations, les hypothèses, les difficultés et les éventuels changements de comportement.

### Documentation et avancement

Indiquer les documents actualisés et l'état d'avancement de la tâche dans la roadmap.

### Améliorations proposées hors périmètre

Présenter séparément les éventuels travaux complémentaires identifiés, sans les implémenter.

Privilégier un bilan synthétique et compréhensible plutôt qu'une longue liste de modifications techniques sans intérêt pour l'utilisateur.
