<template>
  <div class="types-activity">
    <div class="activity-toolbar">
      <div v-if="canGuide" class="mode-switch" role="group" aria-label="Mode d’apprentissage">
        <button type="button" :aria-pressed="mode === 'free'" @click="mode = 'free'">Exploration libre</button>
        <button type="button" :aria-pressed="mode === 'guided'" @click="mode = 'guided'">Découverte guidée</button>
      </div>
      <div class="toolbar-actions">
        <v-btn variant="outlined" size="small" prepend-icon="mdi-book-open-outline" @click="help = 'reference'">Fiche des types</v-btn>
        <v-btn variant="outlined" size="small" prepend-icon="mdi-clipboard-text-outline" @click="help = 'descriptions'">Description des champs</v-btn>
        <v-btn v-if="canCorrect" variant="outlined" size="small" prepend-icon="mdi-file-check-outline" @click="help = 'correction'">
          Afficher le corrigé
        </v-btn>
        <v-btn v-if="auth.isInstructor" variant="outlined" size="small" prepend-icon="mdi-school-outline" @click="help = 'instructor'">
          Guide du formateur
        </v-btn>
      </div>
    </div>

    <v-alert v-if="store.readError" type="warning" variant="tonal" density="compact" closable @click:close="store.readError = ''">
      {{ store.readError }}
    </v-alert>
    <v-alert v-if="store.writeError" type="warning" variant="tonal" density="compact">
      Le travail est conservé sur cet écran. La sauvegarde locale a échoué et la reprise après actualisation est incertaine.
    </v-alert>
    <GuidedTypes v-if="guideFrame" />
    <v-alert v-if="mode === 'guided' && store.work.guided.finished" type="success" variant="tonal" density="compact">
      Tutoriel terminé. Tu peux poursuivre l’exercice en contrôlant les autres tables.
    </v-alert>
    <v-alert v-if="validatedAll" type="success" variant="tonal" density="compact">
      Les six tables sont validées. Le MLD ci-dessous affiche les types que tu as choisis.
    </v-alert>
    <v-btn v-if="mode === 'guided' && store.work.guided.finished" class="resume-guided" variant="text" @click="store.restartGuided()">Recommencer le tutoriel</v-btn>

    <section class="workspace-card" :class="{ 'guide-focus': modelTab === 'mld' && guideFrame?.target === 'model' }" aria-label="Modèles de données">
      <v-tabs v-model="modelTab" class="model-tabs" color="primary" density="compact" aria-label="Représentation du modèle">
        <v-tab id="types-mcd-tab" value="mcd" aria-controls="types-mcd-panel">MCD</v-tab>
        <v-tab id="types-mld-tab" value="mld" aria-controls="types-mld-panel">MLD</v-tab>
      </v-tabs>
      <div v-show="modelTab === 'mld'" id="types-mld-panel" role="tabpanel" aria-labelledby="types-mld-tab">
        <header class="model-heading">
          <div>
            <h2 id="model-heading">Modèle logique de données</h2>
            <p>Sélectionne une table pour la configurer. Clique sur un champ pour modifier son type directement dans le MLD.</p>
          </div>
          <div class="progress-copy" aria-live="polite">
            <strong>{{ totalTyped }} / {{ fieldCount }}</strong> champs typés
            <span>{{ store.validatedTables.length }} / {{ tableNames.length }} tables validées</span>
          </div>
        </header>

        <div class="assessment-actions" :class="{ 'guide-assessment': guideFrame?.target === 'assessment' }">
          <v-btn color="primary" variant="tonal" prepend-icon="mdi-check-decagram-outline" @click="store.checkTable(activeTable)">
            Contrôler cette table
          </v-btn>
          <v-btn color="primary" variant="outlined" prepend-icon="mdi-check-all" @click="store.checkAllTables">
            Contrôler toutes les tables
          </v-btn>
        </div>

        <div class="model-layout">
          <PokemonDiagram
            :types="store.work.types" :active-table="activeTable" :active-field="activeField"
            :guided-fields="guideFrame?.fields"
            :assessments="store.assessments" :validated-tables="store.validatedTables"
            @select-table="selectTable" @select-field="selectField" @change-type="store.setType"
          />
          <aside class="config-panel" :aria-label="`Configuration de ${activeTable}`">
            <header>
              <p class="context-label">Configuration</p>
              <h3>{{ activeTable }}</h3>
            </header>
            <div class="config-fields">
              <div
                v-for="field in activeFields" :key="fieldId(activeTable, field)" class="config-field"
                :class="{ 'guide-field': guideFrame?.fields?.some(guideField => guideField.id === fieldId(activeTable, field)) ||
                  (guideFrame?.table === activeTable && guideFrame.assignments?.some(assignment => assignment.name === field.name)) }"
              >
                <strong>{{ field.name }}</strong><small v-if="field.key">{{ field.key }}</small>
                <DataTypePicker
                  :label="`Type de ${field.name}`" :model-value="store.work.types[fieldId(activeTable, field)]"
                  @update:model-value="store.setType(activeTable, field, $event)"
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
      <div v-show="modelTab === 'mcd'" id="types-mcd-panel" role="tabpanel" aria-labelledby="types-mcd-tab">
        <header class="model-heading"><h2>Modèle conceptuel de données</h2></header>
        <PokemonConceptualDiagram />
      </div>
    </section>

    <SimulatedRecords
      v-show="modelTab === 'mld'"
      :key="simulationVersion" :table="activeTable" :guide-target="recordGuideTarget"
      @form-interaction="noteFormInteraction"
    />

    <div v-show="modelTab === 'mld'" class="reset-action">
      <v-btn variant="text" color="error" prepend-icon="mdi-restart" @click="resetRequest = true">Réinitialiser l’activité</v-btn>
    </div>

    <v-dialog
      :model-value="!!visibleHelp" aria-labelledby="types-help-title" :max-width="visibleHelp === 'correction' ? 1180 : 760"
      @update:model-value="!$event && closeHelp()"
    >
      <v-card v-if="visibleHelp">
        <v-card-title class="help-title">
          <span id="types-help-title">{{ helpTitles[visibleHelp] }}</span>
          <v-btn
            v-if="visibleHelp === 'instructor'" icon="mdi-open-in-new" size="small" variant="text"
            aria-label="Ouvrir le guide dans une nouvelle fenêtre" title="Ouvrir le guide dans une nouvelle fenêtre"
            @click="openGuideWindow"
          />
        </v-card-title>
        <v-card-text class="help-content">
          <TypeReference v-if="visibleHelp === 'reference'" />
          <template v-else-if="visibleHelp === 'descriptions'">
            <label class="description-select">
              Table
              <select v-model="descriptionTable">
                <option v-for="table in tableNames" :key="table">{{ table }}</option>
              </select>
            </label>
            <dl class="help-list">
              <div v-for="field in pokemonModel[descriptionTable]" :key="field.name">
                <dt>{{ field.name }}</dt>
                <dd>{{ fieldDescription(descriptionTable, field) }}</dd>
              </div>
            </dl>
          </template>
          <PokemonDiagram v-else-if="visibleHelp === 'correction'" read-only />
          <template v-else>
            <v-alert v-if="guidePopupBlocked" class="mb-3" type="info" variant="tonal" density="compact">
              Le navigateur a bloqué la fenêtre.
              <a :href="guideUrl" target="_blank" rel="noopener" @click="help = undefined">Ouvrir le guide dans un nouvel onglet</a>
            </v-alert>
            <TypesInstructorGuide />
          </template>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="closeHelp">Fermer</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="!!resetRequest" aria-labelledby="reset-types-title" max-width="480" @update:model-value="!$event && (resetRequest = false)">
      <v-card>
        <v-card-title id="reset-types-title">Réinitialiser l’activité 4.1 ?</v-card-title>
        <v-card-text>Les types choisis, les données expérimentales et la progression du tutoriel seront remplacés par l’état initial.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="resetRequest = false">Annuler</v-btn>
          <v-btn color="error" @click="resetActivity">Réinitialiser</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fieldDescription } from '@/activities/types/scenario'
import { correctionAvailable } from '@/activities/settings'
import { typeParametersError } from '@/domain/dataTypes'
import { fieldId, pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useTypesActivityStore } from '@/stores/typesActivityStore'
import DataTypePicker from './DataTypePicker.vue'
import GuidedTypes from './GuidedTypes.vue'
import PokemonConceptualDiagram from './PokemonConceptualDiagram.vue'
import PokemonDiagram from './PokemonDiagram.vue'
import SimulatedRecords from './SimulatedRecords.vue'
import TypeReference from './TypeReference.vue'
import TypesInstructorGuide from './TypesInstructorGuide.vue'

const helpTitles = {
  reference: 'Fiche de référence des types',
  descriptions: 'Description des champs',
  correction: 'MLD typé de référence',
  instructor: 'Guide du formateur',
}

const router = useRouter()
const route = useRoute()
const guideUrl = router.resolve({ name: 'types-instructor-guide', params: { courseId: '4' } }).href
const auth = useAuthStore()
const settings = useSettingsStore()
const store = useTypesActivityStore()

// Les choix publiés s’appliquent à l’ouverture suivante de l’activité.
const canGuide = settings.published?.['4.1']?.guided_mode ?? false
const canCorrect = ref(correctionAvailable('4.1', settings.published?.['4.1']))
const correctionRequested = computed(() => route.name === 'activity' && route.query.corrige === '1')

const modelTab = ref<'mld' | 'mcd'>('mld')
const activeTable = ref<TableName>('Dresseur')
const activeField = ref<string>()
const help = ref<keyof typeof helpTitles>()
const guidePopupBlocked = ref(false)
const descriptionTable = ref<TableName>(activeTable.value)
const mode = ref<'free' | 'guided'>(canGuide ? 'guided' : 'free')
const resetRequest = ref(false)
const simulationVersion = ref(0)

const guideFrame = computed(() => mode.value === 'guided' && !store.work.guided.finished ? store.guidedFrame : undefined)
const recordGuideTarget = computed(() => {
  const target = guideFrame.value?.target
  return target === 'form' || target === 'records' ? target : undefined
})

const activeFields = computed(() => pokemonModel[activeTable.value])
const totalTyped = computed(() => Object.values(store.work.types).filter(type => !typeParametersError(type)).length)
const fieldCount = Object.values(pokemonModel).reduce((total, fields) => total + fields.length, 0)
const validatedAll = computed(() => store.validatedTables.length === tableNames.length)
const visibleHelp = computed(() => {
  if (help.value === 'instructor' && !auth.isInstructor) return
  if (help.value === 'correction' && !canCorrect.value) return
  return help.value
})

function selectTable (table: TableName) {
  activeTable.value = table
  activeField.value = undefined
}

function selectField (table: TableName, field: ModelField) {
  activeTable.value = table
  activeField.value = fieldId(table, field)
}

function noteFormInteraction () {
  if (guideFrame.value?.task === 'trainerForm' && activeTable.value === 'Dresseur') {
    store.markGuidedFormInteraction()
  }
}

function resetActivity () {
  store.reset()
  activeTable.value = 'Dresseur'
  activeField.value = undefined
  resetRequest.value = false
  simulationVersion.value++
}

function openGuideWindow () {
  const guideWindow = window.open('', '_blank', 'popup,width=720,height=760')
  if (!guideWindow) {
    guidePopupBlocked.value = true
    return
  }
  guideWindow.opener = null
  guideWindow.location.replace(guideUrl)
  help.value = undefined
}

function clearCorrectionQuery () {
  const query = { ...route.query }
  delete query.corrige
  void router.replace({ path: route.path, query, hash: route.hash })
}

function closeHelp () {
  if (help.value === 'correction' && correctionRequested.value) clearCorrectionQuery()
  help.value = undefined
}

watch(correctionRequested, requested => {
  if (!requested) {
    if (help.value === 'correction') help.value = undefined
    return
  }
  // Le routeur a relu les réglages avant cette demande explicite d’ouverture.
  canCorrect.value = correctionAvailable('4.1', settings.published?.['4.1'])
  if (canCorrect.value) help.value = 'correction'
  else clearCorrectionQuery()
}, { immediate: true })

watch(help, value => {
  guidePopupBlocked.value = false
  if (value === 'descriptions') descriptionTable.value = activeTable.value
})

watch(guideFrame, frame => {
  if (frame?.table) selectTable(frame.table)
}, { immediate: true })
</script>

<style scoped>
.types-activity { min-width: 0; display: grid; gap: 15px; }
.activity-toolbar, .toolbar-actions, .assessment-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.activity-toolbar { justify-content: space-between; }
.mode-switch {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
  padding: 3px;
  border: 1px solid var(--labo-line);
  border-radius: 8px;
  background: var(--labo-panel);
}
.mode-switch button { padding: 5px 9px; border-radius: 5px; font-size: .83rem; font-weight: 650; }
.mode-switch [aria-pressed="true"] { color: var(--labo-on-accent); background: var(--labo-accent); }
.toolbar-actions .v-btn { letter-spacing: 0; }
.workspace-card {
  min-width: 0;
  padding: clamp(14px, 2vw, 20px);
  border: 1px solid var(--labo-line);
  border-radius: 11px;
  background: var(--labo-surface);
  container: model-card / inline-size;
}
.model-tabs { margin-bottom: 12px; border-bottom: 1px solid var(--labo-line); }
.model-heading { display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; }
.model-heading h2 { font-size: 1.18rem; }
.model-heading p { color: var(--labo-muted); font-size: .85rem; margin-top: 2px; }
.progress-copy {
  display: grid;
  grid-template-columns: auto auto;
  align-items: baseline;
  gap: 0 5px;
  font-size: .77rem;
  color: var(--labo-muted);
}
.progress-copy strong { color: var(--labo-accent); font-size: .96rem; }
.progress-copy span { grid-column: 1 / -1; }
.assessment-actions { margin-bottom: 12px; }
.guide-focus { border-color: var(--labo-accent); }
.guide-assessment { padding: 8px; border: 1px solid var(--labo-control-line); border-radius: 6px; background: var(--labo-guide); }
.model-layout { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: 14px; }

@container model-card (min-width: 875px) {
  .model-layout { grid-template-columns: minmax(0, 1fr) clamp(215px, 22%, 245px); }
  .config-fields { max-height: 340px; overflow-y: auto; }
}

.config-panel {
  min-width: 0;
  border: 1px solid var(--labo-line);
  border-radius: 9px;
  background: var(--labo-surface);
}

.config-panel header { padding: 8px 11px; background: var(--labo-panel); border-radius: 8px 8px 0 0; }
.config-panel header h3 { font-size: .95rem; }
.config-fields { padding: 0 11px; }
.config-field { padding-block: 8px; border-bottom: 1px solid var(--labo-line); font-size: .82rem; }
.config-field:last-child { border-bottom: 0; }
.config-field.guide-field { background: var(--labo-tint); }
.config-field strong { display: inline-block; margin-bottom: 4px; }
.config-field small { margin-inline-start: 6px; color: var(--labo-muted); }
.help-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.help-content { overflow: auto; }
.help-list > div { padding: 9px 0; border-bottom: 1px solid var(--labo-line); }
.help-list dt { font-weight: 700; }
.help-list dd { color: var(--labo-muted); }
.description-select { display: flex; gap: 8px; align-items: center; font-weight: 700; }
.description-select select { appearance: auto; padding: 5px 8px; border: 1px solid var(--labo-control-line); border-radius: 6px; }
.reset-action { justify-self: end; }
.resume-guided { justify-self: start; }
</style>
