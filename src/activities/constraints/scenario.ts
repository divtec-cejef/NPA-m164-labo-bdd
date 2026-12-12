import type { RecordsByTable } from '@/domain/records'
import type { TableName } from '@/domain/pokemonModel'

export function initialConstraintRecords (): RecordsByTable {
  return {
    Dresseur: [
      { id: 1, values: { pk_dresseur: 1, nom: 'Meyer', prenom: 'Mina', age: 18 } },
      { id: 2, values: { pk_dresseur: 2, nom: 'Meyer', prenom: 'Noé', age: 20 } },
      { id: 3, values: { pk_dresseur: 3, nom: 'Berset', prenom: 'Mina', age: null } },
    ],
    Individu: [
      { id: 1, values: { pk_individu: 1, fk_espece: 1, fk_dresseur: 1, nom: 'Éclair', sexe: 'F', taille: 40, poids: { numeric: '6.25' }, niveau: 12, pv: 35 } },
      { id: 2, values: { pk_individu: 2, fk_espece: 2, fk_dresseur: null, nom: null, sexe: 'M', taille: 70, poids: { numeric: '7.01' }, niveau: 9, pv: 27 } },
      { id: 3, values: { pk_individu: 3, fk_espece: 3, fk_dresseur: 2, nom: 'Braise', sexe: 'F', taille: 59, poids: { numeric: '8.15' }, niveau: 15, pv: 39 } },
    ],
    Espece: [
      { id: 1, values: { pk_espece: 1, fk_type_principal: 1, fk_type_secondaire: null, numero: '00025', nom_officiel: 'Pikachu', generation: 'G01', taille_moyenne: 40, poids_moyen: 6 } },
      { id: 2, values: { pk_espece: 2, fk_type_principal: 2, fk_type_secondaire: 3, numero: '00001', nom_officiel: 'Bulbizarre', generation: 'G01', taille_moyenne: 70, poids_moyen: { numeric: '6.9' } } },
      { id: 3, values: { pk_espece: 3, fk_type_principal: 4, fk_type_secondaire: null, numero: '00004', nom_officiel: 'Salamèche', generation: 'G01', taille_moyenne: 60, poids_moyen: { numeric: '8.5' } } },
    ],
    Element: [
      { id: 1, values: { pk_element: 1, nom: 'Électrik' } },
      { id: 2, values: { pk_element: 2, nom: 'Plante' } },
      { id: 3, values: { pk_element: 3, nom: 'Poison' } },
      { id: 4, values: { pk_element: 4, nom: 'Feu' } },
    ],
    Attaque: [
      { id: 1, values: { pk_attaque: 1, fk_type: 1, nom: 'Éclair' } },
      { id: 2, values: { pk_attaque: 2, fk_type: 2, nom: 'Fouet Lianes' } },
      { id: 3, values: { pk_attaque: 3, fk_type: 4, nom: 'Flammèche' } },
    ],
    Attaque_Espece: [
      { id: 1, values: { pfk_attaque: 1, pfk_espece: 1 } },
      { id: 2, values: { pfk_attaque: 2, pfk_espece: 2 } },
      { id: 3, values: { pfk_attaque: 3, pfk_espece: 3 } },
    ],
  }
}

export const businessRules: Record<TableName, string> = {
  Dresseur: 'Chaque dresseur fournit son nom et son prénom. Deux dresseurs peuvent partager un nom ou un prénom, mais la paire doit distinguer chaque dresseur. L’âge peut être inconnu.',
  Individu: 'Un individu peut être sauvage. Son nom, son sexe, sa taille, son poids, son niveau et ses points de vie peuvent être inconnus.',
  Espece: 'Une espèce possède un numéro de Pokédex et un nom officiel. Chacun permet de distinguer l’espèce. Sa génération est connue. Les mesures moyennes peuvent manquer.',
  Element: 'Chaque élément est identifié par un nom distinct.',
  Attaque: 'Chaque attaque a un nom qui la distingue.',
  Attaque_Espece: 'Chaque paire attaque-espèce figure une seule fois.',
}
