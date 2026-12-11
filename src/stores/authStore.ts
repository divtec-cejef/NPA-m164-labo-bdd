import type { Session } from '@supabase/supabase-js'
import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { supabase } from '@/services/supabase'

export const useAuthStore = defineStore('auth', () => {
  const session = shallowRef<Session | null>(null)
  const isInstructor = computed(() => session.value?.user.app_metadata?.labo_role === 'instructor')

  const ready = new Promise<void>(resolve => {
    if (!supabase) {
      resolve()
      return
    }

    supabase.auth.onAuthStateChange((event, currentSession) => {
      session.value = currentSession
      if (event === 'INITIAL_SESSION') resolve()
    })
  })

  async function signIn (email: string, password: string) {
    if (!supabase) return 'La connexion formateur nécessite une configuration Supabase.'

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        return error.code === 'invalid_credentials'
          ? 'Adresse e-mail ou mot de passe incorrect.'
          : 'La connexion a échoué. Réessaie dans un instant.'
      }

      if (data.user?.app_metadata?.labo_role !== 'instructor') {
        await supabase.auth.signOut({ scope: 'local' })
        return 'Ce compte ne dispose pas des droits formateur.'
      }
      return null
    } catch {
      return 'La connexion a échoué. Réessaie dans un instant.'
    }
  }

  async function signOut () {
    if (!supabase) return false

    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      return !error
    } catch {
      return false
    }
  }

  return { isInstructor, ready, signIn, signOut }
})
