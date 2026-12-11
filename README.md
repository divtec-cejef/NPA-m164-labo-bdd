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

Phase de préparation du développement. Les activités 1.1, 4.1 et 4.2 sont spécifiées ; les six autres restent à détailler. Le premier déploiement privilégie les activités 4.1 et 4.2, utilisables indépendamment du reste du parcours. Ne pas confondre spécification et fonctionnalité implémentée.

## Technologies envisagées

Vue.js (Composition API), TypeScript, Pinia, Vue Router, Vuetify, Supabase (configuration partagée et authentification du formateur), Vercel (hébergement). Les décisions techniques retenues et les points encore ouverts figurent dans `ARCHITECTURE.md`.

## Installation et démarrage

Le projet frontend n'est pas encore initialisé. Les commandes d'installation, de développement, de test et de compilation seront documentées ici après initialisation, en accord avec les scripts réellement disponibles. Ne jamais publier de mot de passe ou de clé secrète dans le dépôt.

Pour la configuration Supabase locale, copier [`.env.example`](.env.example) vers `.env.local`. Renseigner l’URL du projet dans `VITE_SUPABASE_URL` et sa clé publique dans `VITE_SUPABASE_PUBLISHABLE_KEY`. Utiliser les mêmes noms de variables dans l’environnement du build Vercel.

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
