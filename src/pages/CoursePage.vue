<template>
  <template v-if="course">
    <header class="page-heading">
      <div class="heading-icon"><v-icon icon="mdi-book-open-page-variant-outline" size="26" /></div>
      <div>
        <p class="context-label">Cours {{ course.id }}</p>
        <h1>{{ course.title }}</h1>
      </div>
    </header>

    <v-alert v-if="accessMessage" type="info" variant="tonal" class="mb-5" role="status">
      {{ accessMessage }}
    </v-alert>
    <v-progress-linear v-if="settings.isLoading && !settings.published" indeterminate color="primary" aria-label="Chargement des activités" />
    <section v-else-if="settings.published || auth.isInstructor" aria-labelledby="activities-heading">
      <h2 id="activities-heading" class="section-title">Activités</h2>
      <ul v-if="listedActivities.length" class="activity-list">
        <li v-for="{ activity, access } in listedActivities" :key="activity.id">
          <component
            :is="access === 'open' ? RouterLink : 'div'"
            :to="access === 'open' ? { name: 'activity', params: { courseId: course.id, activityId: activity.id } } : undefined"
            class="activity-card"
            :class="{ 'is-locked': access === 'locked' }"
          >
            <div class="activity-icon"><v-icon :icon="activity.icon" size="25" /></div>
            <div class="activity-card-title">
              <span>{{ activity.id }}</span>
              <strong>{{ activity.title }}</strong>
            </div>
            <span v-if="access === 'locked'" class="activity-status">
              <v-icon icon="mdi-lock-outline" size="17" /> Verrouillée
            </span>
            <span v-else class="activity-status">
              {{ isInteractiveActivity(activity.id) ? 'Ouvrir' : 'À venir' }} <v-icon icon="mdi-arrow-right" size="19" />
            </span>
          </component>
        </li>
      </ul>
      <p v-else class="empty-state">Aucune activité visible pour ce cours.</p>
    </section>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { findCourse, isInteractiveActivity } from '@/activities/catalogue'
import { activityAccess } from '@/activities/settings'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const route = useRoute()
const settings = useSettingsStore()
const auth = useAuthStore()
const course = computed(() => findCourse(route.params.courseId))
const listedActivities = computed(() => (course.value?.activities ?? [])
  .map(activity => ({ activity, access: activityAccess(settings.published?.[activity.id], auth.isInstructor) }))
  .filter(({ access }) => access !== 'hidden'),
)

const accessMessage = computed(() => {
  if (route.query.access === 'locked') return 'Cette activité est verrouillée.'
  if (route.query.access === 'hidden') return 'Cette activité n’est pas disponible.'
  if (route.query.access === 'unavailable') return 'Les réglages doivent être chargés avant d’ouvrir l’activité.'
  return ''
})
</script>
