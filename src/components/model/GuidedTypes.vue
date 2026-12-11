<template>
  <section class="guided" aria-labelledby="guided-heading">
    <header>
      <p class="context-label">Découverte guidée</p>
      <v-btn variant="text" prepend-icon="mdi-restart" size="small" @click="store.restartGuided()">Recommencer le tutoriel</v-btn>
    </header>
    <ol class="guided-steps" aria-label="Étapes du tutoriel">
      <li
        v-for="(step, index) in guidedSteps" :key="step.title"
        :aria-current="index === store.work.guided.step ? 'step' : undefined"
        :class="{ complete: index < store.work.guided.step }"
        :title="step.title"
      >
        Étape {{ index + 1 }}
      </li>
    </ol>
    <v-progress-linear
      class="guided-progress" :model-value="stepProgress" color="primary" height="4" rounded
      aria-label="Progression dans l’étape"
    />
    <h2 id="guided-heading" aria-live="polite">{{ store.guidedStep.title }}</h2>
    <p aria-live="polite">{{ store.guidedFrame.text }}</p>

    <v-alert v-if="store.guidedFrame.attention" class="mt-3" type="warning" variant="tonal" density="compact" title="Attention">
      <strong>{{ store.guidedFrame.attention }}</strong>
    </v-alert>

    <figure v-if="example?.kind === 'field'" class="example-card field-example">
      <figcaption>Exemple dans le MLD · {{ example.table }}</figcaption>
      <div class="example-field" :class="{ 'show-type': example.type }">
        <span v-if="example.key" class="example-key">{{ example.key }}</span>
        <strong>{{ example.name }}</strong>
        <code v-if="example.type">{{ formatType(example.type) }}</code>
      </div>
    </figure>

    <figure v-else-if="example?.kind === 'record'" class="example-card">
      <figcaption>Une ligne de la table Dresseur</figcaption>
      <v-table density="compact">
        <thead><tr><th v-for="column in trainerColumns" :key="column" scope="col">{{ column }}</th></tr></thead>
        <tbody><tr><td v-for="column in trainerColumns" :key="column">{{ formatCell(trainerRecord.values[column]) }}</td></tr></tbody>
      </v-table>
    </figure>

    <figure v-else-if="example?.kind === 'keys'" class="example-card">
      <figcaption>Référence de l’individu au dresseur</figcaption>
      <div class="key-pair">
        <div>Individu.fk_dresseur <code>{{ example.matching ? 'INTEGER' : 'VARCHAR(10)' }}</code></div>
        <v-icon icon="mdi-arrow-right" aria-hidden="true" />
        <div>Dresseur.pk_dresseur <code>INTEGER</code></div>
      </div>
      <p class="example-output" :class="example.matching ? 'accepted' : 'refused'">
        <v-icon :icon="example.matching ? 'mdi-check-circle-outline' : 'mdi-close-circle-outline'" size="18" aria-hidden="true" />
        {{ example.matching ? 'Clés compatibles' : 'Clés incompatibles' }}
      </p>
    </figure>

    <div v-else-if="example?.kind === 'values'" class="example-card">
      <v-table density="compact" class="example-results">
        <caption>Exemples de saisie</caption>
        <thead><tr><th scope="col">Type</th><th scope="col">Valeur saisie</th><th scope="col">Résultat</th></tr></thead>
        <tbody>
          <tr v-for="item in results" :key="`${formatType(item.type)}:${item.input}`">
            <td><code>{{ formatType(item.type) }}</code></td>
            <td><code>{{ item.input }}</code></td>
            <td :class="item.error ? 'refused' : 'accepted'">{{ item.error ? `Refusée. ${item.error}` : `Acceptée · ${formatCell(item.value)}` }}</td>
          </tr>
        </tbody>
      </v-table>
    </div>

    <p v-if="store.lastGuidedFrame" class="finish-status" role="status">
      {{ store.validatedTables.length ? `Table validée · ${store.validatedTables[0]}` : 'Le bouton de fin s’active dès qu’une table est validée.' }}
    </p>
    <p v-if="store.guidedBlock" class="guided-requirement" role="status">{{ store.guidedBlock }}</p>
    <footer class="guided-actions">
      <v-btn variant="text" prepend-icon="mdi-chevron-left" :disabled="atStart" @click="store.moveGuided(-1)">Précédent</v-btn>
      <v-btn v-if="!store.lastGuidedFrame" color="primary" :disabled="!!store.guidedBlock" append-icon="mdi-chevron-right" @click="store.moveGuided(1)">Suivant</v-btn>
      <v-btn v-else color="primary" :disabled="store.validatedTables.length === 0" @click="store.finishGuided()">Terminer le tutoriel</v-btn>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { guidedSteps } from '@/activities/types/guided'
import { initialRecords } from '@/activities/types/scenario'
import { formatCell, formatType, parseInput } from '@/domain/dataTypes'
import { pokemonModel } from '@/domain/pokemonModel'
import { useTypesActivityStore } from '@/stores/typesActivityStore'

const store = useTypesActivityStore()
const example = computed(() => store.guidedFrame.example)
const trainerRecord = initialRecords().Dresseur[0]
const trainerColumns = pokemonModel.Dresseur.map(field => field.name)
const atStart = computed(() => store.work.guided.step === 0 && store.work.guided.frame === 0)
const stepProgress = computed(() => (store.work.guided.frame + 1) / store.guidedStep.frames.length * 100)

const results = computed(() => example.value?.kind === 'values' ? example.value.cases.map(item => ({
  ...item, ...parseInput(item.type, item.input),
})) : [])
</script>

<style scoped>
.guided {
  padding: 16px;
  border: 1px solid #abced6;
  border-radius: 11px;
  background: #f4fbfb;
}
.guided header, .guided-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
.guided h2 { font-size: 1.1rem; }
.guided > p { font-size: .92rem; }
.guided-actions { justify-content: flex-end; margin-top: 12px; }
.guided-steps {
  display: flex;
  flex-wrap: wrap;
  column-gap: 14px;
  row-gap: 4px;
  margin: 6px 0 8px;
  padding: 0;
  list-style: none;
}
.guided-steps li { color: var(--labo-muted); font-size: .78rem; white-space: nowrap; }
.guided-steps .complete { color: var(--labo-accent); }
.guided-steps [aria-current="step"] {
  color: var(--labo-accent);
  font-weight: 750;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.guided-progress { margin-bottom: 10px; }
.guided-requirement {
  margin-top: 10px;
  padding: 7px 9px;
  border-left: 3px solid #997021;
  background: #fff7e3;
  color: #64450e;
}
.example-card {
  margin-top: 12px;
  padding: 10px 12px;
  border: 1px solid var(--labo-line);
  border-radius: 8px;
  background: var(--labo-surface);
  font-size: .85rem;
}
.example-card figcaption, .example-results caption { text-align: start; color: var(--labo-muted); font-weight: 650; }
.example-results tbody td { padding-block: 4px; }
.example-field, .key-pair { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.example-field {
  width: min(100%, 320px);
  padding: 8px;
  border: 1px solid var(--labo-line);
  border-radius: 6px;
}
.example-field:not(.show-type) > *, .example-field.show-type code {
  padding: 2px 5px;
  border-radius: 4px;
  color: var(--labo-accent);
  background: var(--labo-tint);
}
.example-field code { margin-inline-start: auto; }
.example-key { font-size: .77rem; }
.key-pair > div { display: grid; gap: 3px; padding: 6px 9px; border: 1px solid var(--labo-line); border-radius: 5px; }
.example-output { flex-basis: 100%; font-weight: 600; margin-top: 4px; }
.accepted { color: #206649; }
.refused { color: #9b2734; }
.finish-status { margin-top: 10px; }
</style>
