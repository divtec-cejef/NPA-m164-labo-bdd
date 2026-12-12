import { guidedConstraintSteps } from '@/activities/constraints/guided'
import { refreshUnmodifiedIndividuals } from '@/activities/pokemonRecords'
import { canEditConstraint, isFieldConstraint } from '@/domain/constraints'
import type { ModelConstraints } from '@/domain/constraints'
import { fieldId, pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import type { RecordsByTable } from '@/domain/records'
import { isObject, isSavedRecords } from './savedRecords'

const storageKey = 'labo:activity:4.2'
const version = 5
// Rapproche les vues regroupées du tutoriel sans modifier le modèle ni les données sauvegardées.
const legacyFrames = [[0, 0, 1, 1], [0, 0], [0, 0], [0, 0], [0, 0, 0], [0, 2, 2], [0], [0]]
const editableFields = new Set(tableNames.flatMap(table =>
  pokemonModel[table].filter(canEditConstraint).map(field => fieldId(table, field)),
))

export interface ConstraintsWork {
  constraints: ModelConstraints
  records: RecordsByTable
  checked: TableName[]
  guided: { step: number, frame: number, finished: boolean }
}

function isWork (work: unknown): work is Omit<ConstraintsWork, 'guided'> & { guided: unknown } {
  if (!isObject(work)) return false
  const { constraints, records, checked } = work
  if (!isObject(constraints) || !Object.entries(constraints).every(([field, value]) =>
    editableFields.has(field) && isFieldConstraint(value),
  )) return false
  return isSavedRecords(records) && Array.isArray(checked) && checked.every(table => tableNames.includes(table)) &&
    new Set(checked).size === checked.length
}

function readGuidedProgress (guided: unknown, savedVersion: number): ConstraintsWork['guided'] | undefined {
  if (!isObject(guided) || typeof guided.finished !== 'boolean' ||
    typeof guided.step !== 'number' || !Number.isInteger(guided.step) ||
    typeof guided.frame !== 'number' || !Number.isInteger(guided.frame)) return
  const { finished } = guided
  const step = savedVersion < 4 && guided.step === 7 ? 6 : guided.step
  let frame: number | undefined = guided.frame
  if (savedVersion === 1) frame = legacyFrames[guided.step]?.[frame]
  if (savedVersion === 3 && step === 0 && frame === 0) frame = 1
  if (frame === undefined || !guidedConstraintSteps[step]?.frames[frame]) return
  return { step, frame, finished }
}

export function loadConstraintsWork (): { work?: ConstraintsWork, error?: string } {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === null) return {}
    const parsed: unknown = JSON.parse(stored)
    if (isObject(parsed) && typeof parsed.version === 'number' && Number.isInteger(parsed.version) &&
      parsed.version >= 1 && parsed.version <= version && isWork(parsed.work)) {
      const guided = readGuidedProgress(parsed.work.guided, parsed.version)
      if (guided) {
        const records = parsed.version < version ? refreshUnmodifiedIndividuals(parsed.work.records) : parsed.work.records
        return { work: { ...parsed.work, records, guided } }
      }
    }
    return { error: 'Le travail sauvegardé est incompatible. Le scénario initial a été chargé.' }
  } catch {
    return { error: 'Impossible de relire le travail sauvegardé. Le scénario initial a été chargé.' }
  }
}

export function saveConstraintsWork (work: ConstraintsWork) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ version, work }))
    return true
  } catch {
    return false
  }
}
