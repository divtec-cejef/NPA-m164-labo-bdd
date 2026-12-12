import { pokemonModel } from '@/domain/pokemonModel'
import { referenceLost, sameValue } from '@/domain/records'
import type { RecordsByTable, SimulatedRecord } from '@/domain/records'

export function initialRecords (): RecordsByTable {
  return {
    Dresseur: [
      { id: 1, values: { pk_dresseur: 1, nom: 'Morel', prenom: 'Léa', age: 17 } },
      { id: 2, values: { pk_dresseur: 2, nom: 'Roux', prenom: 'Noé', age: 24 } },
      { id: 3, values: { pk_dresseur: 3, nom: 'Tissot', prenom: 'Mila', age: 19 } },
      { id: 4, values: { pk_dresseur: 4, nom: 'Fernandes', prenom: 'Inès', age: 21 } },
      { id: 5, values: { pk_dresseur: 5, nom: 'Frei', prenom: 'Luca', age: 28 } },
      { id: 6, values: { pk_dresseur: 6, nom: 'Nguyen', prenom: 'Linh', age: 23 } },
      { id: 7, values: { pk_dresseur: 7, nom: 'Keller', prenom: 'Sofia', age: 35 } },
      { id: 8, values: { pk_dresseur: 8, nom: 'Da Silva', prenom: 'Rafael', age: 31 } },
      { id: 9, values: { pk_dresseur: 9, nom: 'Marchand', prenom: 'Élise', age: 26 } },
      { id: 10, values: { pk_dresseur: 10, nom: 'Ben Amar', prenom: 'Nora', age: 41 } },
    ],
    Individu: [
      { id: 1, values: { pk_individu: 1, fk_espece: 9, fk_dresseur: 6, nom: 'Étincelle', sexe: 'F', taille: 42, poids: { numeric: '6.25' }, niveau: 12, pv: 35 } },
      { id: 2, values: { pk_individu: 2, fk_espece: 6, fk_dresseur: null, nom: 'Trèfle', sexe: 'M', taille: 71, poids: { numeric: '7.01' }, niveau: 9, pv: 27 } },
      { id: 3, values: { pk_individu: 3, fk_espece: 3, fk_dresseur: 3, nom: 'Braise', sexe: 'F', taille: 59, poids: { numeric: '8.15' }, niveau: 15, pv: 39 } },
      { id: 4, values: { pk_individu: 4, fk_espece: 4, fk_dresseur: 9, nom: 'Bulle', sexe: 'M', taille: 48, poids: { numeric: '8.55' }, niveau: 11, pv: 32 } },
      { id: 5, values: { pk_individu: 5, fk_espece: 8, fk_dresseur: 1, nom: 'Zéphyr', sexe: 'F', taille: 31, poids: { numeric: '1.92' }, niveau: 17, pv: 42 } },
      { id: 6, values: { pk_individu: 6, fk_espece: 6, fk_dresseur: 10, nom: 'Pistache', sexe: 'M', taille: 29, poids: { numeric: '2.75' }, niveau: 6, pv: 19 } },
      { id: 7, values: { pk_individu: 7, fk_espece: 7, fk_dresseur: 3, nom: 'Dune', sexe: 'F', taille: 56, poids: { numeric: '11.80' }, niveau: 19, pv: 49 } },
      { id: 8, values: { pk_individu: 8, fk_espece: 5, fk_dresseur: null, nom: 'Songe', sexe: 'M', taille: 92, poids: { numeric: '19.60' }, niveau: 14, pv: 26 } },
      { id: 9, values: { pk_individu: 9, fk_espece: 1, fk_dresseur: 5, nom: 'Suie', sexe: 'F', taille: 51, poids: { numeric: '8.05' }, niveau: 10, pv: 31 } },
      { id: 10, values: { pk_individu: 10, fk_espece: 10, fk_dresseur: 2, nom: 'Mistral', sexe: 'M', taille: 62, poids: { numeric: '9.85' }, niveau: 16, pv: 43 } },
    ],
    Espece: [
      { id: 5, values: { pk_espece: 5, fk_type_principal: 6, fk_type_secondaire: 7, numero: '00016', nom_officiel: 'Roucool', generation: 'G01', taille_moyenne: 30, poids_moyen: { numeric: '1.8' } } },
      { id: 2, values: { pk_espece: 2, fk_type_principal: 2, fk_type_secondaire: 3, numero: '00001', nom_officiel: 'Bulbizarre', generation: 'G01', taille_moyenne: 70, poids_moyen: { numeric: '6.9' } } },
      { id: 8, values: { pk_espece: 8, fk_type_principal: 10, fk_type_secondaire: null, numero: '00063', nom_officiel: 'Abra', generation: 'G01', taille_moyenne: 90, poids_moyen: { numeric: '19.5' } } },
      { id: 3, values: { pk_espece: 3, fk_type_principal: 4, fk_type_secondaire: null, numero: '00004', nom_officiel: 'Salamèche', generation: 'G01', taille_moyenne: 60, poids_moyen: { numeric: '8.5' } } },
      { id: 1, values: { pk_espece: 1, fk_type_principal: 1, fk_type_secondaire: null, numero: '00025', nom_officiel: 'Pikachu', generation: 'G01', taille_moyenne: 40, poids_moyen: { numeric: '6' } } },
      { id: 6, values: { pk_espece: 6, fk_type_principal: 8, fk_type_secondaire: null, numero: '00010', nom_officiel: 'Chenipan', generation: 'G01', taille_moyenne: 30, poids_moyen: { numeric: '2.9' } } },
      { id: 4, values: { pk_espece: 4, fk_type_principal: 5, fk_type_secondaire: null, numero: '00007', nom_officiel: 'Carapuce', generation: 'G01', taille_moyenne: 50, poids_moyen: { numeric: '9' } } },
      { id: 9, values: { pk_espece: 9, fk_type_principal: 4, fk_type_secondaire: null, numero: '00155', nom_officiel: 'Héricendre', generation: 'G02', taille_moyenne: 50, poids_moyen: { numeric: '7.9' } } },
      { id: 7, values: { pk_espece: 7, fk_type_principal: 9, fk_type_secondaire: null, numero: '00027', nom_officiel: 'Sabelette', generation: 'G01', taille_moyenne: 60, poids_moyen: { numeric: '12' } } },
      { id: 10, values: { pk_espece: 10, fk_type_principal: 5, fk_type_secondaire: null, numero: '00158', nom_officiel: 'Kaiminus', generation: 'G02', taille_moyenne: 60, poids_moyen: { numeric: '9.5' } } },
    ],
    Element: [
      { id: 1, values: { pk_element: 1, nom: 'Électrik' } },
      { id: 2, values: { pk_element: 2, nom: 'Plante' } },
      { id: 3, values: { pk_element: 3, nom: 'Poison' } },
      { id: 4, values: { pk_element: 4, nom: 'Feu' } },
      { id: 5, values: { pk_element: 5, nom: 'Eau' } },
      { id: 6, values: { pk_element: 6, nom: 'Normal' } },
      { id: 7, values: { pk_element: 7, nom: 'Vol' } },
      { id: 8, values: { pk_element: 8, nom: 'Insecte' } },
      { id: 9, values: { pk_element: 9, nom: 'Sol' } },
      { id: 10, values: { pk_element: 10, nom: 'Psy' } },
    ],
    Attaque: [
      { id: 4, values: { pk_attaque: 4, fk_type: 4, nom: 'Flammèche' } },
      { id: 1, values: { pk_attaque: 1, fk_type: 1, nom: 'Éclair' } },
      { id: 7, values: { pk_attaque: 7, fk_type: 8, nom: 'Sécrétion' } },
      { id: 2, values: { pk_attaque: 2, fk_type: 2, nom: 'Fouet Lianes' } },
      { id: 6, values: { pk_attaque: 6, fk_type: 5, nom: 'Pistolet à O' } },
      { id: 3, values: { pk_attaque: 3, fk_type: 6, nom: 'Charge' } },
      { id: 8, values: { pk_attaque: 8, fk_type: 9, nom: 'Jet de Sable' } },
      { id: 5, values: { pk_attaque: 5, fk_type: 6, nom: 'Griffe' } },
      { id: 10, values: { pk_attaque: 10, fk_type: 10, nom: 'Téléport' } },
      { id: 9, values: { pk_attaque: 9, fk_type: 7, nom: 'Tornade' } },
    ],
    Attaque_Espece: [
      { id: 5, values: { pfk_attaque: 9, pfk_espece: 5 } },
      { id: 2, values: { pfk_attaque: 2, pfk_espece: 2 } },
      { id: 8, values: { pfk_attaque: 10, pfk_espece: 8 } },
      { id: 4, values: { pfk_attaque: 6, pfk_espece: 4 } },
      { id: 1, values: { pfk_attaque: 1, pfk_espece: 1 } },
      { id: 7, values: { pfk_attaque: 8, pfk_espece: 7 } },
      { id: 3, values: { pfk_attaque: 4, pfk_espece: 3 } },
      { id: 10, values: { pfk_attaque: 5, pfk_espece: 10 } },
      { id: 6, values: { pfk_attaque: 7, pfk_espece: 6 } },
      { id: 9, values: { pfk_attaque: 3, pfk_espece: 9 } },
    ],
  }
}

// Reconnaître uniquement l’ancienne table Individu restée intacte.
export function refreshUnmodifiedIndividuals (records: RecordsByTable) {
  const examples = initialRecords().Individu
  const previousTrainers = [1, null, 2, 3, 5, 6, 9, null, 3, 10]
  if (records.Individu.length !== examples.length) return records

  const unmodified = examples.every((example, index) => {
    const saved = records.Individu[index]
    const previousValues: SimulatedRecord['values'] = {
      ...example.values, fk_espece: example.id, fk_dresseur: previousTrainers[index],
    }
    return saved.id === example.id && pokemonModel.Individu.every(field =>
      sameValue(saved.values[field.name], previousValues[field.name]),
    )
  })
  if (!unmodified || referenceLost('Individu', examples, records)) return records
  return { ...records, Individu: examples }
}
