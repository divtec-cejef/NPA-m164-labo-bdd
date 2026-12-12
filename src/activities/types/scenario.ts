import type { ModelField, TableName } from '@/domain/pokemonModel'

const descriptions: Record<TableName, Record<string, string>> = {
  Dresseur: {
    pk_dresseur: 'Identifiant du dresseur.',
    nom: 'Nom de famille du dresseur.',
    prenom: 'Prénom du dresseur.',
    age: 'Âge du dresseur.',
  },
  Individu: {
    pk_individu: 'Identifiant de ce Pokémon.',
    fk_espece: 'Espèce à laquelle appartient ce Pokémon.',
    fk_dresseur: 'Dresseur auquel appartient ce Pokémon.',
    nom: 'Nom donné à ce Pokémon.',
    sexe: 'Sexe de ce Pokémon.',
    taille: 'Taille de ce Pokémon.',
    poids: 'Poids de ce Pokémon.',
    niveau: 'Niveau atteint par ce Pokémon.',
    pv: 'Points de vie de ce Pokémon.',
  },
  Espece: {
    pk_espece: 'Identifiant de l’espèce.',
    fk_type_principal: 'Élément principal de l’espèce.',
    fk_type_secondaire: 'Élément secondaire de l’espèce.',
    numero: 'Numéro de Pokédex de l’espèce.',
    nom_officiel: 'Nom officiel de l’espèce.',
    generation: 'Génération de jeux Pokémon dans laquelle l’espèce a été introduite.',
    taille_moyenne: 'Taille moyenne des Pokémon de cette espèce.',
    poids_moyen: 'Poids moyen des Pokémon de cette espèce.',
  },
  Element: {
    pk_element: 'Identifiant de l’élément.',
    nom: 'Nom de l’élément.',
  },
  Attaque: {
    pk_attaque: 'Identifiant de l’attaque.',
    fk_type: 'Élément associé à l’attaque.',
    nom: 'Nom de l’attaque.',
  },
  Attaque_Espece: {
    pfk_attaque: 'Attaque que peut connaître l’espèce.',
    pfk_espece: 'Espèce qui peut connaître cette attaque.',
  },
}

export function fieldDescription (table: TableName, field: ModelField) {
  return descriptions[table][field.name]
}
