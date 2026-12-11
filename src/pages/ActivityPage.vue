<template>
  <article v-if="course && activity" class="activity-page">
    <RouterLink :to="{ name: 'course', params: { courseId: course.id } }" class="back-link">
      <v-icon icon="mdi-arrow-left" size="19" /> Cours {{ course.id }}
    </RouterLink>
    <header class="page-heading">
      <div class="heading-icon"><v-icon :icon="activity.icon" size="26" /></div>
      <div>
        <h1>{{ activity.id }} — {{ activity.title }}</h1>
        <p class="context-label mt-2">À venir</p>
      </div>
    </header>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { findActivity, findCourse } from '@/activities/catalogue'

const route = useRoute()
const course = computed(() => findCourse(route.params.courseId))
const activity = computed(() => course.value && findActivity(course.value, route.params.activityId))
</script>
