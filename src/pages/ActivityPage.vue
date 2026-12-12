<template>
  <article v-if="course && activity" class="activity-page" :class="{ 'interactive-activity': isInteractiveActivity(activity.id) }">
    <RouterLink :to="{ name: 'course', params: { courseId: course.id } }" class="back-link">
      <v-icon icon="mdi-arrow-left" size="19" /> Cours {{ course.id }}
    </RouterLink>
    <header class="page-heading">
      <div class="heading-icon"><v-icon :icon="activity.icon" size="26" /></div>
      <div>
        <h1>{{ activity.id }} — {{ activity.title }}</h1>
        <p v-if="activity.id === '4.1'" class="page-description">Complète les types du MLD Pokémon et teste leurs effets sur la saisie.</p>
        <p v-else-if="activity.id === '4.2'" class="page-description">Complète le MLD Pokémon et teste l’effet des contraintes sur les données.</p>
        <p v-else class="context-label mt-2">À venir</p>
      </div>
    </header>
    <TypesActivity v-if="activity.id === '4.1'" />
    <ConstraintsActivity v-else-if="activity.id === '4.2'" />
  </article>
</template>

<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import { findActivity, findCourse, isInteractiveActivity } from '@/activities/catalogue'

const TypesActivity = defineAsyncComponent(() => import('@/components/model/TypesActivity.vue'))
const ConstraintsActivity = defineAsyncComponent(() => import('@/components/model/ConstraintsActivity.vue'))
const route = useRoute()
const course = computed(() => findCourse(route.params.courseId))
const activity = computed(() => course.value && findActivity(course.value, route.params.activityId))
</script>

<style scoped>
.interactive-activity {
  padding: 0;
  border: 0;
  background: transparent;
}

.interactive-activity .back-link {
  margin-bottom: 12px;
}

.interactive-activity .page-heading {
  margin-bottom: 16px;
}
</style>
