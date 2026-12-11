<template>
  <v-app>
    <a class="skip-link" href="#workspace">Aller au contenu</a>
    <main v-if="inStandaloneGuide" id="workspace" class="guide-window" tabindex="-1">
      <RouterView v-if="auth.isInstructor" />
    </main>
    <header v-else class="app-header">
      <div class="brand">
        <v-btn
          v-if="mobile"
          icon="mdi-menu"
          variant="text"
          aria-label="Menu des cours"
          aria-controls="course-menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        />
        <div class="brand-icon"><v-icon icon="mdi-database-outline" size="29" /></div>
        <div>
          <div class="brand-title">Labo base de données <span>— Module 164</span></div>
          <div class="brand-subtitle">Apprendre les bases de données pas à pas</div>
        </div>
      </div>
      <div class="header-actions">
        <v-chip v-if="auth.isInstructor" color="primary" variant="tonal" prepend-icon="mdi-school-outline">
          Mode formateur actif
        </v-chip>
        <v-btn
          :icon="isDark ? 'mdi-white-balance-sunny' : 'mdi-weather-night'"
          variant="text"
          aria-label="Mode sombre"
          :aria-pressed="isDark"
          :title="isDark ? 'Activer le mode clair' : 'Activer le mode sombre'"
          @click="toggleTheme"
        />
        <v-btn
          :to="{ name: auth.isInstructor ? 'instructor' : 'sign-in', params: { courseId: course.id } }"
          icon="mdi-cog-outline"
          variant="text"
          aria-label="Réglages du formateur"
        />
      </div>
    </header>

    <div v-if="!inStandaloneGuide" class="app-layout">
      <aside id="course-menu" v-show="!mobile || menuOpen" class="sidebar">
        <CourseNav
          v-if="route.matched.length"
          :course-id="course.id"
          :in-management="inManagement"
          @navigate="menuOpen = false"
        />
      </aside>
      <main id="workspace" tabindex="-1" class="workspace">
        <nav class="course-tabs" aria-label="Choisir un cours">
          <RouterLink
            v-for="item in courses"
            :key="item.id"
            :to="{ name: inManagement ? 'instructor' : 'course', params: { courseId: item.id } }"
            :class="{ 'selected-tab': item.id === course.id }"
            :aria-current="item.id === course.id ? 'true' : undefined"
          >
            <v-icon icon="mdi-book-open-page-variant-outline" size="20" />
            {{ item.id }}. {{ item.title }}
          </RouterLink>
        </nav>
        <div class="page-body">
          <v-alert
            v-if="settings.loadError && route.name !== 'sign-in' && route.name !== 'not-found'"
            type="error"
            variant="tonal"
            class="mb-6"
            role="alert"
          >
            {{ settings.loadError }}
            <v-btn size="small" variant="text" :loading="settings.isLoading" @click="settings.refresh()">
              Réessayer
            </v-btn>
          </v-alert>
          <RouterView />
        </div>
      </main>
    </div>
  </v-app>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay, useTheme } from 'vuetify'
import { courses, findActivity, findCourse } from '@/activities/catalogue'
import { activityAccess } from '@/activities/settings'
import CourseNav from '@/components/CourseNav.vue'
import { isThemePreferenceChange, readThemePreference, saveThemePreference } from '@/services/themePreference'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const auth = useAuthStore()
const settings = useSettingsStore()
const route = useRoute()
const router = useRouter()
const { smAndDown: mobile } = useDisplay()
const theme = useTheme()
const isDark = computed(() => theme.current.value.dark)
const menuOpen = ref(false)
const course = computed(() => findCourse(route.params.courseId) ?? courses[0])
const inManagement = computed(() => route.name === 'instructor')
const inStandaloneGuide = computed(() => route.name === 'types-instructor-guide')

function toggleTheme () {
  const nextTheme = isDark.value ? 'labo' : 'laboDark'
  theme.change(nextTheme)
  saveThemePreference(nextTheme)
}

function synchronizeTheme (event: StorageEvent) {
  if (isThemePreferenceChange(event)) theme.change(readThemePreference())
}

onMounted(() => window.addEventListener('storage', synchronizeTheme))
onUnmounted(() => window.removeEventListener('storage', synchronizeTheme))

watch(() => route.matched, matched => {
  if (matched.length && !inStandaloneGuide.value) settings.startListening()
}, { immediate: true })

watch(() => auth.isInstructor, (isInstructor, wasInstructor) => {
  if (wasInstructor && !isInstructor) {
    const activity = findActivity(course.value, route.params.activityId)
    if (inManagement.value || inStandaloneGuide.value || (activity && activityAccess(settings.published?.[activity.id], false) !== 'open')) {
      void router.replace({ name: 'course', params: { courseId: course.value.id } })
    }
  }
})
</script>

<style scoped>
.guide-window { padding-inline: 16px; }
</style>
