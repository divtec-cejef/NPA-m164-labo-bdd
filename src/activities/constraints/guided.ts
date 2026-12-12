import { referenceTypes } from '@/domain/constraints'
import type { ModelConstraints } from '@/domain/constraints'
import { cellKey, inputValue } from '@/domain/dataTypes'
import type { CellValue } from '@/domain/dataTypes'
import { pokemonModel } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import { saveSimulatedRecord } from '@/domain/records'
import type { RecordInput } from '@/domain/records'
import { initialConstraintRecords } from './scenario'

type Demo = 'presence' | 'mandatory' | 'unique' | 'uniqueNull' | 'identifier' | 'composite' | 'references'
interface Frame {
  text?: string
  observation?: string
  tab?: 'mcd' | 'mld'
  table?: TableName
  demo?: Demo
  target?: 'model' | 'assessment'
}

const referenceQuestion = 'Regarde les cardinalités du côté Dresseur et du côté Espece pour un Individu. Que prévois-tu pour un individu sans dresseur ? Et pour un individu sans espèce ?'

export const guidedConstraintSteps: { title: string, frames: Frame[] }[] = [
  {
    title: 'Ajouter des contraintes',
    frames: [
      {
        tab: 'mld', table: 'Espece', target: 'model',
        text: 'Les tables, les clés et les types sont déjà définis. Pour ajouter une contrainte, utilise le panneau Configuration ou clique directement sur un champ. Tu peux consulter le MCD à tout moment.',
      },
      {
        tab: 'mld', table: 'Espece', target: 'model', demo: 'presence',
        text: 'Dans la table Espece ci-dessous, nom_officiel est de type VARCHAR et l’enregistrement est accepté avec NULL.',
        observation: 'NULL signifie qu’aucune valeur n’est renseignée. Le type décrit les valeurs permises. Le nom peut rester absent tant que le champ est facultatif.',
      },
    ],
  },
  {
    title: 'Exiger une valeur avec M',
    frames: [{
      tab: 'mld', table: 'Espece', demo: 'mandatory',
      text: 'Dans l’exemple précédent, NULL était accepté. Si on rend nom_officiel obligatoire avec «M», la même saisie est refusée.',
    }],
  },
  {
    title: 'Empêcher les doublons avec U',
    frames: [
      { tab: 'mld', table: 'Espece', demo: 'unique' },
      {
        tab: 'mld', table: 'Espece', demo: 'uniqueNull',
        text: 'Dans MySQL, un champ unique qui reste facultatif peut contenir NULL sur plusieurs lignes.',
      },
    ],
  },
  {
    title: 'Combiner présence et unicité avec UID',
    frames: [{
      tab: 'mld', table: 'Espece', demo: 'identifier',
      text: '«UID» combine «M» et «U» sur le même champ. La valeur doit être présente et distinguer la ligne. Dans la table Espece, le nom officiel NULL et le deuxième Teston sont donc refusés.',
    }],
  },
  {
    title: 'Former une combinaison unique',
    frames: [{
      tab: 'mld', table: 'Dresseur', target: 'model', demo: 'composite',
    }],
  },
  {
    title: 'Lire les clés étrangères dans le MCD',
    frames: [
      { tab: 'mcd', target: 'model', text: referenceQuestion },
      {
        tab: 'mcd', target: 'model', text: referenceQuestion,
        observation: 'Un individu peut ne pas avoir de dresseur (0..1). Il doit appartenir à une espèce (1..1). Le premier 1 indique qu’il en faut au minimum une.',
      },
      {
        tab: 'mld', table: 'Individu', target: 'model', demo: 'references',
        text: 'Dans le MLD, rends fk_espece obligatoire en ajoutant «M» à «FK». Laisse fk_dresseur facultatif. Ainsi, un individu peut être enregistré sans dresseur, mais il lui faut une espèce.',
      },
    ],
  },
  {
    title: 'Compléter le MLD',
    frames: [
      { tab: 'mld', target: 'model', text: 'Les exemples du tutoriel sont terminés. Reprends ton MLD et appuie-toi sur les besoins métier de chaque table. Tu peux tester tes choix dans le formulaire et revoir le MCD.' },
    ],
  },
]

type Trial = Record<string, CellValue>

interface Experiment {
  description?: string
  label: string
  constraints: ModelConstraints
  trials: Trial[]
}

function recordInput (table: TableName, values: Trial): RecordInput {
  return Object.fromEntries(pokemonModel[table].filter(field => Object.hasOwn(values, field.name)).map(field => {
    const value = values[field.name]
    return [field.name, { raw: field.reference && value !== null ? cellKey(value) : inputValue(value), isNull: value === null }]
  }))
}

function speciesTrial (numero: string, nom_officiel: string | null): Trial {
  return { numero, nom_officiel, generation: 'G01', fk_type_principal: 1 }
}

const nameField = 'Espece.nom_officiel'
const missingName = speciesTrial('00996', null)
const firstName = speciesTrial('00997', 'Teston')
const duplicateName = speciesTrial('00998', 'Teston')
const speciesTests: Record<'presence' | 'mandatory' | 'unique' | 'uniqueNull' | 'identifier', Experiment[]> = {
  presence: [{ label: 'Sans contrainte supplémentaire', constraints: {}, trials: [missingName] }],
  mandatory: [{ label: '«M» sur nom_officiel', constraints: { [nameField]: { required: true, unique: 'none' } }, trials: [missingName] }],
  unique: [
    {
      label: 'Sans unicité', description: 'Sans contrainte d’unicité, les deux lignes portant le nom Teston sont acceptées.',
      constraints: {}, trials: [firstName, duplicateName],
    },
    {
      label: '«U» sur nom_officiel', description: 'Avec «U», la deuxième ligne portant le nom Teston est refusée :',
      constraints: { [nameField]: { required: false, unique: 'individual' } }, trials: [firstName, duplicateName],
    },
  ],
  uniqueNull: [{
    label: '«U» sur nom_officiel',
    constraints: { [nameField]: { required: false, unique: 'individual' } },
    trials: [firstName, duplicateName, missingName, speciesTrial('00999', null)],
  }],
  identifier: [{
    label: '«UID» sur nom_officiel',
    constraints: { [nameField]: { required: true, unique: 'individual' } },
    trials: [missingName, firstName, duplicateName],
  }],
}

const trainerTrials = [['Dupont', 'Thomas'], ['Dupont', 'Marie'], ['Martin', 'Thomas'], ['Dupont', 'Thomas']]
  .map(([nom, prenom]) => ({ nom, prenom }))
const compositeTests: Experiment[] = [
  {
    label: 'Sans unicité', description: 'Dans la table Dresseur, deux personnes peuvent partager un nom ou un prénom.',
    constraints: {}, trials: trainerTrials,
  },
  {
    label: 'Deux identifiants individuels «UID»',
    description: 'Avec deux «UID» distincts, ces répétitions sont refusées.',
    constraints: { 'Dresseur.nom': { required: true, unique: 'individual' }, 'Dresseur.prenom': { required: true, unique: 'individual' } },
    trials: trainerTrials,
  },
  {
    label: 'Un identifiant composite «UID-1»',
    description: 'Si les deux champs sont marqués «UID-1», chacun est obligatoire et seule la paire nom-prénom doit être unique.',
    constraints: { 'Dresseur.nom': { required: true, unique: 1 }, 'Dresseur.prenom': { required: true, unique: 1 } },
    trials: trainerTrials,
  },
]
const referenceTests: Experiment[] = [
  {
    label: '«FK» «M» sur fk_espece',
    constraints: { 'Individu.fk_espece': { required: true, unique: 'none' } },
    trials: [{ fk_espece: 1, fk_dresseur: null }, { fk_espece: null, fk_dresseur: 1 }],
  },
]

export function constraintDemonstration (demo: Demo) {
  const table: TableName = demo === 'composite' ? 'Dresseur' : demo === 'references' ? 'Individu' : 'Espece'
  const experiments = demo === 'composite' ? compositeTests : demo === 'references' ? referenceTests : speciesTests[demo]
  return experiments.map(({ label, description, constraints, trials }) => {
    const records = initialConstraintRecords()
    return {
      table,
      label,
      description,
      columns: Object.keys(trials[0]),
      results: trials.map(values => {
        const result = saveSimulatedRecord(table, recordInput(table, values), referenceTypes, records, undefined, constraints)
        return { values, accepted: result.success, error: result.success ? '' : [...new Set(Object.values(result.errors))].join(' ') }
      }),
    }
  })
}
