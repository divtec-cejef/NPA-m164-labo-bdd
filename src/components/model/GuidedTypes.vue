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
    <h2 id="guided-heading" aria-live="polite">{{ store.guidedStep.title }}</h2>
    <p aria-live="polite">{{ store.guidedFrame.text }}</p>

    <ul v-if="store.guidedFrame.assignments" class="guided-assignments">
      <li v-for="assignment in store.guidedFrame.assignments" :key="assignment.name">
        <strong>{{ assignment.label }}</strong> · <code>{{ formatType(assignment.type) }}</code>
      </li>
    </ul>

    <aside v-if="store.guidedFrame.note" class="guided-note" :aria-label="store.guidedFrame.note.title">
      <strong>{{ store.guidedFrame.note.title }}</strong>
      <p>{{ store.guidedFrame.note.text }}</p>
    </aside>

    <figure v-if="example?.kind === 'record'" class="example-card">
      <figcaption>Une ligne de la table Dresseur</figcaption>
      <v-table density="compact">
        <thead><tr><th v-for="column in trainerColumns" :key="column" scope="col">{{ column }}</th></tr></thead>
        <tbody><tr><td v-for="column in trainerColumns" :key="column">{{ formatCell(trainerRecord.values[column]) }}</td></tr></tbody>
      </v-table>
    </figure>

    <figure v-else-if="example?.kind === 'keys'" class="example-card">
      <figcaption>Référence de l’individu au dresseur</figcaption>
      <div class="key-pair">
        <div>Individu.fk_dresseur <code>{{ formatType(example.foreignType) }}</code></div>
        <v-icon icon="mdi-arrow-right" aria-hidden="true" />
        <div>Dresseur.pk_dresseur <code>{{ formatType(example.primaryType) }}</code></div>
      </div>
      <p class="example-output" :class="exampleKeysMatch ? 'accepted' : 'refused'">
        <v-icon :icon="exampleKeysMatch ? 'mdi-check-circle-outline' : 'mdi-close-circle-outline'" size="18" aria-hidden="true" />
        {{ exampleKeysMatch ? 'Clés compatibles' : 'Clés incompatibles' }}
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
const exampleKeysMatch = computed(() => example.value?.kind === 'keys' &&
  formatType(example.value.foreignType) === formatType(example.value.primaryType))
const trainerRecord = initialRecords().Dresseur[0]
const trainerColumns = pokemonModel.Dresseur.map(field => field.name)
const atStart = computed(() => store.work.guided.step === 0 && store.work.guided.frame === 0)

const results = computed(() => example.value?.kind === 'values' ? example.value.cases.map(item => ({
  ...item, ...parseInput(item.type, item.input),
})) : [])
</script>

<style scoped>
.guided {
  padding: 16px;
  border: 1px solid var(--labo-line);
  border-radius: 11px;
  background: var(--labo-guide);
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
.guided-assignments { margin: 8px 0 0 20px; font-size: .9rem; }
.guided-note, .guided-requirement {
  margin-top: 10px;
  padding: 8px 12px;
  border: 1px solid var(--labo-note-line);
  border-inline-start: 4px solid var(--labo-note-accent);
  border-radius: 6px;
  background: var(--labo-note-bg);
  color: var(--labo-note-ink);
}
.guided-note { font-size: .9rem; }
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
.key-pair { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.key-pair > div { display: grid; gap: 3px; padding: 6px 9px; border: 1px solid var(--labo-line); border-radius: 5px; }
.example-output { flex-basis: 100%; font-weight: 600; margin-top: 4px; }
.accepted { color: var(--labo-success); }
.refused { color: var(--labo-error); }
.finish-status { margin-top: 10px; }
</style>
