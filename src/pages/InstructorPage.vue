<template>
  <template v-if="course && auth.isInstructor">
    <header class="page-heading">
      <div class="heading-icon"><v-icon icon="mdi-tune-variant" size="28" /></div>
      <div>
        <p class="context-label">Cours {{ course.id }}</p>
        <h1>Gestion des activités du jour</h1>
        <p class="page-description">Choisis les activités que les apprentis peuvent voir et ouvrir.</p>
      </div>
    </header>

    <div class="management-actions">
      <v-btn
        variant="outlined"
        prepend-icon="mdi-eye-outline"
        :disabled="!settings.published || isSaving || isSigningOut"
        @click="setAll(true)"
      >Tout cocher</v-btn>
      <v-btn
        variant="outlined"
        prepend-icon="mdi-eye-off-outline"
        :disabled="!settings.published || isSaving || isSigningOut"
        @click="setAll(false)"
      >Tout décocher</v-btn>
      <v-btn
        color="primary"
        prepend-icon="mdi-content-save-outline"
        :loading="isSaving"
        :disabled="!changes.length || isSigningOut"
        @click="save"
      >Enregistrer</v-btn>
      <v-btn
        variant="text"
        prepend-icon="mdi-logout"
        :loading="isSigningOut"
        :disabled="isSaving"
        @click="leave"
      >Quitter le mode formateur</v-btn>
    </div>

    <p v-if="changes.length" class="draft-status" role="status">
      <v-icon icon="mdi-pencil-outline" size="17" /> Modifications non enregistrées
    </p>
    <v-alert v-if="message" :type="message.type" variant="tonal" class="mb-4" :role="message.type === 'error' ? 'alert' : 'status'">
      {{ message.text }}
    </v-alert>
    <v-progress-linear
      v-if="settings.isLoading && !settings.published"
      indeterminate
      color="primary"
      aria-label="Chargement des réglages"
    />

    <div v-if="settings.published" class="management-layout">
      <v-table class="management-table" density="comfortable">
        <caption class="sr-only">Réglages des activités du cours {{ course.id }}</caption>
        <thead>
          <tr>
            <th scope="col">Activité</th>
            <th v-for="option in settingOptions" :key="option.key" scope="col" class="text-center">
              <v-icon :icon="option.icon" size="20" />
              <span>{{ option.label }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.activity.id">
            <th scope="row">
              <RouterLink
                class="management-link"
                :to="{ name: 'activity', params: { courseId: course.id, activityId: row.activity.id } }"
              >
                <span class="activity-icon"><v-icon :icon="row.activity.icon" size="22" /></span>
                <span>{{ row.activity.id }} {{ row.activity.title }}</span>
              </RouterLink>
            </th>
            <td v-for="option in settingOptions" :key="option.key">
              <v-switch
                :model-value="row.values[option.key]"
                :aria-label="`${option.label} — Activité ${row.activity.id}`"
                :disabled="isSaving || isSigningOut"
                color="primary"
                hide-details
                inset
                density="compact"
                @update:model-value="setValue(row.activity.id, option.key, $event === true)"
              />
            </td>
          </tr>
        </tbody>
      </v-table>

      <aside class="legend" aria-labelledby="legend-heading">
        <h2 id="legend-heading" class="section-title"><v-icon icon="mdi-information-outline" size="21" /> Légende</h2>
        <dl>
          <div v-for="option in settingOptions" :key="option.key">
            <dt><v-icon :icon="option.icon" size="18" /> {{ option.label }}</dt>
            <dd>{{ option.description }}</dd>
          </div>
        </dl>
        <p class="legend-state">Interrupteur à droite = activé<br>Interrupteur à gauche = désactivé</p>
      </aside>
    </div>
  </template>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onBeforeRouteLeave, useRoute } from 'vue-router'
import { findCourse } from '@/activities/catalogue'
import type { Activity, Course } from '@/activities/catalogue'
import { initialSettings, settingOptions } from '@/activities/settings'
import type { ActivitySettings, SettingsChange } from '@/activities/settings'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const route = useRoute()
const auth = useAuthStore()
const settings = useSettingsStore()
const course = computed(() => findCourse(route.params.courseId))
const draft = reactive<Partial<Record<Activity['id'], Partial<ActivitySettings>>>>({})
const messages = reactive<Partial<Record<Course['id'], { type: 'success' | 'error', text: string }>>>({})
const isSaving = ref(false)
const isSigningOut = ref(false)

const rows = computed(() => (course.value?.activities ?? []).map(activity => ({
  activity,
  values: { ...initialSettings, ...settings.published?.[activity.id], ...draft[activity.id] },
})))
const changes = computed<SettingsChange[]>(() => rows.value.flatMap(({ activity }) => {
  const patch = draft[activity.id]
  return patch ? [{ activity_id: activity.id, ...patch }] : []
}))
const message = computed(() => course.value && messages[course.value.id])

function setValue (id: Activity['id'], key: keyof ActivitySettings, value: boolean) {
  const published = settings.published?.[id]
  if (!published) return

  const patch = { ...draft[id] }
  if (value === published[key]) delete patch[key]
  else patch[key] = value

  if (Object.keys(patch).length) draft[id] = patch
  else delete draft[id]
  if (course.value) delete messages[course.value.id]
}

function setAll (value: boolean) {
  for (const { activity } of rows.value) {
    for (const { key } of settingOptions) {
      setValue(activity.id, key, value)
    }
  }
}

async function save () {
  const courseId = course.value?.id
  const submitted = changes.value
  if (!courseId || !submitted.length || isSaving.value || isSigningOut.value || !auth.isInstructor) return

  isSaving.value = true
  delete messages[courseId]
  try {
    if (!await settings.publish(courseId, submitted)) {
      messages[courseId] = { type: 'error', text: 'L’enregistrement a échoué. Tes modifications sont conservées ici. Tu peux réessayer.' }
      return
    }
    for (const { activity_id } of submitted) {
      delete draft[activity_id]
    }
    messages[courseId] = { type: 'success', text: 'Réglages enregistrés.' }
  } finally {
    isSaving.value = false
  }
}

function confirmDiscard () {
  return !Object.keys(draft).length || window.confirm('Quitter la gestion et abandonner les modifications non enregistrées ?')
}

async function leave () {
  const courseId = course.value?.id
  if (!courseId || isSigningOut.value || isSaving.value || !confirmDiscard()) return

  isSigningOut.value = true
  try {
    if (!await auth.signOut()) {
      messages[courseId] = { type: 'error', text: 'La déconnexion a échoué. Réessaie dans un instant.' }
    }
  } finally {
    isSigningOut.value = false
  }
}

onBeforeRouteLeave(() => !auth.isInstructor || (!isSaving.value && confirmDiscard()))
</script>
