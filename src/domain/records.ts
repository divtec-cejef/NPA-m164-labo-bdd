import { cellKey, formatType, parseInput, typeParametersError, valueError } from './dataTypes'
import type { CellValue, DataType } from './dataTypes'
import { fieldId, pokemonModel, primaryField, relationships, tableNames } from './pokemonModel'
import type { ModelField, TableName } from './pokemonModel'

export type ModelTypes = Record<string, DataType>
export interface SimulatedRecord {
  id: number
  values: Record<string, CellValue>
}

export type RecordsByTable = Record<TableName, SimulatedRecord[]>

export interface FieldInput {
  raw: string
  isNull: boolean
}
export type RecordInput = Record<string, FieldInput>

export function keyTypesMatch (type?: DataType, target?: DataType) {
  return Boolean(type && target && !typeParametersError(type) && !typeParametersError(target)
    && formatType(type) === formatType(target))
}

export function sameValue (first: CellValue, second: CellValue) {
  return cellKey(first) === cellKey(second)
}

export function referenceOptions (records: RecordsByTable, table: TableName) {
  const primary = primaryField(table)!
  return records[table].map(record => {
    const value = record.values[primary.name]
    const name = record.values['nom_officiel'] ?? record.values['nom']
    const firstName = record.values['prenom']
    const label = [firstName, name].filter(part => typeof part === 'string' && part).join(' ')
    return { key: cellKey(value), value, label }
  })
}

function fieldValueError (
  table: TableName, field: ModelField, value: CellValue, types: ModelTypes, records: RecordsByTable,
) {
  if ((field.key === 'PK' || field.key === 'PFK') && value === null) return 'Une clé primaire exige une valeur.'
  const chosen = types[fieldId(table, field)]
  if (chosen && !typeParametersError(chosen)) {
    const error = valueError(chosen, value)
    if (error) return error
  }
  if (field.reference && value !== null) {
    const primary = primaryField(field.reference)!
    const target = types[fieldId(field.reference, primary)]
    if (chosen && target && !typeParametersError(chosen) && !typeParametersError(target) && !keyTypesMatch(chosen, target)) {
      return `Le type diffère de ${field.reference}.${primary.name}.`
    }
    if (!referenceOptions(records, field.reference).some(option => sameValue(option.value, value))) {
      return `La clé n’existe pas dans ${field.reference}.`
    }
  }
  return ''
}

export function recordErrors (table: TableName, record: SimulatedRecord, types: ModelTypes, records: RecordsByTable) {
  const errors: Record<string, string> = {}
  for (const field of pokemonModel[table]) {
    const error = fieldValueError(table, field, record.values[field.name], types, records)
    if (error) errors[field.name] = error
  }
  return errors
}

export function tableHasCompleteTypes (table: TableName, types: ModelTypes) {
  return pokemonModel[table].every(field => !typeParametersError(types[fieldId(table, field)]))
}

type SaveResult = { success: true, record: SimulatedRecord } | { success: false, errors: Record<string, string> }

export function buildRecord (
  table: TableName, input: RecordInput, types: ModelTypes, records: RecordsByTable, edited?: SimulatedRecord,
): SaveResult {
  const id = edited?.id ?? Math.max(0, ...records[table].map(row => row.id)) + 1
  const values: SimulatedRecord['values'] = {}
  const errors: Record<string, string> = {}
  for (const field of pokemonModel[table]) {
    const type = types[fieldId(table, field)]
    const configError = typeParametersError(type)
    if (configError || !type) {
      errors[field.name] = configError
      continue
    }

    const entry = input[field.name]
    let value: CellValue = null
    let error = ''
    if (field.key === 'PK') {
      const result = edited ? { value: edited.values[field.name], error: '' } : parseInput(type, String(id))
      value = result.value
      error = result.error && `Identifiant généré ${id}. ${result.error}`
    } else if (field.reference) {
      if (!entry?.isNull && entry?.raw) {
        const match = referenceOptions(records, field.reference).find(option => option.key === entry.raw)
        if (!match) error = 'Choisis un enregistrement existant.'
        else value = match.value
        if (!keyTypesMatch(type, types[fieldId(field.reference, primaryField(field.reference)!)])) {
          error ||= `Configure un type compatible pour la clé de ${field.reference}.`
        }
      }
    } else if (entry && !entry.isNull) {
      const parsed = parseInput(type, entry.raw)
      value = parsed.value
      error = parsed.error
    }
    values[field.name] = value
    error ||= fieldValueError(table, field, value, types, records)
    if (error) errors[field.name] = error
  }

  if (Object.keys(errors).length) return { success: false, errors }
  const keys = pokemonModel[table].filter(field => field.key === 'PK' || field.key === 'PFK')
  if (records[table].some(row => row.id !== edited?.id && keys.every(field => sameValue(row.values[field.name], values[field.name])))) {
    for (const field of keys) {
      errors[field.name] = keys.length > 1 ? 'Cette combinaison de clés existe déjà.' : 'Cette clé existe déjà.'
    }
    return { success: false, errors }
  }
  return { success: true, record: { id, values } }
}

export function referenceLost (table: TableName, replacement: SimulatedRecord[], records: RecordsByTable) {
  const next = { ...records, [table]: replacement }
  return relationships.find(({ table: source, field, target, primary }) =>
    (source === table || target === table) && next[source].some(row => {
      const value = row.values[field.name]
      return value !== null && !next[target].some(item => sameValue(item.values[primary.name], value))
    }),
  )
}

export function recordsRespectKeys (records: RecordsByTable) {
  for (const table of tableNames) {
    const keys = pokemonModel[table].filter(field => field.key === 'PK' || field.key === 'PFK')
    const values = records[table].map(row => JSON.stringify(keys.map(field => cellKey(row.values[field.name]))))
    if (new Set(values).size !== values.length || records[table].some(row => keys.some(field => row.values[field.name] === null))) {
      return false
    }
    if (referenceLost(table, records[table], records)) return false
  }
  return true
}
