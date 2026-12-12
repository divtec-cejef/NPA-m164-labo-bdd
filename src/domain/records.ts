import { cellKey, formatType, isIntegerType, parseInput, typeParametersError, valueError } from './dataTypes'
import type { CellValue, DataType } from './dataTypes'
import { constraintErrors } from './constraints'
import type { ModelConstraints } from './constraints'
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

export function foreignKeyTypeError (table: TableName, field: ModelField, types: ModelTypes) {
  if (!field.reference) return ''
  const primary = primaryField(field.reference)!
  const chosen = types[fieldId(table, field)]
  const target = types[fieldId(field.reference, primary)]
  if (typeParametersError(chosen) || typeParametersError(target)) return ''
  return formatType(chosen) === formatType(target)
    ? ''
    : `Vérifie que cette clé et ${field.reference}.${primary.name} ont le même type.`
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
    const matchingError = foreignKeyTypeError(table, field, types)
    if (matchingError) return matchingError
    if (!referenceOptions(records, field.reference).some(option => sameValue(option.value, value))) {
      return `La clé n’existe pas dans ${field.reference}.`
    }
  }
  return ''
}

export function recordErrors (
  table: TableName, record: SimulatedRecord, types: ModelTypes, records: RecordsByTable, constraints?: ModelConstraints,
) {
  const errors: Record<string, string> = {}
  for (const field of pokemonModel[table]) {
    const error = fieldValueError(table, field, record.values[field.name], types, records)
    if (error) errors[field.name] = error
  }
  return constraints ? { ...constraintErrors(table, record, records[table], constraints), ...errors } : errors
}

export function tableHasCompleteTypes (table: TableName, types: ModelTypes) {
  return pokemonModel[table].every(field => !typeParametersError(types[fieldId(table, field)]))
}

export type SaveResult = { success: true, record: SimulatedRecord } | { success: false, errors: Record<string, string> }

export function buildRecord (
  table: TableName, input: RecordInput, types: ModelTypes, records: RecordsByTable, edited?: SimulatedRecord, constraints?: ModelConstraints,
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
      }
    } else if (entry && !entry.isNull) {
      const emptyNumber = constraints && entry.raw === '' && (isIntegerType(type.name) || type.name === 'NUMERIC')
      if (!emptyNumber) {
        const parsed = parseInput(type, entry.raw)
        value = parsed.value
        error = parsed.error
      }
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
  const record = { id, values }
  const violations = constraints ? constraintErrors(table, record, records[table], constraints) : {}
  if (Object.keys(violations).length) return { success: false, errors: violations }
  return { success: true, record }
}

export function saveSimulatedRecord (
  table: TableName, input: RecordInput, types: ModelTypes, records: RecordsByTable, editedId?: number, constraints?: ModelConstraints,
): SaveResult {
  const edited = records[table].find(row => row.id === editedId)
  if (editedId !== undefined && !edited) return { success: false, errors: { record: 'Cet enregistrement n’existe plus.' } }
  const result = buildRecord(table, input, types, records, edited, constraints)
  if (result.success) {
    records[table] = edited
      ? records[table].map(row => row.id === editedId ? result.record : row)
      : [...records[table], result.record]
  }
  return result
}

export function replaceSimulatedRecords (table: TableName, replacement: SimulatedRecord[], records: RecordsByTable) {
  const reference = referenceLost(table, replacement, records)
  if (reference?.table === table) {
    return `Les données d’exemple de ${table} utilisent une clé absente de ${reference.target} (${reference.field.name}).`
  }
  if (reference) return `Une ligne de ${reference.table} utilise encore une clé de ${table} (${reference.field.name}).`
  records[table] = replacement
  return ''
}

export function restoreExampleRecords (table: TableName, examples: RecordsByTable, records: RecordsByTable) {
  const next = { ...records, [table]: examples[table] }
  const pending: [TableName, SimulatedRecord[]][] = [[table, next[table]]]

  // Ajouter uniquement les lignes d’exemple nécessaires aux références sortantes.
  for (const [source, rows] of pending) {
    for (const { field, target, primary } of relationships.filter(link => link.table === source)) {
      for (const row of rows) {
        const value = row.values[field.name]
        if (value === null || next[target].some(item => sameValue(item.values[primary.name], value))) continue
        const example = examples[target].find(item => sameValue(item.values[primary.name], value))
        if (!example) return { error: `La référence de ${source} vers ${target} est absente (${field.name}).` }
        // L’identifiant interne est distinct de la PK et peut déjà appartenir à une autre ligne.
        const id = next[target].some(item => item.id === example.id)
          ? Math.max(...next[target].map(item => item.id)) + 1
          : example.id
        const restored = { ...example, id }
        next[target] = [...next[target], restored]
        pending.push([target, [restored]])
      }
    }
  }

  const reference = referenceLost(table, next[table], next)
  if (reference) {
    return { error: `Une ligne de ${reference.table} utilise encore une clé de ${table} (${reference.field.name}). Tu peux réinitialiser toutes les tables ensemble.` }
  }
  return { records: next }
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
