# Architecture du Labo base de données — Module 164

Le frontend fournit la navigation, la gestion des activités et le simulateur des activités 4.1 et 4.2. Les comportements attendus sont définis dans les [spécifications fonctionnelles](SPECIFICATIONS.md), les [fiches d’activité](docs/references/activites/) et le [modèle Pokémon pédagogique](docs/references/modeles/modele-pokemon.md).

## Référence technique

Le dépôt local `../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/` a été consulté en lecture seule au commit `45965a7`. Les chemins de la première colonne sont relatifs à ce dépôt. Le Labo reprend son organisation générale et peut être développé et déployé indépendamment.

| Code observé dans le Pokédex | Application au Labo |
| --- | --- |
| `src/main.js`, `src/plugins/index.js` et `src/App.vue` initialisent Vue, installent Vuetify, Pinia et le routeur, puis rendent les pages dans une enveloppe commune. | Garder ce point d’entrée et cette enveloppe pour l’en-tête, la navigation par cours et l’espace de travail. |
| `vite.config.mjs` et `src/router/index.js` configurent Vite, l’alias `@` et la génération des routes depuis `src/pages/` avec `unplugin-vue-router`. | Conserver Vite, l’alias `@` et Vue Router. Déclarer explicitement les routes et leurs règles d’accès pour les relier au catalogue d’activités. |
| `src/plugins/vuetify.js` centralise le thème et les icônes. Les pages et les composants sont organisés dans des dossiers distincts. | Garder cette organisation et configurer un thème commun adapté au travail en classe et au projecteur. |
| `src/stores/pokemonStore.js` et `src/stores/authStore.js` sont des *Option Stores* Pinia. Le premier gère le catalogue et les favoris, le second la session associée à l’API du Pokédex. | Utiliser des *Setup Stores* Pinia pour suivre la Composition API du Labo. Conserver le principe de persistance locale pour le travail de l’apprenti et confier la session formateur et les réglages partagés au client Supabase. |
| `src/main.js` et les composants emploient JavaScript et la Composition API. `.github/workflows/deploy.yml` compile `dist/` pour GitHub Pages. | Écrire le Labo en TypeScript avec la Composition API et `<script setup lang="ts">`. Publier le résultat du build Vite sur Vercel. |

## Organisation du frontend

| Emplacement prévu | Responsabilité |
| --- | --- |
| `src/main.ts`, `src/App.vue`, `src/plugins/` | Démarrage, enveloppe commune, configuration de Vuetify. |
| `src/router/`, `src/pages/` | Routes, contrôle d’accès, écrans d’activité et écran d’administration. |
| `src/components/` | MLD interactif, panneau d’édition, formulaire et tableau des enregistrements. |
| `src/activities/` | Catalogue des activités, scénarios guidés, références et règles propres à chaque activité implémentée. |
| `src/domain/` | Structures du modèle et fonctions TypeScript de simulation et de validation, indépendantes de Vue. |
| `src/stores/` | État réactif du travail par activité, état de la session formateur et réglages publiés. |
| `src/services/` | Lecture et écriture dans `localStorage`, client Supabase et synchronisation des réglages. |
| `supabase/migrations/` | Schéma des réglages partagés et politiques d’accès, versionnés avec le code. |

Définir les stores avec `defineStore(id, () => { … })`, `ref` ou `reactive` pour l’état, `computed` pour les valeurs dérivées et des fonctions pour les actions. Retourner toutes les propriétés d’état du store ainsi que les getters et actions exposés.

Le catalogue relie un identifiant stable, par exemple `4.1`, à son cours, à son écran et à son état de disponibilité. Une URL comme `/cours/4/activites/4.1` ouvre directement une activité. La navigation et le routeur appliquent la même règle pour les apprentis après chargement des réglages. Une activité masquée est absente du menu. Une activité visible et verrouillée reste affichée. Dans les deux cas, appliquer la restriction lors d’une nouvelle ouverture ou d’une actualisation. Le catalogue contient les neuf activités et leurs titres. La 4.1 et la 4.2 ouvrent chacune leur espace de simulation. Les écrans limités au titre permettent de vérifier la navigation et l’aperçu formateur pendant la préparation.

## Modèle et simulation

- Définir les tables, les champs, les relations et les propriétés attendues à partir du modèle pédagogique du Labo. Dériver de cette définition le MLD simplifié de 4.1, le MLD typé de référence qui sert de point de départ à 4.2, et le MLD complet de correction. Les scénarios et jeux de données fictifs appartiennent aux activités.
- Partager le même état entre les modes libre et guidé, le panneau d’édition et l’éditeur contextuel. Le formulaire et le tableau de la table active se recalculent à partir du modèle courant et de ses enregistrements.
- Valider une insertion ou une modification avant de l’appliquer. Contrôler les types, les clés et les contraintes applicables à l’activité. Après une modification du modèle, signaler les enregistrements devenus incompatibles et conserver leurs valeurs.
- Évaluer la conception à la demande avec les critères pédagogiques de l’activité. Invalider les résultats des tables affectées par une modification, y compris les tables liées lorsque la compatibilité des clés change.

## Persistance du travail

Sauvegarder par activité un document JSON versionné dans `localStorage`, avec les choix de modélisation, les enregistrements simulés et la progression guidée. À la restauration, vérifier la version et la structure avant de charger le document. En cas d’échec d’écriture, conserver le travail en mémoire et signaler que sa reprise après actualisation est incertaine. Une réinitialisation confirmée agit sur l’activité concernée.

À l’initialisation ou à la réinitialisation de 4.2, utiliser le MLD typé de référence et une nouvelle copie du jeu de données initial commun à la 4.1 et à la 4.2. Les deux activités sauvegardent leur progression et leurs enregistrements indépendamment.

Au chargement d’une ancienne sauvegarde, mettre à jour les clés étrangères d’Individu si les dix lignes correspondent au jeu d’exemple précédent et que les nouvelles références existent. Les tables personnalisées restent chargées telles quelles.

La 4.1 conserve sous `labo:activity:4.1` les types choisis, les enregistrements, les tables contrôlées, l’étape guidée et la vue atteinte dans cette étape. Les démonstrations du tutoriel utilisent des exemples temporaires et mettent en évidence les zones du simulateur. Les contrôles sont recalculés à partir des types restaurés. Les nombres qui demandent une représentation exacte sont conservés sous forme de chaînes numériques typées pour garantir une reprise sans perte de précision.

La 4.2 conserve sous `labo:activity:4.2` les contraintes choisies, les enregistrements, les tables contrôlées et la position du tutoriel. Elle réutilise les diagrammes et le formulaire de la 4.1. Les essais temporaires appellent le même moteur de validation que le formulaire. Pour l’unicité, le simulateur compare les textes saisis à l’identique et applique la règle MySQL des NULL dans les index uniques.

## Réglages partagés et mode formateur

- Stocker une ligne par activité dans Supabase, identifiée par le même identifiant que le catalogue, avec quatre booléens correspondant à la visibilité, au verrouillage, à la correction et au mode guidé. Conserver les modifications de l’écran formateur dans un brouillon local. La fonction SQL `publish_activity_settings` applique en une seule transaction les réglages modifiés du cours, ce qui préserve les autres réglages en cas de publications concurrentes. Confirmer l’enregistrement après succès du serveur et garder le brouillon si la sauvegarde échoue.
- Utiliser Supabase Auth pour le formateur et des politiques RLS pour autoriser la lecture publique des réglages. Réserver l’écriture aux comptes dont le JWT porte `app_metadata.labo_role = instructor`. La sortie du mode formateur déconnecte la session du navigateur. L’aperçu des activités masquées ou verrouillées est accessible aux formateurs autorisés.
- Charger les réglages avant d’autoriser l’accès apprenti, puis écouter les changements via Supabase Realtime et relire les réglages après reconnexion. Si le chargement initial échoue, afficher une erreur avec possibilité de réessayer. Mettre à jour le menu et utiliser les réglages synchronisés pour les nouvelles ouvertures. Garder les réglages appliqués à l’activité en cours jusqu’à sa prochaine ouverture ou actualisation. Une publication ne déclenche ni navigation, ni rechargement, ni changement de mode, et conserve le travail local.
- Le réglage de correction pilote son affichage. Les corrections embarquées restent inspectables dans le code livré au navigateur. Le guide est réservé à l’interface formateur et son panneau peut rester fermé pendant une démonstration.

### Configuration du projet Supabase

La Data API est activée, l’attribution automatique des droits d’accès est désactivée et l’activation automatique de RLS est activée.

Dans `supabase/migrations/`, déclarer explicitement les droits `GRANT` nécessaires par rôle, l’activation de RLS avec `ALTER TABLE … ENABLE ROW LEVEL SECURITY` sur les tables exposées et les politiques `CREATE POLICY` qui encadrent les opérations autorisées. Pour les réglages partagés, autoriser la lecture anonyme et réserver l’écriture aux comptes formateurs autorisés, conformément aux règles ci-dessus.

## Hébergement et vérification

Déployer la SPA sur Vercel à partir du dossier `dist/` produit par Vite. Configurer la réécriture des URL d’activité vers `index.html` pour permettre leur ouverture et leur actualisation. Fournir l’URL et la clé publique Supabase dans l’environnement du build. Conserver les clés privilégiées côté serveur.

Prévoir des tests unitaires sur les règles de simulation et de validation, l’initialisation indépendante de 4.2 et la restauration locale. Vérifier dans deux sessions distinctes qu’un apprenti ne peut pas écrire les réglages, qu’une sauvegarde formateur actualise le menu sans interrompre l’activité ouverte, que les nouvelles ouvertures, y compris par lien direct, respectent la visibilité et le verrouillage et qu’une actualisation conserve le travail. Tester aussi un lien direct sur le déploiement Vercel.

Pour évaluer le squelette, la migration initialise les neuf activités comme visibles et déverrouillées, avec la correction et le mode guidé désactivés. Ces valeurs de départ restent à valider pour l’usage en classe. Les critères d’acceptation des types alternatifs sont définis dans la [grille de contrôle de la 4.1](docs/references/activites/4.1-types-de-donnees.md#grille-de-contrôle-des-types). Les premiers jeux de données restent à valider.
