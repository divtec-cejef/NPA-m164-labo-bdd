<template>
  <div class="model-activity">
    <div class="activity-toolbar">
      <div v-if="canGuide" class="mode-switch" role="group" aria-label="Mode d’apprentissage">
        <button type="button" :aria-pressed="mode === 'free'" @click="mode = 'free'">Exploration libre</button>
        <button type="button" :aria-pressed="mode === 'guided'" @click="mode = 'guided'">Découverte guidée</button>
      </div>
      <div class="toolbar-actions">
        <v-btn variant="outlined" size="small" prepend-icon="mdi-book-open-outline" @click="help = 'reference'">Fiche des contraintes</v-btn>
        <v-btn v-if="canCorrect" variant="outlined" size="small" prepend-icon="mdi-file-check-outline" @click="help = 'correction'">Afficher le corrigé</v-btn>
        <v-btn v-if="auth.isInstructor" variant="outlined" size="small" prepend-icon="mdi-school-outline" @click="help = 'instructor'">Guide du formateur</v-btn>
      </div>
    </div>

    <v-alert v-if="store.readError" type="warning" variant="tonal" density="compact" closable @click:close="store.readError = ''">
      {{ store.readError }}
    </v-alert>
    <v-alert v-if="store.writeError" type="warning" variant="tonal" density="compact">
      Le travail est conservé sur cet écran. La sauvegarde locale a échoué et la reprise après actualisation est incertaine.
    </v-alert>
    <GuidedConstraints v-if="guideFrame" @restart="restartGuided" />
    <template v-if="mode === 'guided' && store.work.guided.finished">
      <v-alert type="success" variant="tonal" density="compact">Tutoriel terminé. Tu peux poursuivre l’exercice et contrôler les tables.</v-alert>
      <v-btn class="resume-guided" variant="text" @click="restartGuided">Recommencer le tutoriel</v-btn>
    </template>
    <v-alert v-if="validatedAll" type="success" variant="tonal" density="compact">
      Activité terminée. Les six tables du MLD sont validées. Ton formateur te donnera le modèle papier pour poursuivre dans MySQL Workbench.
    </v-alert>

    <section class="workspace-card" :class="{ 'guide-focus': guideFrame?.target === 'model' }" aria-label="Modèles de données">
      <v-tabs v-model="modelTab" class="model-tabs" color="primary" density="compact" aria-label="Représentation du modèle">
        <v-tab id="constraints-mcd-tab" value="mcd" aria-controls="constraints-mcd-panel">MCD</v-tab>
        <v-tab id="constraints-mld-tab" value="mld" aria-controls="constraints-mld-panel">MLD</v-tab>
      </v-tabs>

      <div v-show="modelTab === 'mcd'" id="constraints-mcd-panel" role="tabpanel" aria-labelledby="constraints-mcd-tab">
        <header class="model-heading"><h2>Modèle conceptuel de données</h2></header>
        <PokemonConceptualDiagram />
      </div>

      <div v-show="modelTab === 'mld'" id="constraints-mld-panel" role="tabpanel" aria-labelledby="constraints-mld-tab">
        <header class="model-heading">
          <div>
            <h2>Modèle logique de données</h2>
            <p>Sélectionne une table pour afficher ses champs dans la configuration ou clique sur un champ pour modifier ses contraintes.</p>
          </div>
          <div class="progress-copy" aria-live="polite">
            <strong>{{ store.validatedTables.length }} / {{ tableNames.length }}</strong> tables validées
            <span>{{ activeTable }} · {{ activeStatus }}</span>
          </div>
        </header>

        <details class="business-rules" :key="activeTable" open>
          <summary>Besoins métier · {{ activeTable }}</summary>
          <p>{{ businessRules[activeTable] }}</p>
          <p>Pour les relations, consulte les cardinalités dans l’onglet MCD.</p>
        </details>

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
            :types="referenceTypes" :constraints="store.work.constraints" :active-table="activeTable" :active-field="activeField"
            :assessments="store.assessments" :validated-tables="store.validatedTables"
            @select-table="selectTable" @select-field="selectField"
          >
            <template #field-editor="{ table, field }">
              <ConstraintPicker
                v-if="canEditConstraint(field)" class="mt-2" :table="table" :field="field" :constraints="store.work.constraints"
                @change="store.setConstraint(table, field, $event)"
              />
              <p v-else class="locked-key">{{ keyRule(field) }}</p>
            </template>
          </PokemonDiagram>
          <aside class="config-panel" :aria-label="`Configuration de ${activeTable}`">
            <header>
              <p class="context-label">Configuration</p>
              <h3>{{ activeTable }}</h3>
            </header>
            <div class="config-fields">
              <div v-for="field in activeFields" :key="field.name" class="config-field">
                <strong>{{ field.name }}</strong><small v-if="field.key">«{{ field.key }}»</small>
                <ConstraintPicker
                  v-if="canEditConstraint(field)" :table="activeTable" :field="field" :constraints="store.work.constraints"
                  @change="store.setConstraint(activeTable, field, $event)"
                />
                <p v-else class="locked-key">{{ keyRule(field) }}</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <SimulatedRecords
      v-show="modelTab === 'mld'" :key="simulationVersion" :table="activeTable"
      :types="referenceTypes" :records="store.work.records" :constraints="store.work.constraints"
      :save-record="store.saveRecord" :remove-record="store.removeRecord" :reset-records="store.resetRecords"
    />
    <div class="reset-action">
      <v-btn variant="text" color="error" prepend-icon="mdi-restart" @click="resetRequest = true">Réinitialiser l’activité</v-btn>
    </div>

    <v-dialog
      :model-value="!!visibleHelp" aria-labelledby="constraint-help-title" :max-width="visibleHelp === 'correction' ? 1180 : 760"
      @update:model-value="!$event && closeHelp()"
    >
      <v-card v-if="visibleHelp">
        <v-card-title id="constraint-help-title">{{ helpTitles[visibleHelp] }}</v-card-title>
        <v-card-text>
          <PokemonDiagram v-if="visibleHelp === 'correction'" :constraints="referenceConstraints" read-only />
          <template v-else-if="visibleHelp === 'reference'">
            <v-table density="compact">
              <thead><tr><th scope="col">Stéréotype</th><th scope="col">Règle</th><th scope="col">Exemple</th></tr></thead>
              <tbody>
                <tr><th scope="row">M</th><td>Valeur obligatoire</td><td>Une date de réservation est requise.</td></tr>
                <tr><th scope="row">U</th><td>Valeur facultative et unique lorsqu’elle est fournie</td><td>Une adresse e-mail de contact facultative ne peut être partagée.</td></tr>
                <tr><th scope="row">UID</th><td>Valeur obligatoire et unique</td><td>Un numéro de série doit identifier une seule machine.</td></tr>
                <tr><th scope="row">U-X</th><td>Combinaison unique lorsque tous les champs du groupe X sont renseignés</td><td>Un code de rayon et un numéro de casier forment une paire unique.</td></tr>
                <tr><th scope="row">UID-X</th><td>Unicité du groupe X et présence obligatoire du champ marqué</td><td>Lorsque les deux champs sont UID-X, le rayon et le casier sont tous deux requis et leur paire est unique.</td></tr>
              </tbody>
            </v-table>
            <ul class="help-list">
              <li>NULL indique une valeur absente. Une chaîne vide compte comme une valeur textuelle.</li>
              <li>Dans MySQL, une unicité facultative accepte plusieurs NULL. Une combinaison peut se répéter si l’un de ses éléments est NULL.</li>
              <li>Une PK simple exige déjà une valeur unique. Une PK composite exige la présence de tous ses champs et l’unicité de leur combinaison.</li>
              <li>Une FK doit référencer une ligne existante si elle est renseignée. Pour rendre une FK obligatoire, ajoute M.</li>
            </ul>
          </template>
          <ol v-else class="help-list">
            <li><strong>Projeter le MCD.</strong> Demander ce qui distingue, pour un individu, le lien avec le dresseur du lien avec l’espèce. Faire justifier la réponse par les cardinalités avant de passer au MLD.</li>
            <li><strong>Faire prédire les saisies.</strong> Comparer NULL, une chaîne vide et un doublon. Tester avec M, U et UID. Demander pourquoi on laisserait des champs facultatifs.</li>
            <li><strong>Comparer les dresseurs.</strong> Tester des noms ou des prénoms partagés, puis la même paire. Faire formuler la différence entre deux unicités individuelles et une unicité composite. Préciser que la règle nom-prénom appartient à cet exercice.</li>
            <li><strong>Relier les contraintes aux clés.</strong> Faire expliquer ce que garantissent déjà une PK et une PFK, puis ce que M ajoute à une FK.</li>
            <li><strong>Faire contrôler le modèle.</strong> Distinguer la conformité du MLD de l’enregistrement des données. Révéler le corrigé après l’exploration et demander pourquoi la base doit imposer les règles même si le formulaire les vérifie déjà.</li>
          </ol>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn @click="closeHelp">Fermer</v-btn></v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="resetRequest" aria-labelledby="reset-constraints-title" max-width="480" @update:model-value="resetRequest = $event">
      <v-card>
        <v-card-title id="reset-constraints-title">Réinitialiser l’activité 4.2 ?</v-card-title>
        <v-card-text>Les contraintes, les données expérimentales et la progression du tutoriel seront remplacées par l’état initial.</v-card-text>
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
import { businessRules } from '@/activities/constraints/scenario'
import { correctionAvailable } from '@/activities/settings'
import { canEditConstraint, referenceConstraints, referenceTypes } from '@/domain/constraints'
import { fieldId, pokemonModel, tableNames } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { useAuthStore } from '@/stores/authStore'
import { useConstraintsActivityStore } from '@/stores/constraintsActivityStore'
import { useSettingsStore } from '@/stores/settingsStore'
import ConstraintPicker from './ConstraintPicker.vue'
import GuidedConstraints from './GuidedConstraints.vue'
import PokemonConceptualDiagram from './PokemonConceptualDiagram.vue'
import PokemonDiagram from './PokemonDiagram.vue'
import SimulatedRecords from './SimulatedRecords.vue'

const helpTitles = {
  reference: 'Fiche de référence des contraintes',
  correction: 'MLD complet de référence',
  instructor: 'Guide du formateur',
}
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const settings = useSettingsStore()
const store = useConstraintsActivityStore()

const canGuide = settings.published?.['4.2']?.guided_mode ?? false
const canCorrect = ref(correctionAvailable('4.2', settings.published?.['4.2']))
const correctionRequested = computed(() => route.name === 'activity' && route.params.activityId === '4.2' && route.query.corrige === '1')
const modelTab = ref<'mcd' | 'mld'>('mld')
const activeTable = ref<TableName>('Dresseur')
const activeField = ref<string>()
const help = ref<keyof typeof helpTitles>()
const mode = ref<'free' | 'guided'>(canGuide ? 'guided' : 'free')
const resetRequest = ref(false)
const simulationVersion = ref(0)

const activeFields = computed(() => pokemonModel[activeTable.value])
const activeStatus = computed(() => {
  if (store.validatedTables.includes(activeTable.value)) return 'Correcte'
  return store.assessments[activeTable.value] ? 'À revoir' : 'Non contrôlée'
})
const validatedAll = computed(() => store.validatedTables.length === tableNames.length)
const guideFrame = computed(() => mode.value === 'guided' && !store.work.guided.finished ? store.guidedFrame : undefined)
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

function keyRule (field: ModelField) {
  return field.key === 'PK' ? 'Clé primaire : présence et unicité.' : 'Présence obligatoire. L’unicité porte sur la clé composite.'
}

function restartGuided () {
  selectTable('Espece')
  modelTab.value = 'mld'
  store.restartGuided()
}

function resetActivity () {
  store.reset()
  selectTable('Dresseur')
  modelTab.value = 'mld'
  simulationVersion.value++
  resetRequest.value = false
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
  canCorrect.value = correctionAvailable('4.2', settings.published?.['4.2'])
  if (canCorrect.value) help.value = 'correction'
  else clearCorrectionQuery()
}, { immediate: true })

watch(() => store.guidedFrame, (frame, previous) => {
  if (!guideFrame.value) return
  if (frame.tab) modelTab.value = frame.tab
  else if (!previous) modelTab.value = 'mld'
  if (frame.table) selectTable(frame.table)
}, { immediate: true })

watch(mode, learningMode => {
  const { step, frame, finished } = store.work.guided
  if (learningMode === 'guided' && step === 0 && frame === 0 && !finished) modelTab.value = 'mld'
})
</script>

<style scoped src="./modelActivity.css"></style>

<style scoped>
.business-rules { margin-bottom: 12px; padding: 8px 11px; border: 1px solid var(--labo-line); border-radius: 7px; font-size: .85rem; }
.business-rules summary { cursor: pointer; color: var(--labo-accent); font-weight: 650; }
.business-rules p { margin-top: 5px; }
.locked-key { margin-top: 5px; font-size: .8rem; color: var(--labo-muted); }
.help-list { margin: 12px 0 0 20px; }
.help-list li + li { margin-top: 7px; }
</style>
