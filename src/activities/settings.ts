import type { Activity } from './catalogue'

export const settingOptions = [
  {
    key: 'is_visible',
    label: 'Visible dans le menu',
    icon: 'mdi-eye-outline',
    description: 'Affiche l’activité dans le menu et autorise son accès si elle est déverrouillée.',
  },
  {
    key: 'is_locked',
    label: 'Verrouillée',
    icon: 'mdi-lock-outline',
    description: 'Empêche les apprentis d’ouvrir l’activité, y compris par lien direct.',
  },
  {
    key: 'show_correction',
    label: 'Afficher la correction',
    icon: 'mdi-file-check-outline',
    description: 'Autorise l’accès au corrigé lorsqu’il sera disponible.',
  },
  {
    key: 'guided_mode',
    label: 'Mode guidé',
    icon: 'mdi-map-marker-path',
    description: 'Active la découverte guidée à l’ouverture lorsqu’elle sera disponible.',
  },
] as const

export type ActivitySettings = Record<typeof settingOptions[number]['key'], boolean>
export type SettingsByActivity = Partial<Record<Activity['id'], ActivitySettings>>
export type SettingsChange = { activity_id: Activity['id'] } & Partial<ActivitySettings>

export const initialSettings: ActivitySettings = {
  is_visible: true,
  is_locked: false,
  show_correction: false,
  guided_mode: false,
}

export function activityAccess (settings: ActivitySettings | undefined, isInstructor: boolean) {
  if (isInstructor) return 'open'
  if (!settings?.is_visible) return 'hidden'
  return settings.is_locked ? 'locked' : 'open'
}

const activitiesWithCorrection: ReadonlySet<Activity['id']> = new Set(['4.1', '4.2'])

export function correctionAvailable (activityId: Activity['id'], settings?: ActivitySettings) {
  return activitiesWithCorrection.has(activityId) && settings?.show_correction === true
}
