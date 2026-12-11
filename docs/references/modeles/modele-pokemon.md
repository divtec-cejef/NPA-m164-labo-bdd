# Modèle de données Pokémon — Module 164

## 1. Rôle du document

Ce document définit le modèle pédagogique de référence du projet `NPA-m164-labo-bdd`. Il sert de source commune aux activités de conception et à leurs corrections, en particulier aux activités 4.1 (types de données) et 4.2 (contraintes).

### Sources et adaptations validées

- [MCD_pokemon.png](MCD_pokemon.png) représente le MCD disponible dans le dépôt.
- [MLD_pokemon.png](MLD_pokemon.png) représente l’ancienne capture du MLD avec types et contraintes.
- `../conventions/conventions-complementaires.md` : règles prioritaires en cas de divergence avec les conventions originales.

Le modèle ci-dessous reprend les noms exacts des tables et des champs du corrigé MLD, avec les adaptations suivantes :

- Suppression de `Espece.fk_evolution` et de toute relation réflexive d'évolution.
- Ajout de la contrainte `M` aux FK `Individu.fk_espece`, `Espece.fk_type_principal` et `Attaque.fk_type`, conformément au MCD.
- Conservation du nom `Attaque_Espece` pour la table associative, conformément à la convention complémentaire.
- L'entité `Type` du MCD devient la table `Element` du MLD. Les noms des FK `fk_type`, `fk_type_principal` et `fk_type_secondaire` sont conservés.

Le champ `Dresseur.prenom` est partiellement tronqué sur la capture du corrigé 1.4. Le type `VARCHAR(50)` est retenu conformément à la transcription discutée précédemment, à vérifier sur le fichier UMLet original si disponible.

Ne pas ajouter de champ, de relation ou de contrainte métier non spécifié. Les images restent des références visuelles. Les adaptations validées ci-dessus prévalent sur leur contenu. Le MLD du Labo emploie `NUMERIC` selon la convention de l’école. La capture emploie `DECIMAL`, un synonyme de `NUMERIC` dans MySQL.

## 2. Modèle conceptuel de données (MCD)

### Entités et attributs

| Entité | Attributs |
|---|---|
| `Dresseur` | `nom`, `prenom`, `age` |
| `Individu` | `nom`, `sexe`, `taille`, `poids`, `niveau`, `pv` |
| `Espece` | `numero`, `nom_officiel`, `generation`, `taille_moyenne`, `poids_moyen` |
| `Type` | `nom` |
| `Attaque` | `nom` |

### Associations et cardinalités

Les cardinalités sont indiquées selon la notation UML : la cardinalité à une extrémité indique le nombre d'occurrences de cette entité pour une occurrence de l'entité opposée.

| Entité A | Cardinalité côté A | Association | Cardinalité côté B | Entité B |
|---|---|---|---|---|
| Dresseur | `0..1` | Posséder | `0..*` | Individu |
| Individu | `0..*` | Est un | `1..1` | Espece |
| Espece | `0..*` | Est de type (principal) | `1..1` | Type |
| Espece | `0..*` | Est de type (secondaire) | `0..1` | Type |
| Attaque | `0..*` | Utilise un type | `1..1` | Type |
| Espece | `0..*` | Connaitre | `1..*` | Attaque |

### Règles métier issues du MCD

- Un dresseur peut posséder zéro à plusieurs individus ; un individu peut appartenir à zéro ou un dresseur.
- Un individu appartient exactement à une espèce ; une espèce peut correspondre à zéro ou plusieurs individus.
- Une espèce possède exactement un type principal et éventuellement un type secondaire. Un type peut être utilisé par zéro ou plusieurs espèces dans chacun de ces rôles.
- Une attaque utilise exactement un type ; un type peut être utilisé par zéro ou plusieurs attaques.
- Une espèce connaît une ou plusieurs attaques ; une attaque peut être connue par zéro ou plusieurs espèces.
- Les deux associations entre `Espece` et `Type` sont distinctes.
- Aucune relation réflexive d'évolution n'est utilisée.

## 3. Modèle logique de données (MLD) complet

Les tableaux suivants constituent le corrigé de référence final. La colonne « Stéréotypes » distingue les rôles de clés et les contraintes métier. Un tiret indique l'absence de stéréotype ou de référence supplémentaire.

### Dresseur

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pk_dresseur` | `INTEGER` | `PK` | — |
| `nom` | `VARCHAR(50)` | `UID-1` | — |
| `prenom` | `VARCHAR(50)` | `UID-1` | — |
| `age` | `INTEGER` | — | — |

Le nom et le prénom sont obligatoires ; leur combinaison est unique. Ils ne sont pas uniques individuellement. L'âge est facultatif. Cette unicité composite est une règle de l'exercice, et non une règle universelle d'identification des personnes.

### Individu

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pk_individu` | `INTEGER` | `PK` | — |
| `fk_espece` | `INTEGER` | `FK`, `M` | `Espece.pk_espece` |
| `fk_dresseur` | `INTEGER` | `FK` | `Dresseur.pk_dresseur` |
| `nom` | `VARCHAR(20)` | — | — |
| `sexe` | `CHAR(1)` | — | — |
| `taille` | `INTEGER` | — | — |
| `poids` | `NUMERIC(5,2)` | — | — |
| `niveau` | `INTEGER` | — | — |
| `pv` | `INTEGER` | — | — |

L'espèce est obligatoire, le dresseur facultatif. Aucune autre contrainte métier supplémentaire n'est explicitement définie dans le corrigé pour cette table.

### Espece

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pk_espece` | `INTEGER` | `PK` | — |
| `fk_type_principal` | `INTEGER` | `FK`, `M` | `Element.pk_element` |
| `fk_type_secondaire` | `INTEGER` | `FK` | `Element.pk_element` |
| `numero` | `VARCHAR(5)` | `UID` | — |
| `nom_officiel` | `VARCHAR(50)` | `UID` | — |
| `generation` | `VARCHAR(5)` | `M` | — |
| `taille_moyenne` | `INTEGER` | — | — |
| `poids_moyen` | `NUMERIC(5,2)` | — | — |

Le numéro et le nom officiel sont chacun uniques et obligatoires. La génération est obligatoire. Le type principal est obligatoire ; le type secondaire est facultatif. Le champ `numero` représente une référence métier textuelle, et non une quantité à calculer.

### Element

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pk_element` | `INTEGER` | `PK` | — |
| `nom` | `VARCHAR(50)` | `UID` | — |

Le nom est unique et obligatoire.

### Attaque

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pk_attaque` | `INTEGER` | `PK` | — |
| `fk_type` | `INTEGER` | `FK`, `M` | `Element.pk_element` |
| `nom` | `VARCHAR(50)` | `UID` | — |

Le type est obligatoire. Le nom est unique et obligatoire.

### Attaque_Espece

| Champ | Type | Stéréotypes | Référence |
|---|---|---|---|
| `pfk_attaque` | `INTEGER` | `PFK` | `Attaque.pk_attaque` |
| `pfk_espece` | `INTEGER` | `PFK` | `Espece.pk_espece` |

Les deux champs forment ensemble une clé primaire composite. Chacun est également une clé étrangère. La combinaison des deux valeurs est unique ; chaque valeur peut se répéter individuellement. Les deux champs sont obligatoires du fait de leur appartenance à la clé primaire.

La cardinalité minimale d'une attaque par espèce, issue du MCD, n'est pas garantie par les seules PK et FK de la table associative. Ne pas inventer de contrainte SQL supplémentaire pour l'imposer dans le cadre des activités 4.1 et 4.2.

## 4. Interprétation des stéréotypes du modèle

| Stéréotype | Signification dans ce modèle |
|---|---|
| `PK` | Clé primaire, unique et obligatoire (pour une clé simple). |
| `FK` | Clé étrangère ; référence une clé de la table cible. Peut être facultative en l'absence de `M`. |
| `PFK` | Champ participant à la clé primaire et constituant également une clé étrangère. |
| `M` | Valeur obligatoire (non NULL). |
| `UID` | Valeur unique et obligatoire. |
| `UID-1` | Valeurs obligatoires appartenant au même groupe d'unicité composite. |

Une absence de `M` ou de `UID` n'autorise pas une valeur incompatible avec le type ou les règles de clé. Une valeur SQL `NULL` est distincte d'une chaîne vide. Les autres stéréotypes éventuels sont définis par les conventions de l'école ; ce tableau ne remplace pas la fiche complète des contraintes.

## 5. Déclinaisons du modèle par activité

Ne pas maintenir plusieurs schémas indépendants qui risqueraient de diverger. Définir un modèle de référence commun et en dériver les états pédagogiques.

| État | Contenu | Correspondance |
|---|---|---|
| MCD | Entités, attributs, associations, cardinalités | Corrigé 1.1 |
| MLD simplifié | Tables, champs, PK, FK, PFK et références ; aucun type ni contrainte métier supplémentaire affiché | Corrigé 1.2 reconstitué ; départ 4.1 |
| MLD typé | MLD simplifié + types de données | Corrigé 1.3 reconstitué ; correction 4.1 et départ autonome 4.2 |
| MLD complet | MLD typé + contraintes métier | Corrigé 1.4 actualisé ; correction 4.2 |

### Activité 4.1 — Types de données

- Partir du MLD simplifié, indépendamment de l'avancement dans les cours précédents.
- Conserver les noms, les rôles de clés et les relations.
- Les types ci-dessus constituent la correction recommandée. La [grille de contrôle de la 4.1](../activites/4.1-types-de-donnees.md#grille-de-contrôle-des-types) définit les alternatives acceptées.
- Vérifier la compatibilité des types des FK et des clés référencées.
- Privilégier les types textuels pour les codes et références métier dont le format peut évoluer ; ne pas appliquer cette règle indistinctement aux mesures, quantités ou identifiants techniques.

### Activité 4.2 — Contraintes

- Partir du MLD typé de référence au démarrage et après une réinitialisation de 4.2, quels que soient les choix réalisés en 4.1.
- Les types et la structure ne sont pas éditables dans cette activité.
- Les rôles PK, FK et PFK restent présents et non modifiables. Les contraintes métier sont à attribuer par l'apprenti.
- Vérifier particulièrement les trois FK obligatoires et les deux FK facultatives.
- Vérifier l'unicité composite de `Dresseur.nom` et `Dresseur.prenom` indépendamment du numéro choisi pour le groupe.
- La correction finale correspond au MLD complet ci-dessus.
- Ne pas prévoir d'impression, d'exportation ou de génération SQL : le formateur distribue un MLD papier commun pour la suite dans MySQL Workbench.

## 6. Limites et règles d'utilisation par l'agent

- Le modèle est pédagogique et cible les conventions de modélisation du module et les types MySQL. Il ne définit pas le schéma PostgreSQL/Supabase de gestion du mode formateur.
- Les exemples de données et les critères détaillés d'acceptation des types alternatifs relèvent des spécifications des activités. Ne pas les déduire automatiquement du seul corrigé.
- Aucune plage de valeurs métier, unité de mesure, liste de valeurs autorisées, valeur par défaut ou règle de suppression en cascade supplémentaire n'est établie par les deux captures. Ne pas les présenter comme des exigences validées sans référence complémentaire.
- Les identifiants générés automatiquement dans les formulaires sont une règle de simulation ; `AUTO_INCREMENT` n'est pas explicitement défini dans le MLD fourni.
- En cas de divergence avec une convention originale, appliquer les conventions complémentaires et les adaptations validées. Signaler toute autre incohérence avant de modifier le modèle.
