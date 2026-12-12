import { createRouter, createWebHistory } from 'vue-router'
import { findActivity, findCourse, isInteractiveActivity } from '@/activities/catalogue'
import { activityAccess } from '@/activities/settings'
import ActivityPage from '@/pages/ActivityPage.vue'
import CoursePage from '@/pages/CoursePage.vue'
import InstructorPage from '@/pages/InstructorPage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import SignInPage from '@/pages/SignInPage.vue'
import { useAuthStore } from '@/stores/authStore'
import { useSettingsStore } from '@/stores/settingsStore'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: { name: 'course', params: { courseId: '1' } } },
    { path: '/cours/:courseId', name: 'course', component: CoursePage },
    { path: '/cours/:courseId/activites/:activityId', name: 'activity', component: ActivityPage },
    {
      path: '/cours/:courseId/activites/4.1/guide',
      name: 'types-instructor-guide',
      component: () => import('@/pages/TypesInstructorGuidePage.vue'),
    },
    { path: '/cours/:courseId/connexion', name: 'sign-in', component: SignInPage },
    { path: '/cours/:courseId/gestion', name: 'instructor', component: InstructorPage },
    { path: '/introuvable', name: 'not-found', component: NotFoundPage },
    { path: '/:pathMatch(.*)*', component: NotFoundPage },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to, from) => {
  if (!('courseId' in to.params)) return

  const course = findCourse(to.params.courseId)
  if (!course) return { name: 'not-found' }
  if (to.name === 'course') return

  const auth = useAuthStore()
  await auth.ready
  const params = { courseId: course.id }

  if (to.name === 'types-instructor-guide') {
    if (course.id !== '4') return { name: 'not-found' }
    if (!auth.isInstructor) return { name: 'sign-in', params }
    return
  }
  if (to.name === 'instructor' && !auth.isInstructor) return { name: 'sign-in', params }
  if (to.name === 'sign-in' && auth.isInstructor) return { name: 'instructor', params }
  if (to.name !== 'activity') return

  const activity = findActivity(course, to.params.activityId)
  if (!activity) return { name: 'not-found' }
  // Fermer le corrigé conserve l’accès de l’activité déjà ouverte.
  if (to.path === from.path && from.query.corrige === '1' && to.query.corrige === undefined) return
  if (auth.isInstructor && !isInteractiveActivity(activity.id)) return

  const settings = useSettingsStore()
  const loaded = await settings.refresh()
  if (auth.isInstructor) return
  if (!loaded) return { name: 'course', params, query: { access: 'unavailable' } }

  const access = activityAccess(settings.published?.[activity.id], false)
  if (access !== 'open') return { name: 'course', params, query: { access } }
})

export default router
