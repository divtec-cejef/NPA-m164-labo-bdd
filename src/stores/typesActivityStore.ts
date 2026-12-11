import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { affectedTables, assessTable } from '@/activities/types/assessment'
import type { TableAssessment } from '@/activities/types/assessment'
import { guidedSteps } from '@/activities/types/guided'
import { initialRecords } from '@/activities/types/scenario'
import { isIntegerType, typeParametersError } from '@/domain/dataTypes'
import type { DataType } from '@/domain/dataTypes'
import { fieldId, tableNames } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { buildRecord, referenceLost } from '@/domain/records'
import type { RecordInput } from '@/domain/records'
import { loadTypesWork, saveTypesWork } from '@/services/typesActivityStorage'
import type { TypesWork } from '@/services/typesActivityStorage'

function initialWork (): TypesWork {
  return { types: {}, records: initialRecords(), checked: [], guided: { step: 0, frame: 0, finished: false } }
}

export const useTypesActivityStore = defineStore('types-activity', () => {
  const restored = loadTypesWork()
  const work = ref(restored.work ?? initialWork())
  const readError = ref(restored.error ?? '')
  const writeError = ref(false)
  const guidedStep = computed(() => guidedSteps[work.value.guided.step])
  const guidedFrame = computed(() => guidedStep.value.frames[work.value.guided.frame])
  const guidedBlock = computed(() => {
    const types = work.value.types
    switch (guidedFrame.value.task) {
      case 'trainerKey': {
        const key = types['Dresseur.pk_dresseur']
        return key && isIntegerType(key.name) ? '' : 'Choisis un type entier pour pk_dresseur dans la table Dresseur.'
      }
      case 'trainerNames': {
        const names = [types['Dresseur.nom'], types['Dresseur.prenom']]
        return names.every(type => type?.name === 'VARCHAR' && !typeParametersError(type))
          ? ''
          : 'Choisis VARCHAR et indique une longueur valide pour nom et prenom.'
      }
      case 'trainerAge': {
        const age = types['Dresseur.age']
        return age && isIntegerType(age.name) ? '' : 'Choisis un type entier pour age dans la table Dresseur.'
      }
      case 'trainerForm':
        return work.value.guided.formInteracted ? '' : 'Saisis une valeur dans le formulaire Dresseur ou clique sur Enregistrer.'
      default: return ''
    }
  })
  const lastGuidedFrame = computed(() => work.value.guided.step === guidedSteps.length - 1 &&
    work.value.guided.frame === guidedStep.value.frames.length - 1)
  const assessments = computed<Partial<Record<TableName, TableAssessment>>>(() =>
    Object.fromEntries(work.value.checked.map(table => [table, assessTable(table, work.value.types)])),
  )
  const validatedTables = computed(() => tableNames.filter(table => {
    const assessment = assessments.value[table]
    return assessment && Object.values(assessment).every(feedback => feedback.level !== 'blocked')
  }))

  watch(work, value => {
    writeError.value = !saveTypesWork(value)
  }, { deep: true, flush: 'sync' })

  function setType (table: TableName, field: ModelField, type?: DataType) {
    const id = fieldId(table, field)
    const types = { ...work.value.types }
    if (type) types[id] = type
    else delete types[id]
    const invalidated = affectedTables(table, field)
    const checked = work.value.checked.filter(item => !invalidated.includes(item))
    work.value = { ...work.value, types, checked }
  }

  function checkTable (table: TableName) {
    if (!work.value.checked.includes(table)) work.value.checked.push(table)
  }

  function checkAllTables () {
    work.value.checked = [...tableNames]
  }

  function saveRecord (table: TableName, input: RecordInput, editedId?: number) {
    const { types, records } = work.value
    const edited = records[table].find(row => row.id === editedId)
    if (editedId !== undefined && !edited) return { success: false as const, errors: { record: 'Cet enregistrement n’existe plus.' } }

    const result = buildRecord(table, input, types, records, edited)
    if (result.success) {
      records[table] = edited
        ? records[table].map(row => row.id === editedId ? result.record : row)
        : [...records[table], result.record]
    }
    return result
  }

  function replaceRecords (table: TableName, replacement: TypesWork['records'][TableName]) {
    const reference = referenceLost(table, replacement, work.value.records)
    if (reference?.table === table) {
      return `Les données d’exemple de ${table} utilisent une clé absente de ${reference.target} (${reference.field.name}).`
    }
    if (reference) return `Une ligne de ${reference.table} utilise encore une clé de ${table} (${reference.field.name}).`
    work.value.records[table] = replacement
    return ''
  }

  function removeRecord (table: TableName, id: number) {
    return replaceRecords(table, work.value.records[table].filter(row => row.id !== id))
  }

  function resetRecords (table: TableName) {
    return replaceRecords(table, initialRecords()[table])
  }

  function restartGuided () {
    work.value.guided = { step: 0, frame: 0, finished: false }
  }

  function markGuidedFormInteraction () {
    if (guidedFrame.value.task === 'trainerForm') work.value.guided.formInteracted = true
  }

  function moveGuided (direction: -1 | 1) {
    if (direction === 1 && guidedBlock.value) return
    const { step, frame } = work.value.guided
    const nextFrame = frame + direction
    if (guidedStep.value.frames[nextFrame]) {
      work.value.guided.frame = nextFrame
      return
    }

    const nextStep = guidedSteps[step + direction]
    if (nextStep) {
      work.value.guided = {
        ...work.value.guided,
        step: step + direction,
        frame: direction === 1 ? 0 : nextStep.frames.length - 1,
        finished: false,
      }
    }
  }

  function finishGuided () {
    if (lastGuidedFrame.value && validatedTables.value.length > 0) work.value.guided.finished = true
  }

  function reset () {
    readError.value = ''
    work.value = initialWork()
  }

  return {
    work, readError, writeError, assessments, validatedTables, guidedStep, guidedFrame, guidedBlock, lastGuidedFrame,
    setType, checkTable, checkAllTables,
    saveRecord, removeRecord, resetRecords, restartGuided, markGuidedFormInteraction, moveGuided, finishGuided, reset,
  }
})
