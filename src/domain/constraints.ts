import { cellKey } from './dataTypes'
import { fieldId, pokemonModel, tableNames } from './pokemonModel'
import type { ModelField, TableName } from './pokemonModel'
import type { ModelTypes, SimulatedRecord } from './records'

export interface FieldConstraint {
  required: boolean
  unique: 'none' | 'individual' | number
}

export type ModelConstraints = Record<string, FieldConstraint>

export const noConstraint: FieldConstraint = { required: false, unique: 'none' }

export function canEditConstraint (field: ModelField) {
  return field.key !== 'PK' && field.key !== 'PFK'
}

export function constraintLabel ({ required, unique } = noConstraint) {
  if (unique === 'none') return required ? 'M' : ''
  const label = required ? 'UID' : 'U'
  return unique === 'individual' ? label : `${label}-${unique}`
}

export function uniqueGroups (table: TableName, constraints: ModelConstraints) {
  const groups = new Map<number, string[]>()
  for (const field of pokemonModel[table]) {
    const group = constraints[fieldId(table, field)]?.unique
    if (typeof group === 'number') {
      const members = groups.get(group) ?? []
      members.push(field.name)
      groups.set(group, members)
    }
  }
  return groups
}

export function isFieldConstraint (value: unknown): value is FieldConstraint {
  if (!value || typeof value !== 'object' || !('required' in value) || !('unique' in value)) return false
  const { required, unique } = value
  return typeof required === 'boolean' && (unique === 'none' || unique === 'individual' ||
    (typeof unique === 'number' && Number.isSafeInteger(unique) && unique > 0))
}

export const referenceTypes: ModelTypes = Object.fromEntries(tableNames.flatMap(table =>
  pokemonModel[table].map(field => [fieldId(table, field), field.type]),
))

export const referenceConstraints: ModelConstraints = Object.fromEntries(tableNames.flatMap(table =>
  pokemonModel[table].flatMap(field => {
    const label = field.constraints?.[0]
    if (!label) return []
    const group = label.split('-')[1]
    return [[fieldId(table, field), {
      required: true,
      unique: group ? Number(group) : label === 'UID' ? 'individual' : 'none',
    }]]
  }),
))

export function constraintErrors (
  table: TableName, record: SimulatedRecord, others: readonly SimulatedRecord[], constraints: ModelConstraints,
) {
  const errors: Record<string, string> = {}
  const peers = others.filter(other => other.id !== record.id)

  // MySQL accepte plusieurs NULL dans un index UNIQUE, y compris si l’un des champs d’une combinaison est NULL.
  function duplicate (members: string[]) {
    return members.every(name => record.values[name] !== null) && peers.some(other =>
      members.every(name => cellKey(other.values[name]) === cellKey(record.values[name])),
    )
  }

  for (const field of pokemonModel[table]) {
    const { required, unique } = constraints[fieldId(table, field)] ?? noConstraint
    if (required && record.values[field.name] === null) errors[field.name] = 'Ce champ est obligatoire. Renseigne une valeur.'
    else if (unique === 'individual' && duplicate([field.name])) errors[field.name] = 'Cette valeur existe déjà.'
  }
  for (const [group, members] of uniqueGroups(table, constraints)) {
    if (members.length > 1 && duplicate(members)) {
      for (const name of members) errors[name] = `Cette combinaison existe déjà dans le groupe ${group}.`
    }
  }
  return errors
}
