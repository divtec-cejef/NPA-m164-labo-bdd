# Conventions de développement — Labo base de données

Ce document s’appuie sur le code versionné du [Pokédex de référence](../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/) au commit `45965a7`. Les chemins et numéros de ligne cités dans les deux premières sections renvoient à ce dépôt. Les extraits reprennent le code source, avec retrait de l’indentation du bloc englobant lorsque nécessaire. Les exemples du tutoriel sont signalés comme tels. [ARCHITECTURE.md](ARCHITECTURE.md) reste la référence pour les décisions techniques du Labo. Les recommandations de la section 4 sont soumises à validation.

## 1. Conventions observées dans le Pokédex

### Nommage

| Élément | Usage observé et exemples |
| --- | --- |
| Dossiers | Noms courts en minuscules, souvent au pluriel pour les collections de fichiers. `components/`, `pages/`, `stores/`, `plugins/`, `styles/`, `utils/` et `router/`. |
| Composants Vue | Fichiers en PascalCase. `AppHeader.vue`, `SelectImageTest.vue` et `App.vue`. Les noms de pages suivent la syntaxe du routeur, avec `index.vue` et `[...path].vue`. |
| Modules JavaScript | `camelCase` pour `imageUrl.js` et les fichiers `authStore.js` et `pokemonStore.js`. Noms simples en minuscules pour `main.js`, `index.js`, `axios.js` et `vuetify.js`. |
| Stores | Export nommé `use` + nom du domaine + `Store`. `useAuthStore` et `usePokemonStore`. Identifiant Pinia court en minuscules, `auth` ou `pokemon`. L’instance locale porte un nom comme `authStore`. |
| Variables et fonctions | `camelCase`. Noms décrivant l’état ou la valeur pour `selectedImage` et `menuItems`. Verbes pour `selectImage`, `fetchPokemons` et `saveFavorites`. Préfixe `is` pour `isLoading`, `isFavorite` et `isAuthenticated`. |
| Constantes | Une constante de configuration en `UPPER_SNAKE_CASE`, `API_BASE_URL`, lue depuis `import.meta.env.VITE_API_URL`. Les listes et valeurs locales déclarées avec `const` restent en `camelCase`, comme `menuItems`. |

### Vue et organisation des composants

Les cinq fichiers `.vue` contiennent un bloc `<template>` en premier puis un bloc `<script setup>`. `SelectImageTest.vue` ajoute un `<style scoped>` en dernier. Le composant gère la sélection avec `ref`, assigne la nouvelle valeur via `.value` dans le script et signale la sélection au parent par un événement `select`. Le template utilise directement `selectedImage` et lie l’interaction à `@click="selectImage(image)"`.

`src/components/SelectImageTest.vue`, lignes 72 à 78.

```js
// Méthode pour sélectionner une image et émettre l'événement vers le parent
function selectImage (image) {
  // Met à jour l'image sélectionnée
  selectedImage.value = image
  // Émet l'événement vers le parent
  emit('select', image)
}
```

Le composant `AppHeader.vue` rassemble la barre de navigation et ses données d’affichage. `App.vue` fournit l’enveloppe commune avec `v-app`, `v-main` et `router-view`. Son hook `onMounted` appelle les stores. Les deux pages présentes dans le code portent essentiellement le contenu d’un écran. Pour `defineProps` et `computed`, le [tutoriel](../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/README.md) fournit des exemples de carte et de liste filtrée aux étapes 8 à 10. `src/pages/index.vue` contient actuellement le titre de la page et un script vide.

### Pinia et répartition des responsabilités

Les deux stores utilisent `defineStore(id, { state, getters, actions })` sous la forme d’un *Option Store*. La fabrique `state: () => ({ … })` fournit les valeurs initiales. Les getters calculent des valeurs dérivées, dont des recherches paramétrées comme `getTypeById`. Les actions modifient l’état via `this` ou effectuent des opérations asynchrones. `src/stores/index.js` crée l’instance Pinia et `src/plugins/index.js` l’installe.

`src/stores/pokemonStore.js`, lignes 104 à 108. Le getter retourne une fonction qui accepte un identifiant.

```js
getTypeById: state => {
  return typeId => {
    return state.types.find(type => type.id === typeId)
  }
},
```

`src/App.vue`, lignes 53 à 55, dans `onMounted`.

```js
// Récupération du magasin des Pokémon
const pokemonStore = usePokemonStore()
await pokemonStore.init()
```

Les stores du Pokédex regroupent l’état et les opérations sur leurs données. `pokemonStore.js` contient le chargement du catalogue, les mutations, la validation de saisie et la persistance locale. `authStore.js` gère une session simulée et configure le jeton envoyé par Axios. Le transport HTTP est partagé via `src/plugins/axios.js`. `src/utils/imageUrl.js` fournit une fonction autonome `getImageUrl` fondée sur `import.meta.env.BASE_URL`. Le dépôt ne comporte pas de dossier `services/`.

### Vuetify et styles

Le projet configure Vuetify dans `src/plugins/vuetify.js`, y charge les styles de la librairie et les icônes Material Design Icons, et sélectionne le thème `dark`. Les templates utilisent les balises `v-*`, les classes utilitaires Vuetify (`mb-6`, `text-center`, `d-flex`) et les couleurs du thème telles que `primary`. `vite.config.mjs` active l’import automatique de Vuetify et référence `src/styles/settings.scss`, qui contient des animations partagées. Le sélecteur d’images utilise également une classe CSS locale dans `<style scoped>`.

`src/components/AppHeader.vue`, lignes 36 à 41.

```vue
<v-btn
  v-for="link in menuItems"
  :key="link.title"
  :icon="link.icon"
  :to="link.path"
/>
```

### Routeur et imports

`unplugin-vue-router` génère les routes depuis `src/pages/`. `vite-plugin-vue-layouts` complète cette configuration. `index.vue` donne la racine et `[...path].vue` affiche une page 404. Les composants utilisent `to` sur les liens Vuetify et `$router.push` lors d’un clic sur l’avatar. `src/router/index.js` traite aussi une erreur de chargement de module dynamique par une tentative de rechargement contrôlée.

`src/router/index.js`, lignes 8 à 15.

```js
import { createRouter, createWebHistory } from 'vue-router/auto'
import { setupLayouts } from 'virtual:generated-layouts'
import { routes } from 'vue-router/auto-routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: setupLayouts(routes),
})
```

L’alias `@/` vise `src/` dans `vite.config.mjs` et `jsconfig.json`. Les modules voisins utilisent aussi des chemins relatifs, par exemple `./App.vue` depuis `main.js`. `vite.config.mjs` configure l’auto-import des composants applicatifs ainsi que des API de Vue et Vue Router, y compris dans les templates. Des imports explicites figurent dans le code des composants.

`src/plugins/index.js`, lignes 8 à 10.

```js
import vuetify from './vuetify'
import pinia from '@/stores'
import router from '@/router'
```

### Appels API, erreurs et persistance

Le module `axios.js` configure la base d’URL, les en-têtes et le jeton partagé. Les actions du store font les requêtes avec `async` et `await`. Elles activent généralement `isLoading` avant la requête, traitent le résultat dans `try` et réinitialisent l’indicateur dans `finally`. Les écritures mettent à jour la liste après réponse de l’API. La restauration et la sauvegarde des favoris emploient `JSON.parse` et `JSON.stringify` autour de `localStorage`.

`src/plugins/axios.js`, lignes 1 à 7.

```js
import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3535'

axios.defaults.baseURL = API_BASE_URL
axios.defaults.headers.common['Accept-Language'] = 'fr'
axios.defaults.headers.common['Content-Type'] = 'application/json'
```

`src/stores/pokemonStore.js`, lignes 463 à 472, à la fin de `deletePokemon`.

```js
} catch (error) {
  console.error('❌ Erreur lors de la suppression du Pokémon:', error.message)

  return {
    success: false,
    message: 'Erreur lors de la suppression du Pokémon',
  }
} finally {
  this.isLoading = false
}
```

### Formatage, documentation et outils

- Le JavaScript courant emploie des guillemets simples, omet les points-virgules, met une virgule finale dans les objets et listes multilignes et laisse une espace avant les parenthèses des déclarations de fonction et méthodes nommées. `function selectImage (image)` et `async addPokemon (pokemonData)` en sont des exemples. Dans les templates, les valeurs des attributs utilisent des guillemets doubles et les balises longues placent généralement un attribut par ligne.
- `.editorconfig` prescrit deux espaces, la suppression des espaces de fin de ligne et un saut de ligne final pour les fichiers JS, JSX, TS, TSX et Vue. Le code d’application contient des JSDoc en français, avec `@param` et `@returns`, ainsi que des commentaires explicatifs dans les templates. Les fichiers de démarrage et les README de dossiers contiennent également des commentaires en anglais.
- `.eslintrc.js` étend `vuetify` et la configuration générée des auto-imports. Elle désactive `vue/multi-word-component-names`. `package.json` déclare ESLint 8 et `eslint-config-vuetify`, et `npm run lint` exécute `eslint . --fix --ignore-path .gitignore`. Ce script peut modifier les fichiers. Le workflow GitHub Pages installe les dépendances et compile le frontend.
- Prettier apparaît dans des commentaires de fichiers générés. Le dépôt ne déclare ni dépendance directe, ni configuration, ni script Prettier. Les dépendances TypeScript et les déclarations `.d.ts` générées coexistent avec un code applicatif en JavaScript. Le dépôt ne fournit pas de script dédié à la vérification des types.

## 2. Pratiques inégales dans la référence

| Point | Constats vérifiables |
| --- | --- |
| Langue des identifiants | `selectedImage` et `menuItems` sont en anglais, `imagesDisponibles` et `utilisateurFactice` en français. `passwordFactice` mélange les deux langues. |
| Nommage dans les templates | `App.vue` rend `<menu-principal />` après avoir importé `AppHeader.vue` sous le nom `MenuPrincipal`. Le plugin d’auto-import publie le composant sous `AppHeader` dans `components.d.ts`. |
| Imports et macros | `main.js` place le paquet Vue après des imports internes. `pokemonStore.js` commence par le paquet Pinia. `App.vue` importe `onMounted` malgré l’auto-import de Vue. `SelectImageTest.vue` importe aussi explicitement `defineEmits`, qui est une macro de compilation de `<script setup>`. |
| Mise en forme des SFC et des stores | Le contenu de `<script setup>` est indenté dans `App.vue` et les composants, au bord gauche dans les pages et le CSS local. `pokemonStore.js` suit `state`, `getters`, `actions` et `authStore.js` suit `state`, `actions`, `getters`. Les getters dérivés suivent plusieurs styles, `totalFavorites`, `getFavorites` et `isAuthenticated`. |
| Navigation | L’avatar appelle `$router.push('/')`, les boutons utilisent `to`. La checklist `todos.md` indique une protection `beforeEach`, tandis que `src/router/index.js` configure les routes, `onError` et `isReady`. |
| Résultats asynchrones | `fetchTypes` et `fetchPokemons` journalisent l’erreur, remplacent leur liste par `[]` et terminent sans propager l’échec. `init` peut donc afficher « Store Pokémon initialisé » après une lecture en échec. Les écritures renvoient `{ success, message }`, avec des niveaux de détail différents selon l’action. Le même booléen `isLoading` est réutilisé pour plusieurs opérations. |
| Documentation et code | Le commentaire de `init` situe son appel dans `main.js`. L’appel se trouve dans `App.vue`. Un commentaire de `SelectImageTest.vue` renvoie à `src/style/styles.css` pour l’animation `selectAnimation`, déclarée dans `src/styles/settings.scss`. |

## 3. Adaptations au Labo

Ces adaptations découlent des choix d’[architecture](ARCHITECTURE.md) et des [spécifications](SPECIFICATIONS.md).

| Sujet | Application dans le Labo |
| --- | --- |
| Composition API et contrats | Écrire les composants en TypeScript avec `<script setup lang="ts">` lorsqu’ils contiennent une logique. Typer les données échangées entre parent et enfant. Utiliser `defineProps` et `defineEmits` comme macros de compilation. Utiliser `computed` pour les représentations dérivées du modèle et partager la même source réactive entre le MLD, le formulaire et les enregistrements. |
| Composants, pages, stores et domaine | Un composant présente les données, gère ses interactions locales et expose ses événements. Une page assemble l’écran et relie les événements aux actions. Un store Pinia gère l’état partagé et coordonne les opérations. Les fonctions du domaine implémentent les règles de simulation et les validations pédagogiques, indépendamment de Vue. |
| Services et erreurs | Regrouper l’accès à Supabase et à `localStorage` dans les services. Le store traduit le résultat de l’opération en état exploitable par l’écran, avec une indication de chargement, une confirmation ou une erreur selon le résultat. L’utilisateur doit pouvoir distinguer une liste vide d’un chargement en échec. Une sauvegarde refusée garde le brouillon en mémoire et permet de réessayer. |
| Routeur | Déclarer les routes explicitement dans `src/router/`. Utiliser la même décision d’accès pour le menu et les liens directs, à partir du catalogue, de la session et des réglages chargés. Initialiser Pinia avant toute garde qui lit un store. Les autorisations d’écriture du formateur sont appliquées dans Supabase. |
| Styles | Centraliser le thème et les icônes dans la configuration Vuetify. Appliquer les styles du Labo aux usages en classe et au projecteur, avec des libellés ou des symboles en complément de la couleur pour les états et erreurs. |
| Vocabulaire pédagogique | Rédiger l’interface en français. Conserver la graphie des noms du modèle Pokémon et des symboles pédagogiques, notamment `Attaque_Espece`, `fk_type_principal` et `PK`. Ces noms suivent les [conventions de modélisation](docs/references/conventions/) du module. |

## 4. Recommandations à valider

| Décision | Proposition pour le Labo |
| --- | --- |
| Nommage et langue | Garder le PascalCase des fichiers et balises des composants applicatifs, le `camelCase` dans les modules, et `<domaine>Store.ts` avec l’export `use<Domaine>Store`. Nommer les vues selon leur rôle, par exemple `ActivityPage.vue`, et définir leurs URL dans le routeur. Réserver `UPPER_SNAKE_CASE` à la configuration et aux constantes partagées. Adopter l’anglais pour les identifiants techniques et le français pour les textes pédagogiques et les commentaires métier. |
| Structure des SFC | Garder `template`, `script setup`, puis `style scoped` si nécessaire. Organiser le script par imports, contrats de props et d’événements, état et stores, valeurs dérivées, actions et hooks. Lorsqu’un écran échappe à cette lecture linéaire, garder ensemble les éléments d’une même interaction. Employer les utilitaires Vuetify pour les mises en page courantes et le CSS local pour les besoins propres au composant. |
| Imports | Préférer les imports explicites pour Vue, Vue Router, Pinia et les composants applicatifs. Garder l’intégration automatique de Vuetify. Mettre les paquets externes en premier, puis les imports `@/`, puis les chemins relatifs pour les modules voisins. Employer `import type` pour les dépendances utilisées uniquement comme types. |
| Stores | Partir des *Option Stores* pour rester proche des exemples enseignés. Fixer l’ordre `state`, `getters`, `actions`. Nommer les getters d’après leur valeur (`isReady`, `activeTable`) et réserver `get…ById` aux recherches paramétrées. Appeler les actions pour les mutations métier. Accéder à l’état via le store ou utiliser `storeToRefs` si une déstructuration réactive est utile. |
| Navigation | Donner des noms stables aux routes, utiliser `to` pour les liens et `useRouter()` pour les transitions qui résultent d’une action. |
| Erreurs et opérations concurrentes | Pour les échecs attendus, utiliser un résultat typé discriminé tel que `{ success: true, data }` ou `{ success: false, code }`. Associer le code à un message français au niveau de l’écran. Suivre le chargement par opération lorsque plusieurs requêtes peuvent se chevaucher. Garder les diagnostics techniques courts et exclure les secrets et les données personnelles des journaux. |
| Documentation | Documenter les invariants, les choix de simulation et les effets de bord. Employer JSDoc pour les contrats dont le comportement mérite une précision, par exemple les conditions de réinitialisation ou le transfert 4.1 vers 4.2. Laisser TypeScript porter les annotations de types. |
| Lint et formatage | Configurer EditorConfig et un ESLint compatible avec Vue et TypeScript en préservant le style observé. Proposer `lint` pour la vérification, `lint:fix` pour les corrections et `typecheck` pour la vérification des types Vue avec `vue-tsc`. Trancher à l’initialisation si le formatage est assuré par les règles ESLint ou par un outil dédié. Éviter le double contrôle des mêmes règles. |
