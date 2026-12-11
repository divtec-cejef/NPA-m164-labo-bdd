<template>
  <nav aria-label="Cours et activités" class="course-nav">
    <ul>
      <li v-for="course in courses" :key="course.id" :class="{ 'nav-current': course.id === courseId }">
        <div class="nav-course">
          <RouterLink
            :to="{ name: inManagement ? 'instructor' : 'course', params: { courseId: course.id } }"
            @click="openCourses.add(course.id); emit('navigate')"
          >
            <v-icon icon="mdi-book-open-page-variant-outline" size="21" />
            {{ course.id }}. {{ course.title }}
          </RouterLink>
          <button
            type="button"
            :aria-label="`Activités de « ${course.title} »`"
            :aria-expanded="openCourses.has(course.id)"
            :aria-controls="`course-nav-${course.id}`"
            @click="toggleCourse(course.id)"
          >
            <v-icon :icon="openCourses.has(course.id) ? 'mdi-chevron-down' : 'mdi-chevron-right'" size="20" />
          </button>
        </div>
        <ul v-show="openCourses.has(course.id)" :id="`course-nav-${course.id}`" class="nav-activities">
          <li v-for="activity in visibleActivities(course)" :key="activity.id">
            <span v-if="access(activity) === 'locked'" class="nav-activity is-locked">
              <v-icon icon="mdi-lock-outline" size="16" />
              {{ activity.id }} {{ activity.title }} <span class="sr-only">(verrouillée)</span>
            </span>
            <RouterLink
              v-else
              class="nav-activity"
              :aria-current-value="route.query.corrige === '1' ? 'false' : 'page'"
              :to="{ name: 'activity', params: { courseId: course.id, activityId: activity.id } }"
              @click="emit('navigate')"
            >
              <v-icon icon="mdi-circle-small" size="19" />
              {{ activity.id }} {{ activity.title }}
            </RouterLink>
            <ul v-if="access(activity) === 'open' && correctionAvailable(activity.id, settings.published?.[activity.id])" class="nav-corrections">
              <li>
                <RouterLink
                  class="nav-activity nav-correction"
                  exact-active-class="nav-correction-route"
                  :aria-current-value="route.query.corrige === '1' ? 'page' : 'false'"
                  :to="{ name: 'activity', params: { courseId: course.id, activityId: activity.id }, query: { corrige: '1' } }"
                  @click="emit('navigate')"
                >
                  <v-icon icon="mdi-circle-small" size="17" />
                  Voir le corrigé
                </RouterLink>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { courses } from '@/activities/catalogue'
import type { Activity, Course } from '@/activities/catalogue'
import { activityAccess, correctionAvailable } from '@/activities/settings'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const props = defineProps<{ courseId: Course['id'], inManagement: boolean }>()
const emit = defineEmits<{ navigate: [] }>()
const route = useRoute()
const auth = useAuthStore()
const settings = useSettingsStore()
const openCourses = reactive(new Set<Course['id']>())

watch(() => props.courseId, id => openCourses.add(id), { immediate: true })

function toggleCourse (id: Course['id']) {
  if (openCourses.has(id)) openCourses.delete(id)
  else openCourses.add(id)
}

function access (activity: Activity) {
  return activityAccess(settings.published?.[activity.id], auth.isInstructor)
}

function visibleActivities (course: Course) {
  return course.activities.filter(activity => access(activity) !== 'hidden')
}
</script>
