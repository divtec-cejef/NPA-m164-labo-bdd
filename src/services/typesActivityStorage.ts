import { guidedSteps } from '@/activities/types/guided'
import { typeNames } from '@/domain/dataTypes'
import type { CellValue, DataType } from '@/domain/dataTypes'
import { fieldId, pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import { recordsRespectKeys } from '@/domain/records'
import type { ModelTypes, RecordsByTable, SimulatedRecord } from '@/domain/records'

const STORAGE_KEY = 'labo:activity:4.1'
const VERSION = 1

export interface TypesWork {
  types: ModelTypes
  records: RecordsByTable
  checked: TableName[]
  guided: { step: number, frame: number, formInteracted?: boolean, finished?: boolean }
}

function isObject (value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function isDataType (value: unknown): value is DataType {
  if (!isObject(value) || !typeNames.some(name => name === value.name)) return false
  return Object.keys(value).every(key => key === 'name' ||
    (['length', 'precision', 'scale'].includes(key) && Number.isFinite(value[key])))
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

function readGuidedProgress (guided: unknown): TypesWork['guided'] | undefined {
  if (!isObject(guided) || typeof guided.step !== 'number' || !Number.isInteger(guided.step)) return
  const step = guidedSteps[guided.step]
  if (!step || (guided.finished !== undefined && typeof guided.finished !== 'boolean') ||
    (guided.formInteracted !== undefined && typeof guided.formInteracted !== 'boolean')) return
  // Les anciennes sauvegardes indiquaient seulement si l’explication de l’étape avait été révélée.
  const frame = guided.frame === undefined && typeof guided.revealed === 'boolean'
    ? Math.min(Number(guided.revealed), step.frames.length - 1)
    : guided.frame
  // Ces trois étapes ont été raccourcies. Les anciennes vues restent restaurables.
  const previousFrameCounts: Partial<Record<number, number>> = { 2: 3, 3: 3, 4: 4 }
  const compatibleCount = Math.max(previousFrameCounts[guided.step] ?? 0, step.frames.length)
  if (typeof frame !== 'number' || !Number.isInteger(frame) || frame < 0 || frame >= compatibleCount) return
  return { step: guided.step, frame: Math.min(frame, step.frames.length - 1), formInteracted: guided.formInteracted, finished: guided.finished }
}

function isWork (value: unknown): value is Omit<TypesWork, 'guided'> & { guided: unknown } {
  if (!isObject(value)) return false
  const { types, records, checked } = value
  if (!isObject(types) || !isObject(records) || !Array.isArray(checked)) return false
  const validFields = tableNames.flatMap(table => pokemonModel[table].map(field => fieldId(table, field)))
  if (!Object.entries(types).every(([key, type]) => validFields.includes(key) && isDataType(type))) return false
  if (!checked.every(table => tableNames.includes(table))) return false
  if (!tableNames.every(table => {
    const rows = records[table]
    return Array.isArray(rows) && rows.every(row => isRow(row, table)) &&
      new Set(rows.map(row => row.id)).size === rows.length
  })) return false
  return recordsRespectKeys(records as RecordsByTable)
}

export function loadTypesWork (): { work?: TypesWork, error?: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === null) return {}
    const parsed: unknown = JSON.parse(stored)
    if (isObject(parsed) && parsed.version === VERSION && isWork(parsed.work)) {
      const guided = readGuidedProgress(parsed.work.guided)
      if (guided) return { work: { ...parsed.work, guided } }
    }
    return { error: 'Le travail sauvegardé est incompatible. Le scénario initial a été chargé.' }
  } catch {
    return { error: 'Impossible de relire le travail sauvegardé. Le scénario initial a été chargé.' }
  }
}

export function saveTypesWork (work: TypesWork): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, work }))
    return true
  } catch {
    return false
  }
}
