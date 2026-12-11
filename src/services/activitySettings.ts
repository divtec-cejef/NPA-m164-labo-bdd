import { activities } from '@/activities/catalogue'
import type { Course } from '@/activities/catalogue'
import { settingOptions } from '@/activities/settings'
import type { SettingsByActivity, SettingsChange } from '@/activities/settings'
import { supabase } from './supabase'

export async function readSettings (): Promise<SettingsByActivity> {
  if (!supabase) throw new Error('Supabase manque dans la configuration.')

  const { data, error } = await supabase.from('activity_settings')
    .select('activity_id,is_visible,is_locked,show_correction,guided_mode')
  if (error) throw error

  const settings: SettingsByActivity = {}
  for (const { id } of activities) {
    const row = data.find(row => row.activity_id === id)
    if (!row || settingOptions.some(({ key }) => typeof row[key] !== 'boolean')) {
      throw new Error('Les réglages du catalogue sont incomplets.')
    }
    const { is_visible, is_locked, show_correction, guided_mode } = row
    settings[id] = { is_visible, is_locked, show_correction, guided_mode }
  }
  return settings
}

export async function publishSettings (courseId: Course['id'], changes: SettingsChange[]) {
  if (!supabase) throw new Error('Supabase manque dans la configuration.')

  const { error } = await supabase.rpc('publish_activity_settings', {
    course_id: courseId,
    changes,
  })
  if (error) throw error
}

export function subscribeToSettings (refresh: () => void) {
  if (!supabase) return

  let timer: ReturnType<typeof setTimeout>
  function scheduleRefresh () {
    clearTimeout(timer)
    timer = setTimeout(refresh, 80)
  }

  supabase.channel('activity-settings')
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'activity_settings' }, scheduleRefresh)
    .subscribe(status => {
      if (status === 'SUBSCRIBED') scheduleRefresh()
    })

  window.addEventListener('online', scheduleRefresh)
}
