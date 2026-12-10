---
description: >-
  Cette page contient les conventions de nommage utiles dans le cadre de la
  réalisation des modèles de la conception des bases de données à l'EMT.
layout:
  width: default
  title:
    visible: true
  description:
    visible: true
  tableOfContents:
    visible: true
  outline:
    visible: true
  pagination:
    visible: true
  metadata:
    visible: true
  tags:
    visible: true
  actions:
    visible: true
---

# Modèles de conception de BDD

La conception du modèle de données (MCD et MLD) s'effectue en utilisant **UML**, accompagné de stéréotypes pour préciser des informations.

Un **stéréotype** en UML est un mécanisme d'extension permettant d'ajouter des informations spécifiques aux éléments du modèle, tels que les attributs, associations ou classes. Les stéréotypes se présentent sous la forme `<<Stéréotype>>` et ajoutent des métadonnées, clarifiant le rôle ou les contraintes des éléments.

## Modèle Conceptuel des Données (MCD)

<figure><img src=".gitbook/assets/image (11).png" alt=""><figcaption><p>Exemple de modèle conceptuel des données (MCD) respectant la convention de nommage</p></figcaption></figure>

* Le **stéréotype** utilisé pour l'entité est **«MCD»**
* Le nom des entités est au **singulier** pour le mcd
* Chaque table **doit avoir identifiant technique (PK)**
* Un **verbe** différent est utilisé **pour chaque association** du modèle

### Multiplicité

La multiplicité est spécifiée à l'aide de notations telles que "0..1", "0..\*_", "1", "1..\*_", etc.\
Voici les différentes possibilités :

* 0..1 : Zéro ou une occurrence
* 0..\* ou \* : Zéro à plusieurs occurrences
* 1 ou 1..1 : Une et une seule occurrence
* 1..\* : Une à plusieurs occurrences

### Stéréotype des attributs

<table><thead><tr><th>Stéréotype</th><th width="154">Description</th><th>Obligatoire</th><th>Unique</th><th>Exemple</th></tr></thead><tbody><tr><td>UID-X</td><td>Identifiant naturel unique et obligatoire</td><td>Oui</td><td>Oui</td><td>Numéro de sécurité sociale, N° de série</td></tr><tr><td>PK</td><td>Primary Key -> Identifiant technique (clé primaire)</td><td>Oui</td><td>Oui</td><td><code>id</code> généré automatiquement</td></tr><tr><td>M</td><td>Mandatory, Attribut obligatoire</td><td>Oui</td><td>Non</td><td>Nom, date de naissance</td></tr><tr><td>U-X</td><td>Unique -> Attribut unique</td><td>Non</td><td>Oui</td><td>Email facultatif mais unique</td></tr><tr><td>UAI</td><td>Unique Association Identifiant -> Unique par rapport à une association (contexte parent-enfant)</td><td>Non</td><td>Unique par parent</td><td>Code produit unique pour chaque client</td></tr></tbody></table>

Le numéro (X dans le tableau ci-dessus) permet de déterminer si un stéréotype s’applique à plusieurs attributs.

Par exemple, lorsqu'un attribut doit être unique, le numéro associé au stéréotype identifie chaque contrainte d'unicité distincte. Dans le cas d'un email et d'un numéro de téléphone, chacun est unique mais indépendant l'un de l'autre :

```
<<U-1>> email
<<U-2>> téléphone
```

Pour les identifiants uniques multi-attributs, plusieurs attributs peuvent partager le même numéro de stéréotype pour former un identifiant composite unique. Par exemple, le couple nom+prénom pourrait être utilisé conjointement pour identifier de manière unique une personne :

```
<<UID-1>> nom
<<UID-1>> prénom
```

**Remarque :** L’utilisation d’identifiants composites pour des données comme nom et prénom est souvent déconseillée en pratique, mais sert ici d’illustration.

## Modèle Logique des Données (MLD)

<figure><img src=".gitbook/assets/image (17).png" alt=""><figcaption><p>Exemple de modèle logique des données (MLD) respectant la convention de nommage</p></figcaption></figure>

* Le **stéréotype** utilisé pour la table est **«Table»**
* Le nom des table est au **pluriel** pour le mld

### Type de données

| Type                  | Attribut MLD      | Exemple                                                                                                               | Explication                                                                                                                                                                                                                            |
| --------------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chaînes de caractères | VARCHAR / CHAR    | `VARCHAR(20)` pour un nom, `CHAR(5)` pour un code fixe                                                                | `CHAR(size)` alloue une longueur fixe (ex. `CHAR(5)` réserve 5 caractères, même pour une valeur plus courte). `VARCHAR(size)` alloue une longueur variable jusqu'à la taille spécifiée, économisant l'espace pour des valeurs courtes. |
| Nombres               | NUMERIC / INTEGER | `NUMERIC(10, 2)` pour un montant en devise, `INTEGER` pour un identifiant simple sans décimales.                      | `NUMERIC` permet de définir une précision et une échelle pour les décimales ; `INTEGER` est pour les nombres entiers.                                                                                                                  |
| Dates                 | DATE / TIMESTAMP  | `DATE` pour une date de naissance (ex: `2023-11-07`), `TIMESTAMP` pour un enregistrement avec date et heure complète. | `DATE` stocke uniquement la date ; `TIMESTAMP` inclut date et heure, utile pour des enregistrements horodatés.                                                                                                                         |
| Booléens              | BOOLEAN           | `BOOLEAN` pour des valeurs vraies ou fausses, comme `est_actif` avec des valeurs `TRUE` ou `FALSE`.                   | `BOOLEAN` est un type logique pour stocker les valeurs `TRUE` ou `FALSE`.                                                                                                                                                              |

### Stéréotype des colonnes

En plus des attributs du MCD, les stéréotypes suivants peuvent être ajoutés aux colonnes du MLD :

| Stéréotype | Description                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------- |
| FK         | Foreign Key -> Clé étrangère faisant référence à la PK de l'autre table                         |
| PFK        | Primary Key et Foreign Key -> Colonne de clé étrangère qui constitue également une clé primaire |

### Associations (Colonne + Contrainte)

Les associations du MCD deviennent des colonnes + contraintes au MLD.

#### **Où mettre la clé étrangère ?**

L’entité avec \* est dite **dépendente.** La fk vient du côté de l'entité dépendante, autrement dit, du côté de l'étoile.

**Attention** à bien mettre la fk obligatoire (<\<M>>) si la cardinalité pour la table de référence est 1 ou 1..\*\
Exemple :&#x20;

<figure><img src=".gitbook/assets/image (13).png" alt=""><figcaption><p>Exemple de transformation MCD - MLD avec association 0..* - 1</p></figcaption></figure>

S’il y a deux étoiles (une de chaque côté) alors l’association devient une **table associative** :&#x20;

<figure><img src=".gitbook/assets/image (14).png" alt=""><figcaption><p>Exemple de transformation MCD - MLD avec un table associative</p></figcaption></figure>

Il est également possible de mettre des attributs sur une association :&#x20;

<figure><img src=".gitbook/assets/image (15).png" alt=""><figcaption><p>Exemple d'une association avec attribut</p></figcaption></figure>

Dans le cas d'une **relation 1 - 0..1**, la clé étrangère va du **côté du 0** :&#x20;

<figure><img src=".gitbook/assets/image (19).png" alt=""><figcaption><p>Exemple de transformation MCD - MLD pour une association 1 - 0..1</p></figcaption></figure>

Pour finir, dans le cas d'une relation **0..1 - 0..1** et **1 - 1**, nous pouvons choisir de quel côté mettre la clé étrangère.
