# Labo base de données — Module 164

**Apprendre les bases de données pas à pas.**

Application web pédagogique destinée aux apprentis informaticiens de première année et à leurs formateurs. Elle accompagne les quatre premiers cours du module 164 (« Créer des bases de données et insérer des données »), en remplaçant les exercices de conception concernés par des activités interactives. Le contexte Pokémon sert de fil conducteur.

## Objectifs

- Comprendre l'utilité du stockage et distinguer les données de leur structure.
- Découvrir les tables, les relations, les clés primaires et étrangères et les tables associatives.
- Construire progressivement un MLD, choisir les types et les contraintes, puis expérimenter leurs conséquences sur les formulaires et les enregistrements.
- Permettre la démonstration en classe, l'exploration libre et l'apprentissage autonome guidé.

La phase de conception se termine sur un MLD complet. Le formateur distribue ensuite le modèle papier commun et poursuit l'enseignement dans MySQL Workbench. L'application n'est pas un simulateur SQL.

## Fonctionnalités prévues

- Neuf activités réparties sur quatre cours.
- Simulations interactives et découverte guidée pas à pas.
- MLD interactif, formulaires et données synchronisés selon l'activité.
- Contrôle des choix et corrections accessibles selon les réglages du formateur.
- Mode formateur : administration des activités et guide pédagogique.
- Progression individuelle conservée localement, sans compte apprenti.

## État du projet

Le Labo propose la navigation des quatre cours et la gestion des réglages par le formateur. Le cours 4 comprend les activités [4.1 — Attribuer les types de données](docs/references/activites/4.1-types-de-donnees.md) et [4.2 — Attribuer les contraintes](docs/references/activites/4.2-contraintes.md), avec le MCD Pokémon, un MLD interactif et leurs données simulées. Les sept autres activités affichent « À venir ». L’activité 1.1 est spécifiée.

## Technologies

Vue.js (Composition API), TypeScript, Pinia, Vue Router, Vuetify, Supabase (configuration partagée et authentification du formateur), Vercel (hébergement). Les décisions techniques retenues et les points encore ouverts figurent dans `ARCHITECTURE.md`.

## Installation et démarrage

Utiliser Node.js 22.12 ou plus récent dans la branche 22, ou Node.js 24 et versions ultérieures. Configurer Supabase et appliquer la migration des réglages en suivant les deux premières étapes ci-dessous, puis démarrer l’application.

```sh
npm ci
npm run dev
```

L’application s’ouvre côté apprenti. Pour accéder au mode formateur, cliquer sur l’engrenage et se connecter avec un compte autorisé. `npm test` vérifie la simulation des contraintes, le contrôle métier et la restauration locale de la 4.2. `npm run typecheck` vérifie le typage. `npm run build` vérifie le typage et produit le dossier `dist/`.

### Configurer Supabase et le compte formateur

1. Pour un nouvel environnement, copier [`.env.example`](.env.example) vers `.env.local`. Renseigner l’URL du projet dans `VITE_SUPABASE_URL` et sa clé publique dans `VITE_SUPABASE_PUBLISHABLE_KEY`. Utiliser ces mêmes variables pour le build Vercel.
2. Appliquer la [migration des réglages](supabase/migrations/202612110001_activity_settings.sql) dans le SQL Editor du projet Supabase ou via le flux de migrations de la CLI Supabase. Elle crée et initialise les neuf lignes et active leur synchronisation Realtime.
3. Dans **Authentication → Users**, créer le compte du formateur avec un mot de passe et relever son UUID. Vérifier que le fournisseur de connexion par e-mail est activé. Accorder ensuite le rôle dans le SQL Editor en remplaçant le texte entre chevrons par l’UUID du compte.

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
     || '{"labo_role":"instructor"}'::jsonb
   where id = '<UUID du compte>'::uuid;
   ```

4. Lancer `npm run dev`, ouvrir un cours, puis cliquer sur l’engrenage et se connecter avec ce compte. Si le rôle vient d’être attribué à un compte déjà connecté, ouvrir une nouvelle session pour actualiser ses droits.

Conserver les mots de passe dans Supabase Auth et utiliser uniquement la clé publique dans le frontend.

## Déploiement sur Vercel

La version de production est accessible sur [labo-bdd.exospirit.ch](https://labo-bdd.exospirit.ch). Le [projet Vercel de l’équipe exospirit](https://vercel.com/exospirit/npa-m164-labo-bdd) est relié au [dépôt GitHub public](https://github.com/divtec-cejef/NPA-m164-labo-bdd).

### Build et environnement

| Paramètre Vercel | Valeur |
|---|---|
| Framework | Vite |
| Répertoire racine | Racine du dépôt |
| Version Node.js dans les paramètres du projet | 24.x |
| Commande d’installation | `npm ci` |
| Commande de build | `npm run build` |
| Répertoire de sortie | `dist` |

La version effective de Node.js est déterminée par `engines.node` dans [`package.json`](package.json) lorsque cette plage autorise une version plus récente. [Gestion des versions Node.js sur Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

Dans **Settings → Environment Variables**, renseigner `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` dans l’environnement **Production**. Vite intègre ces valeurs publiques au JavaScript pendant le build. Une modification de ces variables prend effet au déploiement suivant. Appliquer les migrations séparément dans Supabase, selon les étapes ci-dessus.

### Publication depuis GitHub

La branche de production est `main`. Un push ou une fusion sur cette branche déclenche un build via l’intégration GitHub. Après un build réussi, Vercel publie le déploiement sur le sous-domaine. Le forfait Hobby exige que l’auteur du commit soit le propriétaire de l’équipe Vercel et que le dépôt de l’organisation reste public. [Règles de l’intégration Git Vercel](https://vercel.com/docs/git)

Pour contrôler une publication, ouvrir [Deployments](https://vercel.com/exospirit/npa-m164-labo-bdd/deployments), retrouver le SHA du commit et vérifier que le déploiement de `main` est marqué **Production** et **Ready**. Ouvrir ensuite l’[activité 4.1 par son URL directe](https://labo-bdd.exospirit.ch/cours/4/activites/4.1) et actualiser la page. Les réécritures de [`vercel.json`](vercel.json) permettent au routeur de traiter les chemins sous `/cours/` et la page `/introuvable`.

### Domaine et HTTPS

Le sous-domaine `labo-bdd.exospirit.ch` est associé à l’environnement **Production** dans Vercel. Dans la zone Cloudflare `exospirit.ch`, l’enregistrement est un `CNAME` de nom `labo-bdd` vers `7aa36e514f478e3c.vercel-dns-017.com`, en mode **DNS uniquement**, avec un TTL **Auto**. Vercel émet et renouvelle le certificat HTTPS. [Configuration du domaine et du certificat](https://vercel.com/docs/domains/set-up-custom-domain)

## Documentation

| Document                               | Rôle |
|----------------------------------------|---|
| [SPECIFICATIONS.md](SPECIFICATIONS.md) | Exigences fonctionnelles communes et catalogue des activités. |
| [AGENTS.md](AGENTS.md)                 | Instructions de travail de l'agent. |
| [ARCHITECTURE.md](ARCHITECTURE.md)     | Décisions techniques et organisation du code. |
| [docs/references/activites/](docs/references/activites/)     | Spécifications détaillées par activité. |
| [docs/references/](docs/references/)   | Programme, cours, conventions et modèles pédagogiques. |
| [docs/wireframes/](docs/wireframes/)   | Références visuelles générales. |

L'application Pokédex de l'école, disponible localement dans `../2024-SFA-TTI-JS-Vue-Vuetify-Pokedex/`, constitue une référence technique externe à consulter en lecture seule, pas une dépendance du projet.
