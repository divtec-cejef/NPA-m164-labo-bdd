# Conventions complémentaires

Les conventions définies dans ce document complètent ou remplacent les conventions présentes dans les autres documents de référence.
En cas de divergence ou de contradiction, les conventions de ce document prévalent sur celles des autres fichiers et doivent être appliquées en priorité.
Les conventions originales restent applicables pour tous les éléments qui ne sont pas explicitement redéfinis dans ce document.

## Nommage des tables associatives

Le nom d'une table associative est construit en combinant les noms au singulier des deux entités associées, séparés par un underscore (`_`).

Ne pas utiliser le verbe désignant l'association comme nom de table.

### Exemples

| Entités associées | Nom à utiliser | Nom à éviter |
|---|---|---|
| Attaque et Espece | `Attaque_Espece` | `Connaitre` |
| Etudiant et Cours | `Etudiant_Cours` | `Suivre` |
| Produit et Commande | `Produit_Commande` | `Contenir` |
| Joueur et Equipe | `Joueur_Equipe` | `Appartenir` |

Cette règle s'applique à l'ensemble des modèles, exercices, corrections et exemples présentés dans l'application.