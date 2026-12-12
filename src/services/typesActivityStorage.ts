import { guidedSteps } from '@/activities/types/guided'
import { refreshUnmodifiedIndividuals } from '@/activities/pokemonRecords'
import { typeNames } from '@/domain/dataTypes'
import type { DataType } from '@/domain/dataTypes'
import { fieldId, pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import type { ModelTypes, RecordsByTable } from '@/domain/records'
import { isObject, isSavedRecords } from './savedRecords'

const STORAGE_KEY = 'labo:activity:4.1'
const VERSION = 3

// Correspondance des vues renumérotées dans les sauvegardes de la version 1.
const legacyFrames: Partial<Record<number, readonly number[]>> = {
  1: [0, 0, 1, 1, 2, 3],
  2: [0, 0, 0],
  3: [0, 1, 1],
  4: [0, 1, 2, 2],
  5: [0, 0, 1],
}

export interface TypesWork {
  types: ModelTypes
  records: RecordsByTable
  checked: TableName[]
  guided: { step: number, frame: number, formInteracted?: boolean, finished?: boolean }
}

function isDataType (value: unknown): value is DataType {
  if (!isObject(value) || !typeNames.some(name => name === value.name)) return false
  return Object.keys(value).every(key => key === 'name' ||
    (['length', 'precision', 'scale'].includes(key) && Number.isFinite(value[key])))
}

function readGuidedProgress (guided: unknown, legacy: boolean): TypesWork['guided'] | undefined {
  if (!isObject(guided) || typeof guided.step !== 'number' || !Number.isInteger(guided.step)) return
  // L’ancienne étape 8 est maintenant incluse dans l’étape 7.
  const mergingFinalStep = guided.step === guidedSteps.length
  const stepIndex = mergingFinalStep ? guided.step - 1 : guided.step
  const step = guidedSteps[stepIndex]
  if (!step || (guided.finished !== undefined && typeof guided.finished !== 'boolean') ||
    (guided.formInteracted !== undefined && typeof guided.formInteracted !== 'boolean')) return
  // Les anciennes sauvegardes indiquaient seulement si l’explication de l’étape avait été révélée.
  const savedFrame = legacy && guided.frame === undefined && typeof guided.revealed === 'boolean'
    ? Math.min(Number(guided.revealed), step.frames.length - 1)
    : guided.frame
  if (typeof savedFrame !== 'number' || !Number.isInteger(savedFrame) || savedFrame < 0) return
  const mapping = legacy ? legacyFrames[guided.step] : undefined
  if (mergingFinalStep && savedFrame > 1) return
  const frame = mergingFinalStep ? 0 : mapping ? mapping[savedFrame] : savedFrame
  if (frame === undefined || frame >= step.frames.length) return
  return { step: stepIndex, frame, formInteracted: guided.formInteracted, finished: guided.finished }
}

function isWork (value: unknown): value is Omit<TypesWork, 'guided'> & { guided: unknown } {
  if (!isObject(value)) return false
  const { types, records, checked } = value
  if (!isObject(types) || !isObject(records) || !Array.isArray(checked)) return false
  const validFields = tableNames.flatMap(table => pokemonModel[table].map(field => fieldId(table, field)))
  if (!Object.entries(types).every(([key, type]) => validFields.includes(key) && isDataType(type))) return false
  if (!checked.every(table => tableNames.includes(table))) return false
  return isSavedRecords(records)
}

export function loadTypesWork (): { work?: TypesWork, error?: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === null) return {}
    const parsed: unknown = JSON.parse(stored)
    if (isObject(parsed) && (parsed.version === 1 || parsed.version === 2 || parsed.version === VERSION) && isWork(parsed.work)) {
      const guided = readGuidedProgress(parsed.work.guided, parsed.version === 1)
      if (guided) {
        const records = parsed.version < VERSION ? refreshUnmodifiedIndividuals(parsed.work.records) : parsed.work.records
        return { work: { ...parsed.work, records, guided } }
      }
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
