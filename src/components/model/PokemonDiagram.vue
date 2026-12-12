<template>
  <div class="model-diagram">
    <p class="scroll-hint">Fais défiler le schéma horizontalement pour voir toutes les tables.</p>
    <div class="diagram-scroll" tabindex="0" aria-label="Schéma des six tables">
      <div class="diagram">
        <span v-for="diagramLine in diagramLines" :key="diagramLine" class="diagram-line" :class="diagramLine" aria-hidden="true" />
        <article
          v-for="table in tableNames" :key="table" class="model-table" :class="{ active: activeTable === table }"
          :style="{ gridArea: table }" :aria-label="table"
        >
          <header class="model-table-header">
            <strong v-if="readOnly">{{ table }}</strong>
            <button
              v-else type="button" class="table-button" :aria-pressed="activeTable === table"
              @click="emit('select-table', table)"
            >
              {{ table }}
            </button>
            <small v-if="!readOnly && constraints" class="table-progress">
              <v-icon v-if="validatedTables?.includes(table)" icon="mdi-check-circle" size="14" aria-label="Correcte" />
              <v-icon v-else-if="assessments?.[table]" icon="mdi-alert-circle-outline" size="14" aria-label="À revoir" />
              <v-icon v-else icon="mdi-minus-circle-outline" size="14" aria-label="Non contrôlée" />
            </small>
            <small v-else-if="!readOnly" class="table-progress">
              {{ typedCount(table) }}/{{ pokemonModel[table].length }}
              <v-icon v-if="validatedTables?.includes(table)" icon="mdi-check-circle" size="14" aria-label="Validée" />
            </small>
          </header>
          <ul class="model-fields">
            <li v-for="{ field, id, type, feedback, guidedField, previewType, stereotype } in tableFields[table]" :key="id">
              <div v-if="readOnly" class="model-field" :class="{ 'with-stereotypes': constraints }">
                <span v-if="field.key || stereotype" class="field-markers">
                  <span v-if="field.key" class="field-key">{{ constraints ? `«${field.key}»` : field.key }}</span>
                  <span v-if="stereotype" class="field-key">«{{ stereotype }}»</span>
                </span>
                <span class="field-name">{{ field.name }}</span>
                <code>{{ formatType(field.type) }}</code>
              </div>
              <v-menu v-else :close-on-content-click="false" location="bottom start">
                <template #activator="{ props: activator }">
                  <v-tooltip :disabled="!feedback || activator['aria-expanded'] === 'true'" :text="feedback?.message" location="top" :open-delay="200">
                    <template #activator="{ props: tooltip }">
                      <button
                        v-bind="feedback ? mergeProps(activator, tooltip) : activator" type="button" class="model-field"
                        :class="{
                          'active-field': activeField === id,
                          'guided-field': guidedField,
                          'guided-structure': guidedField?.part === 'structure',
                          'guided-type': guidedField?.part === 'type',
                          'with-stereotypes': constraints,
                        }"
                        :aria-label="`${id}, ${field.key ? field.key + ', ' : ''}${previewType ? 'exemple de type ' + formatType(previewType) : type ? formatType(type) : 'sans type'}${stereotype ? ', ' + stereotype : ''}${feedback ? ', ' + feedbackLabel(feedback.level) : ''}`"
                        @click="emit('select-field', table, field)"
                      >
                        <span v-if="field.key || stereotype" class="field-markers">
                          <span v-if="field.key" class="field-key">{{ constraints ? `«${field.key}»` : field.key }}</span>
                          <span v-if="stereotype" class="field-key">«{{ stereotype }}»</span>
                        </span>
                        <span class="field-name">{{ field.name }}</span>
                        <code :class="{ 'guided-preview-type': previewType }" :title="previewType ? 'Exemple temporaire du tutoriel' : undefined">
                          {{ formatType(previewType ?? type) }}
                        </code>
                        <v-icon
                          v-if="feedback" class="feedback-icon" :class="feedback.level"
                          :icon="feedbackStates[feedback.level].icon" size="15" aria-hidden="true"
                        />
                      </button>
                    </template>
                  </v-tooltip>
                </template>
                <template #default="{ isActive }">
                  <div class="field-popover">
                    <header>
                      <strong>{{ table }}.{{ field.name }}</strong>
                      <v-btn icon="mdi-close" size="x-small" variant="text" aria-label="Fermer l’éditeur du champ" @click="isActive.value = false" />
                    </header>
                    <small v-if="field.reference">Référence {{ field.reference }}.{{ primaryField(field.reference)?.name }}</small>
                    <p v-if="feedback" class="popover-feedback" :class="feedback.level">
                      <v-icon :icon="feedbackStates[feedback.level].icon" size="16" aria-hidden="true" />
                      {{ feedbackLabel(feedback.level) }} · {{ feedback.message }}
                    </p>
                    <slot name="field-editor" :table="table" :field="field">
                      <DataTypePicker
                        class="mt-2" :label="`Type de ${field.name}`" :model-value="type"
                        @update:model-value="emit('change-type', table, field, $event)"
                      />
                    </slot>
                  </div>
                </template>
              </v-menu>
            </li>
          </ul>
        </article>
      </div>
    </div>
    <ul v-if="!readOnly" class="feedback-legend" aria-label="Légende du contrôle">
      <li v-for="level in feedbackLevels" :key="level">
        <v-icon class="feedback-icon" :class="level" :icon="feedbackStates[level].icon" size="17" aria-hidden="true" />
        {{ feedbackLabel(level) }}
      </li>
    </ul>
    <details class="relations">
      <summary>Relations et légende des clés</summary>
      <p>PK · clé primaire. FK · clé étrangère. PFK · champ de la clé primaire composite et clé étrangère.</p>
      <ul>
        <li v-for="{ table, field, target, primary } in relationships" :key="fieldId(table, field)">
          {{ table }}.{{ field.name }} référence {{ target }}.{{ primary.name }}
        </li>
      </ul>
    </details>
  </div>
</template>

<script setup lang="ts">
import { computed, mergeProps } from 'vue'
import type { FeedbackLevel, TableAssessment } from '@/activities/types/assessment'
import type { GuidedField } from '@/activities/types/guided'
import { constraintLabel } from '@/domain/constraints'
import type { ModelConstraints } from '@/domain/constraints'
import { formatType, typeParametersError } from '@/domain/dataTypes'
import type { DataType } from '@/domain/dataTypes'
import { fieldId, pokemonModel, primaryField, relationships, tableNames } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { foreignKeyTypeError } from '@/domain/records'
import type { ModelTypes } from '@/domain/records'
import DataTypePicker from './DataTypePicker.vue'

const props = withDefaults(defineProps<{
  types?: ModelTypes
  constraints?: ModelConstraints
  activeTable?: TableName
  activeField?: string
  guidedFields?: GuidedField[]
  assessments?: Partial<Record<TableName, TableAssessment>>
  validatedTables?: TableName[]
  readOnly?: boolean
}>(), { types: () => ({}) })

const emit = defineEmits<{
  'select-table': [table: TableName]
  'select-field': [table: TableName, field: ModelField]
  'change-type': [table: TableName, field: ModelField, type?: DataType]
}>()

const diagramLines = [
  'dresseur-individu', 'individu-espece', 'attaque-association', 'espece-association',
  'element-principal', 'element-secondaire', 'element-attaque',
]

const feedbackStates: Record<FeedbackLevel, { label: string, icon: string }> = {
  adapted: { label: 'Adapté', icon: 'mdi-check-circle-outline' },
  warning: { label: 'Fonctionnel, à améliorer', icon: 'mdi-alert-outline' },
  blocked: { label: 'À revoir', icon: 'mdi-close-circle-outline' },
}
const feedbackLevels = computed<FeedbackLevel[]>(() => props.constraints ? ['adapted', 'blocked'] : ['adapted', 'warning', 'blocked'])

function feedbackLabel (level: FeedbackLevel) {
  return level === 'adapted' && props.constraints ? 'Correct' : feedbackStates[level].label
}

const tableFields = computed(() => Object.fromEntries(tableNames.map(table => [
  table,
  pokemonModel[table].map(field => {
    const id = fieldId(table, field)
    const guidedField = props.guidedFields?.find(item => item.id === id)
    const previewType = guidedField?.previewType
    const matchingError = foreignKeyTypeError(table, field, props.types)
    const feedback = matchingError
      ? { level: 'blocked' as const, message: matchingError }
      : props.assessments?.[table]?.[field.name]
    const stereotype = constraintLabel(props.constraints?.[id])
    return { field, id, type: props.types[id], feedback: previewType ? undefined : feedback, guidedField, previewType, stereotype }
  }),
])))

function typedCount (table: TableName) {
  return pokemonModel[table].filter(field => !typeParametersError(props.types[fieldId(table, field)])).length
}
</script>

<style scoped src="./pokemonDiagram.css"></style>

<style scoped>
@container (max-width: 745px) {
  .scroll-hint { display: block; }
}

.diagram-line {
  position: absolute;
  pointer-events: none;
  border-color: var(--connector);
  border-style: solid;
  border-width: 0;
}

.dresseur-individu, .individu-espece, .attaque-association {
  top: 1.2rem;
  width: var(--gap);
  border-top-width: 2px;
}
.dresseur-individu, .attaque-association { left: var(--column); }
.individu-espece { left: calc(var(--column) * 2 + var(--gap)); }
.attaque-association { top: calc(var(--second-row) + 1.2rem); }

.dresseur-individu::after, .individu-espece::after, .attaque-association::after,
.espece-association::after, .element-principal::after, .element-secondaire::after, .element-attaque::after {
  content: "";
  position: absolute;
  border: solid var(--connector);
  border-width: 0 2px 2px 0;
  width: 6px;
  height: 6px;
}
.dresseur-individu::after, .individu-espece::after, .attaque-association::after { right: 2px; top: -4px; transform: rotate(-45deg); }

.espece-association {
  top: 17.5rem;
  left: calc(var(--column) * 1.5 + var(--gap));
  width: calc(var(--column) + var(--gap) - 25px);
  height: calc(var(--second-row) - 17.5rem);
  border: none;
  background:
    linear-gradient(var(--connector), var(--connector)) right top / 2px calc(100% - 15px) no-repeat,
    linear-gradient(var(--connector), var(--connector)) left calc(100% - 15px) / 100% 2px no-repeat,
    linear-gradient(var(--connector), var(--connector)) left bottom / 2px 15px no-repeat;
}
.espece-association::after { left: -2px; bottom: 2px; transform: rotate(45deg); }

.element-principal, .element-secondaire {
  top: 17.5rem;
  height: calc(var(--second-row) - 17.5rem);
  border-left-width: 2px;
}
.element-principal { right: 24px; }
.element-secondaire { right: 36px; }
.element-principal::after, .element-secondaire::after, .element-attaque::after { top: 2px; left: -4px; transform: rotate(225deg); }

.element-attaque {
  top: calc(var(--second-row) + 8.125rem);
  left: 1.3rem;
  right: 1.3rem;
  height: .95rem;
  border-width: 0 2px 2px;
}
.element-attaque::before {
  content: "";
  position: absolute;
  right: -2px;
  bottom: 100%;
  height: 1.875rem;
  border-right: 2px solid var(--connector);
}

.model-table.active {
  border-color: var(--labo-accent);
  box-shadow: 0 0 0 2px #0a697526;
}

.active .model-table-header {
  background: var(--labo-accent);
  color: var(--labo-on-accent);
}

.table-button {
  flex: 1;
  min-height: 36px;
  display: flex;
  align-items: center;
  text-align: start;
  font-weight: 740;
  font-size: .9rem;
}

.table-progress {
  display: flex;
  gap: 4px;
  align-items: center;
  padding-inline-start: 7px;
  border-inline-start: 1px solid currentColor;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.model-field {
  display: grid;
  grid-template-columns: 27px minmax(0, 1fr) auto 15px;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-height: 30px;
  padding: 3px 6px;
  border-top: 1px solid var(--labo-line);
  text-align: start;
  font-size: .76rem;
}

.model-field.with-stereotypes { grid-template-columns: auto minmax(0, 1fr) auto 15px; }

button.model-field:hover,
.active-field {
  background: var(--labo-tint);
}

.model-field:focus-visible, .table-button:focus-visible {
  outline-offset: -2px;
}

.field-markers { grid-column: 1; display: flex; gap: 2px; }
.field-key {
  color: var(--labo-accent);
  background: var(--labo-tint);
  border-radius: 3px;
  padding-inline: 2px;
  text-align: center;
  font-size: .66rem;
  font-weight: 750;
}
.model-field:not(.with-stereotypes) .field-key { width: 100%; }

.field-name { grid-column: 2; font-weight: 620; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.model-field code { grid-column: 3; color: var(--labo-muted); font-size: .7rem; }

.guided-field {
  background: var(--labo-tint);
  box-shadow: inset 3px 0 var(--labo-accent);
}
.guided-structure .field-key,
.guided-structure .field-name,
.guided-type code,
.model-field .guided-preview-type {
  border-radius: 3px;
  color: var(--labo-ink);
  background: var(--labo-highlight);
}
.guided-preview-type { text-decoration: underline dotted; }
.model-field .feedback-icon { grid-column: 4; }
.feedback-icon.adapted, .popover-feedback.adapted { color: var(--labo-success); }
.feedback-icon.warning, .popover-feedback.warning { color: var(--labo-warning); }
.feedback-icon.blocked, .popover-feedback.blocked { color: var(--labo-error); }
.feedback-legend { display: flex; flex-wrap: wrap; gap: 5px 14px; padding: 0; margin-top: 10px; list-style: none; }
.feedback-legend li { display: flex; align-items: center; gap: 5px; font-size: .8rem; }
.popover-feedback { display: flex; align-items: baseline; gap: 6px; margin-top: 6px; font-size: .8rem; }

.relations {
  margin-top: 10px;
  color: var(--labo-muted);
  font-size: .8rem;
}
.relations summary { cursor: pointer; color: var(--labo-accent); font-weight: 650; }
.relations ul { margin: 6px 0 0 18px; }

.field-popover {
  width: min(310px, 88vw);
  padding: 12px;
  border: 1px solid var(--labo-line);
  border-radius: 9px;
  background: var(--labo-surface);
  box-shadow: 0 6px 25px var(--labo-shadow);
}
.field-popover header { display: flex; align-items: center; justify-content: space-between; gap: 5px; }
.field-popover small { color: var(--labo-muted); }
</style>
