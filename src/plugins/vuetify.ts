import '@fontsource-variable/inter'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import '@/styles/main.css'

export default createVuetify({
  theme: {
    defaultTheme: 'labo',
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
    },
  },
})
