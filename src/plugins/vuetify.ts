import '@fontsource-variable/inter'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { readThemePreference } from '@/services/themePreference'
import '@/styles/main.css'

export default createVuetify({
  theme: {
    defaultTheme: readThemePreference(),
    themes: {
      labo: {
        dark: false,
        colors: {
          background: '#f4f7fa',
          surface: '#ffffff',
          primary: '#096a74',
          'on-primary': '#ffffff',
          secondary: '#365772',
          error: '#a12636',
          success: '#146a4d',
        },
      },
      laboDark: {
        dark: true,
        colors: {
          background: '#101b24',
          'on-background': '#e4eff5',
          surface: '#172630',
          'on-surface': '#e4eff5',
          primary: '#83d7dc',
          'on-primary': '#102b30',
          secondary: '#abc7df',
          'on-secondary': '#142d42',
          error: '#ffb3be',
          'on-error': '#420a18',
          success: '#8de1b0',
          'on-success': '#062818',
          warning: '#ffd185',
          'on-warning': '#392207',
        },
      },
    },
  },
})
