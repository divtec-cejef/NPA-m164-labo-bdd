import type { CellValue } from '@/domain/dataTypes'
import { pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import { recordsRespectKeys } from '@/domain/records'
import type { RecordsByTable, SimulatedRecord } from '@/domain/records'

export function isObject (value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function isCell (value: unknown): value is CellValue {
  return value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isSafeInteger(value) ||
    (isObject(value) && Object.keys(value).length === 1 && typeof value.numeric === 'string' &&
      /^-?\d+(?:\.\d+)?$/.test(value.numeric))
}

function isRow (value: unknown, table: TableName): value is SimulatedRecord {
  if (!isObject(value) || typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id < 1) return false
  const { values } = value
  return isObject(values) && Object.keys(values).length === pokemonModel[table].length &&
    pokemonModel[table].every(field => Object.hasOwn(values, field.name) && isCell(values[field.name]))
}

export function isSavedRecords (records: unknown): records is RecordsByTable {
  if (!isObject(records) || !tableNames.every(table => {
    const rows = records[table]
    return Array.isArray(rows) && rows.every(row => isRow(row, table)) &&
      new Set(rows.map(row => row.id)).size === rows.length
  })) return false
  return recordsRespectKeys(records as RecordsByTable)
}
