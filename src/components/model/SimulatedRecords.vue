<template>
  <section class="record-section" :aria-label="`Expérimentation · ${table}`">
    <form class="record-card" :class="{ 'guide-focus': guideTarget === 'form' }" novalidate @input="noteInput" @submit.prevent="save">
      <header class="record-heading">
        <div>
          <p class="context-label">{{ table }}</p>
          <h2>{{ editing ? 'Modifier un enregistrement' : 'Formulaire d’application' }}</h2>
        </div>
        <v-icon icon="mdi-form-textbox" color="primary" />
      </header>
      <p class="form-note">
        Comme dans une application, cliquer sur <strong>Enregistrer</strong> envoie les valeurs du formulaire à la base de données.
      </p>
      <p v-if="!ready" id="form-readiness" class="form-note">Définis un type complet pour chaque champ de cette table afin d’activer l’enregistrement.</p>
      <p v-else class="form-note">Les valeurs sont vérifiées selon les types choisis. La base de données génère automatiquement les identifiants simples.</p>
      <p v-if="constraints" class="form-note">* Champ obligatoire. Pour du texte, coche NULL pour indiquer une absence. Un texte vide est une chaîne vide. Une saisie numérique vide correspond à NULL.</p>
      <div class="record-fields">
        <div v-for="field in fields" :key="field.name" class="record-field">
          <label :for="`record-${field.name}`">
            <span>{{ field.name }}{{ constraints && required(field) ? ' *' : '' }}</span> <code>{{ formatType(types[fieldId(table, field)]) }}</code>
          </label>
          <div v-if="field.key === 'PK'" :id="`record-${field.name}`" class="generated-value">
            {{ editing ? formatCell(editing.values[field.name]) : 'Généré à l’enregistrement' }}
          </div>
          <select
            v-else-if="field.reference"
            :id="`record-${field.name}`"
            v-model="input[field.name].raw"
            :aria-invalid="!!errors[field.name]" :aria-required="constraints ? required(field) : undefined"
          >
            <option value="" :disabled="!!constraints && required(field)">{{ field.key === 'PFK' || (constraints && required(field)) ? 'Choisir une référence' : 'NULL · aucune référence' }}</option>
            <option v-if="missingOption(field)" :value="input[field.name].raw" disabled>Référence indisponible</option>
            <option v-for="option in options(field)" :key="option.key" :value="option.key">
              {{ formatCell(option.value) }}{{ option.label ? ` · ${option.label}` : '' }}
            </option>
          </select>
          <template v-else>
            <select
              v-if="types[fieldId(table, field)]?.name === 'BOOLEAN'"
              :id="`record-${field.name}`" v-model="input[field.name].raw"
              :disabled="input[field.name].isNull" :aria-invalid="!!errors[field.name]"
            >
              <option value="" disabled>Choisir</option>
              <option value="true">Vrai</option>
              <option value="false">Faux</option>
            </select>
            <input
              v-else :id="`record-${field.name}`" v-model="input[field.name].raw"
              :type="editorInputType(types[fieldId(table, field)])"
              :inputmode="editorInputMode(types[fieldId(table, field)])"
              :placeholder="types[fieldId(table, field)] ? undefined : 'Type à définir'"
              :disabled="input[field.name].isNull || !types[fieldId(table, field)]"
              :aria-required="constraints ? required(field) : undefined"
              :aria-invalid="!!errors[field.name]"
            >
            <label class="null-choice">
              <input v-model="input[field.name].isNull" type="checkbox"> NULL
            </label>
          </template>
          <small v-if="errors[field.name]" class="field-error" role="alert">{{ errors[field.name] }}</small>
        </div>
      </div>
      <p v-if="errors.record" class="field-error" role="alert">{{ errors.record }}</p>
      <div class="record-actions">
        <v-btn color="primary" type="submit" :disabled="!ready" prepend-icon="mdi-content-save-outline">Enregistrer</v-btn>
        <v-btn v-if="editing" variant="text" @click="startNew">Annuler la modification</v-btn>
      </div>
    </form>

    <section class="record-card" :class="{ 'guide-focus': guideTarget === 'records' }">
      <header class="record-heading">
        <div>
          <p class="context-label">{{ records[table].length }} enregistrement(s)</p>
          <h2>Données enregistrées en base de données</h2>
        </div>
        <v-btn variant="text" prepend-icon="mdi-restore" size="small" @click="confirmAction = { kind: 'reset' }">
          Réinitialiser les données
        </v-btn>
      </header>
      <v-alert v-if="message" class="mt-3" :type="operationFailed ? 'error' : 'success'" variant="tonal" density="compact" :role="operationFailed ? 'alert' : 'status'">
        {{ message }}
      </v-alert>
      <p v-if="!records[table].length" class="form-note">Aucun enregistrement dans cette table.</p>
      <p v-if="constraints && displayedRows.some(row => Object.keys(row.errors).length)" class="form-note field-error" role="status">
        Des données sont incompatibles avec le modèle courant. Les valeurs sont conservées et les champs concernés sont signalés.
      </p>
      <v-table v-if="records[table].length" density="compact" class="records-table">
        <caption class="sr-only">Enregistrements de {{ table }}</caption>
        <thead>
          <tr>
            <th v-for="field in fields" :key="field.name" scope="col">{{ field.name }}</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in displayedRows" :key="row.id" :class="{ 'editing-row': editing?.id === row.id }">
            <td v-for="field in fields" :key="field.name">
              <span :class="{ 'null-value': row.values[field.name] === null }">{{ formatCell(row.values[field.name]) }}</span>
              <small v-if="row.errors[field.name]" class="field-error cell-error">{{ row.errors[field.name] }}</small>
            </td>
            <td class="row-actions">
              <v-btn icon="mdi-pencil-outline" variant="text" size="small" :aria-label="`Modifier l’enregistrement ${row.id}`" @click="startEdit(row)" />
              <v-btn icon="mdi-delete-outline" variant="text" size="small" :aria-label="`Supprimer l’enregistrement ${row.id}`" @click="confirmAction = { kind: 'delete', id: row.id }" />
            </td>
          </tr>
        </tbody>
      </v-table>
    </section>

    <v-dialog :model-value="!!confirmAction" aria-labelledby="record-dialog-title" max-width="440" @update:model-value="!$event && (confirmAction = undefined)">
      <v-card v-if="confirmAction">
        <v-card-title id="record-dialog-title">{{ confirmAction.kind === 'delete' ? 'Supprimer cet enregistrement ?' : 'Réinitialiser les données ?' }}</v-card-title>
        <v-card-text v-if="confirmAction.kind === 'reset'">
          <p>Tu peux remplacer les enregistrements de {{ table }} par les exemples. Les lignes manquantes dont ils ont besoin seront ajoutées dans les tables liées.</p>
          <p class="mt-2">Pour retrouver un jeu de données complet, tu peux aussi remplacer les enregistrements des six tables. Les choix de modélisation et la progression sont conservés.</p>
        </v-card-text>
        <v-card-actions class="flex-wrap">
          <v-spacer />
          <v-btn type="button" @click="confirmAction = undefined">Annuler</v-btn>
          <template v-if="confirmAction.kind === 'reset'">
            <v-btn type="button" color="error" @click="confirmReset(table)">Réinitialiser cette table</v-btn>
            <v-btn type="button" color="error" @click="confirmReset('all')">Réinitialiser les six tables</v-btn>
          </template>
          <v-btn v-else type="button" color="error" @click="confirmDelete">Confirmer</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { ModelConstraints } from '@/domain/constraints'
import { cellKey, editorInputMode, editorInputType, formatCell, formatType, inputValue } from '@/domain/dataTypes'
import { fieldId, pokemonModel, primaryField } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { recordErrors, referenceOptions, tableHasCompleteTypes } from '@/domain/records'
import type { ModelTypes, RecordInput, RecordsByTable, SaveResult, SimulatedRecord } from '@/domain/records'

const props = defineProps<{
  table: TableName
  guideTarget?: 'form' | 'records'
  types: ModelTypes
  records: RecordsByTable
  constraints?: ModelConstraints
  saveRecord: (table: TableName, input: RecordInput, editedId?: number) => SaveResult
  removeRecord: (table: TableName, id: number) => string
  resetRecords: (scope: TableName | 'all') => string
}>()
const emit = defineEmits<{ 'form-interaction': [] }>()
const fields = computed(() => pokemonModel[props.table])
const ready = computed(() => tableHasCompleteTypes(props.table, props.types))
const primaryKeyOrder = new Intl.Collator('fr', { numeric: true })
const displayedRows = computed(() => {
  const table = props.table
  const rows = props.records[table].map(row => ({
    ...row, errors: recordErrors(table, row, props.types, props.records, props.constraints),
  }))
  if (table === 'Attaque' || table === 'Espece') {
    const key = primaryField(table)!.name
    rows.sort((first, second) => primaryKeyOrder.compare(inputValue(first.values[key]), inputValue(second.values[key])))
  }
  return rows
})

const editing = ref<SimulatedRecord>()
const input = ref<RecordInput>({})
const errors = ref<Record<string, string>>({})
const message = ref('')
const operationFailed = ref(false)
const confirmAction = ref<{ kind: 'delete', id: number } | { kind: 'reset' }>()

function options (field: ModelField) {
  return field.reference ? referenceOptions(props.records, field.reference) : []
}

function required (field: ModelField) {
  return field.key === 'PK' || field.key === 'PFK' || props.constraints?.[fieldId(props.table, field)]?.required === true
}

function missingOption (field: ModelField) {
  const selected = input.value[field.name]?.raw
  return selected && !options(field).some(option => selected === option.key)
}

function startNew () {
  editing.value = undefined
  input.value = Object.fromEntries(fields.value.map(field => [field.name, { raw: '', isNull: false }]))
  errors.value = {}
}

function startEdit (row: SimulatedRecord) {
  editing.value = row
  input.value = Object.fromEntries(fields.value.map(field => {
    const value = row.values[field.name]
    return [field.name, { raw: field.reference && value !== null ? cellKey(value) : inputValue(value), isNull: value === null && !field.reference }]
  }))
  message.value = ''
  errors.value = {}
}

function noteInput (event: Event) {
  const input = event.target
  if ((input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && input.value.trim()) {
    emit('form-interaction')
  }
}

function save () {
  emit('form-interaction')
  const result = props.saveRecord(props.table, input.value, editing.value?.id)
  message.value = ''
  if (!result.success) {
    errors.value = result.errors
    return
  }
  operationFailed.value = false
  message.value = editing.value ? 'Enregistrement modifié.' : 'Enregistrement ajouté.'
  startNew()
}

function showActionResult (error: string, success: string) {
  confirmAction.value = undefined
  operationFailed.value = Boolean(error)
  message.value = error || success
}

function confirmDelete () {
  const action = confirmAction.value
  if (action?.kind !== 'delete') return
  const error = props.removeRecord(props.table, action.id)
  showActionResult(error, 'Enregistrement supprimé.')
  if (!error && editing.value?.id === action.id) startNew()
}

function confirmReset (scope: TableName | 'all') {
  if (confirmAction.value?.kind !== 'reset') return
  const error = props.resetRecords(scope)
  showActionResult(error, scope === 'all' ? 'Données d’exemple restaurées dans les six tables.' : `Données d’exemple restaurées dans ${scope}.`)
  if (!error) startNew()
}

watch(() => props.table, () => {
  confirmAction.value = undefined
  message.value = ''
  startNew()
}, { immediate: true })

watch([() => props.types, () => props.constraints], () => { errors.value = {} })
</script>

<style scoped>
.record-section { display: grid; gap: 16px; min-width: 0; }
.record-card {
  min-width: 0;
  padding: clamp(14px, 2vw, 20px);
  border: 1px solid var(--labo-line);
  border-radius: 11px;
  background: var(--labo-surface);
}
.record-heading { display: flex; gap: 10px; align-items: start; justify-content: space-between; flex-wrap: wrap; }
.record-card.guide-focus { border-color: var(--labo-accent); }
.record-heading h2 { font-size: 1.12rem; }
.form-note { margin-block: 9px 14px; color: var(--labo-muted); font-size: .85rem; }
.record-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 182px), 1fr)); gap: 14px; }
.record-field { min-width: 0; }
.record-field > label:first-child { display: flex; justify-content: space-between; gap: 5px; font-size: .81rem; font-weight: 680; }
.record-field code { font-size: .73rem; color: var(--labo-muted); font-weight: 450; }
.record-field > :is(select, input), .generated-value {
  width: 100%;
  min-height: 36px;
  margin-top: 5px;
  padding: 6px 9px;
  border: 1px solid var(--labo-control-line);
  border-radius: 6px;
}
.record-field > select { appearance: auto; }
.record-field > input:disabled, .record-field > select:disabled, .generated-value { background: var(--labo-panel); color: var(--labo-muted); }
.generated-value { display: flex; align-items: center; font-size: .8rem; }
.null-choice { display: flex; gap: 6px; align-items: center; width: fit-content; margin-top: 5px; color: var(--labo-muted); font-size: .71rem; }
.null-choice input { accent-color: var(--labo-accent); }
.record-actions { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }
.field-error { color: var(--labo-error); }
.cell-error { display: block; min-width: 120px; line-height: 1.35; }
.records-table { margin-top: 8px; }
.records-table th { background: var(--labo-panel); font-weight: 700; white-space: nowrap; }
.records-table td { padding-block: 5px; vertical-align: top; }
.row-actions { white-space: nowrap; }
.null-value { color: var(--labo-muted); font-style: italic; font-size: .83rem; }
.editing-row { background: var(--labo-tint); }
</style>
