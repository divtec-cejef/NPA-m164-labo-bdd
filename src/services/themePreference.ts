const themePreferenceKey = 'labo:theme'

export type LaboTheme = 'labo' | 'laboDark'

export function readThemePreference (): LaboTheme {
  try {
    return localStorage.getItem(themePreferenceKey) === 'laboDark' ? 'laboDark' : 'labo'
  } catch {
    return 'labo'
  }
}

export function saveThemePreference (theme: LaboTheme) {
  try {
    localStorage.setItem(themePreferenceKey, theme)
  } catch {
    // Le thème reste actif pour la session si le stockage est indisponible.
  }
}

export function isThemePreferenceChange (event: StorageEvent) {
  return event.key === themePreferenceKey || event.key === null
}
