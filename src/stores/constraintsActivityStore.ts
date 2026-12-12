import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { assessConstraints } from '@/activities/constraints/assessment'
import { guidedConstraintSteps } from '@/activities/constraints/guided'
import { initialRecords } from '@/activities/pokemonRecords'
import { canEditConstraint, constraintLabel, isFieldConstraint, referenceTypes } from '@/domain/constraints'
import type { FieldConstraint } from '@/domain/constraints'
import { fieldId, tableNames } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { replaceSimulatedRecords, restoreExampleRecords, saveSimulatedRecord } from '@/domain/records'
import type { RecordInput } from '@/domain/records'
import { loadConstraintsWork, saveConstraintsWork } from '@/services/constraintsActivityStorage'
import type { ConstraintsWork } from '@/services/constraintsActivityStorage'

function initialProgress () {
  return { step: 0, frame: 0, finished: false }
}

function initialWork (): ConstraintsWork {
  return { constraints: {}, records: initialRecords(), checked: [], guided: initialProgress() }
}

export const useConstraintsActivityStore = defineStore('constraints-activity', () => {
  const restored = loadConstraintsWork()
  const work = ref(restored.work ?? initialWork())
  const readError = ref(restored.error ?? '')
  const writeError = ref(false)

  const assessments = computed(() => Object.fromEntries(work.value.checked.map(table =>
    [table, assessConstraints(table, work.value.constraints)],
  )))
  const validatedTables = computed(() => work.value.checked.filter(table =>
    Object.values(assessments.value[table]).every(feedback => feedback.level === 'adapted'),
  ))
  const guidedStep = computed(() => guidedConstraintSteps[work.value.guided.step])
  const guidedFrame = computed(() => guidedStep.value.frames[work.value.guided.frame])
  const lastGuidedFrame = computed(() => work.value.guided.step === guidedConstraintSteps.length - 1 &&
    work.value.guided.frame === guidedStep.value.frames.length - 1)

  watch(work, value => {
    writeError.value = !saveConstraintsWork(value)
  }, { deep: true, flush: 'sync' })

  function setConstraint (table: TableName, field: ModelField, constraint: FieldConstraint) {
    if (!canEditConstraint(field) || !isFieldConstraint(constraint)) return
    const id = fieldId(table, field)
    const label = constraintLabel(constraint)
    if (constraintLabel(work.value.constraints[id]) === label) return
    const constraints = { ...work.value.constraints }
    if (label) constraints[id] = constraint
    else delete constraints[id]
    work.value = { ...work.value, constraints, checked: work.value.checked.filter(item => item !== table) }
  }

  function checkTable (table: TableName) {
    if (!work.value.checked.includes(table)) work.value.checked.push(table)
  }

  function checkAllTables () {
    work.value.checked = [...tableNames]
  }

  function saveRecord (table: TableName, input: RecordInput, editedId?: number) {
    return saveSimulatedRecord(table, input, referenceTypes, work.value.records, editedId, work.value.constraints)
  }

  function removeRecord (table: TableName, id: number) {
    const records = work.value.records
    return replaceSimulatedRecords(table, records[table].filter(row => row.id !== id), records)
  }

  function resetRecords (scope: TableName | 'all') {
    const examples = initialRecords()
    if (scope === 'all') {
      work.value.records = examples
      return ''
    }
    const result = restoreExampleRecords(scope, examples, work.value.records)
    if (!result.records) return result.error
    work.value.records = result.records
    return ''
  }

  function moveGuided (direction: -1 | 1) {
    const { step, frame } = work.value.guided
    if (guidedStep.value.frames[frame + direction]) {
      work.value.guided.frame = frame + direction
    } else {
      const nextStep = guidedConstraintSteps[step + direction]
      if (nextStep) work.value.guided = { step: step + direction, frame: direction === 1 ? 0 : nextStep.frames.length - 1, finished: false }
    }
  }

  function restartGuided () {
    work.value.guided = initialProgress()
  }

  function finishGuided () {
    if (lastGuidedFrame.value) work.value.guided.finished = true
  }

  function reset () {
    readError.value = ''
    work.value = initialWork()
  }

  return {
    work, readError, writeError, assessments, validatedTables, guidedStep, guidedFrame, lastGuidedFrame,
    setConstraint, checkTable, checkAllTables, saveRecord, removeRecord, resetRecords, moveGuided, restartGuided, finishGuided, reset,
  }
})
