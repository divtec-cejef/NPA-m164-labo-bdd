<template>
  <section class="guided" aria-labelledby="guided-constraints-heading">
    <header>
      <p class="context-label">Découverte guidée</p>
      <v-btn variant="text" prepend-icon="mdi-restart" size="small" @click="emit('restart')">Recommencer le tutoriel</v-btn>
    </header>
    <ol class="guided-steps" aria-label="Étapes du tutoriel">
      <li
        v-for="(step, index) in guidedConstraintSteps" :key="step.title"
        :aria-current="index === store.work.guided.step ? 'step' : undefined"
        :class="{ complete: index < store.work.guided.step }" :title="step.title"
      >
        Étape {{ index + 1 }}
      </li>
    </ol>
    <h2 id="guided-constraints-heading" aria-live="polite">{{ store.guidedStep.title }}</h2>
    <div aria-live="polite">
      <p v-if="frame.text" class="guided-description">{{ frame.text }}</p>
      <div v-if="frame.demo" class="guided-demo">
        <div v-for="experiment in results" :key="experiment.label">
          <p v-if="experiment.description" class="guided-description mb-1">{{ experiment.description }}</p>
          <v-table density="compact">
            <caption>Table {{ experiment.table }} · {{ experiment.label }}</caption>
            <thead>
              <tr>
                <th v-for="column in experiment.columns" :key="column" scope="col">{{ column }}</th>
                <th scope="col">Enregistrement</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in experiment.results" :key="index">
                <td v-for="column in experiment.columns" :key="column" :class="{ 'null-value': item.values[column] === null }">
                  {{ formatCell(item.values[column]) }}
                </td>
                <td :class="item.accepted ? 'accepted' : 'refused'">{{ item.accepted ? 'Acceptée' : `Refusée. ${item.error}` }}</td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </div>
      <p v-if="frame.observation" class="guided-observation">{{ frame.observation }}</p>
    </div>

    <footer class="guided-actions">
      <v-btn variant="text" prepend-icon="mdi-chevron-left" :disabled="atStart" @click="store.moveGuided(-1)">Précédent</v-btn>
      <v-btn v-if="!store.lastGuidedFrame" color="primary" append-icon="mdi-chevron-right" @click="store.moveGuided(1)">Suivant</v-btn>
      <v-btn v-else color="primary" @click="store.finishGuided()">Terminer le tutoriel</v-btn>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { constraintDemonstration, guidedConstraintSteps } from '@/activities/constraints/guided'
import { formatCell } from '@/domain/dataTypes'
import { useConstraintsActivityStore } from '@/stores/constraintsActivityStore'

const emit = defineEmits<{ restart: [] }>()
const store = useConstraintsActivityStore()
const frame = computed(() => store.guidedFrame)
const atStart = computed(() => store.work.guided.step === 0 && store.work.guided.frame === 0)
const results = computed(() => frame.value.demo ? constraintDemonstration(frame.value.demo) : [])
</script>

<style scoped src="./guidedActivity.css"></style>

<style scoped>
.guided-description, .guided-observation { font-size: .92rem; }
.guided-observation, .guided-demo { margin-top: 10px; }
.guided-demo { display: grid; gap: 8px; }
.guided-demo .v-table { min-width: 0; border: 1px solid var(--labo-line); border-radius: 6px; background: var(--labo-panel); }
.guided-demo caption { padding: 6px 9px; text-align: start; font-weight: 650; }
.guided-demo th { white-space: nowrap; }
.guided-demo td { padding-block: 5px; }
.null-value { color: var(--labo-muted); font-style: italic; }
.accepted { color: var(--labo-success); }
.refused { color: var(--labo-error); }
</style>
