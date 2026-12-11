import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import type { Course } from '@/activities/catalogue'
import { initialSettings } from '@/activities/settings'
import type { SettingsByActivity, SettingsChange } from '@/activities/settings'
import { publishSettings, readSettings, subscribeToSettings } from '@/services/activitySettings'
import { supabase } from '@/services/supabase'

export const useSettingsStore = defineStore('settings', () => {
  const published = shallowRef<SettingsByActivity>()
  const isLoading = ref(false)
  const loadError = ref('')
  let pending = Promise.resolve(false)
  let isListening = false
  let pendingCount = 0

  function refresh () {
    pendingCount++
    isLoading.value = true
    // A refresh requested during a read needs to observe a possibly newer publication.
    pending = pending.then(async () => {
      try {
        published.value = await readSettings()
        loadError.value = ''
        return true
      } catch {
        loadError.value = supabase
          ? 'Impossible de charger les réglages des activités.'
          : 'Supabase doit être configuré pour charger les réglages des activités.'
        return false
      } finally {
        pendingCount--
        isLoading.value = pendingCount > 0
      }
    })
    return pending
  }

  function startListening () {
    if (isListening) return
    isListening = true
    subscribeToSettings(refresh)
    if (!published.value && !isLoading.value) void refresh()
  }

  async function publish (courseId: Course['id'], changes: SettingsChange[]) {
    try {
      await publishSettings(courseId, changes)
    } catch {
      return false
    }

    const updated = { ...published.value }
    for (const { activity_id, ...patch } of changes) {
      updated[activity_id] = { ...initialSettings, ...updated[activity_id], ...patch }
    }
    published.value = updated
    void refresh()
    return true
  }

  return { published, isLoading, loadError, refresh, startListening, publish }
})
