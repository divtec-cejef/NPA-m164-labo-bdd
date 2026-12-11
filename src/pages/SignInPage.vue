<template>
  <section class="sign-in">
    <header class="page-heading">
      <div class="heading-icon"><v-icon icon="mdi-school-outline" size="26" /></div>
      <h1>Connexion formateur</h1>
    </header>
    <form v-if="supabase" class="sign-in-form" @submit.prevent="connect">
      <v-text-field v-model.trim="email" label="Adresse e-mail" type="email" autocomplete="username" required />
      <v-text-field v-model="password" label="Mot de passe" type="password" autocomplete="current-password" required />
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4" role="alert">{{ error }}</v-alert>
      <v-btn color="primary" type="submit" :loading="isSigningIn">Se connecter</v-btn>
    </form>
    <v-alert v-else type="info" variant="tonal">La connexion formateur est disponible avec Supabase.</v-alert>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/services/supabase'
import { useAuthStore } from '@/stores/authStore'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const email = ref('')
const password = ref('')
const error = ref('')
const isSigningIn = ref(false)

async function connect () {
  if (isSigningIn.value) return

  isSigningIn.value = true
  error.value = ''
  try {
    const result = await auth.signIn(email.value, password.value)
    if (result) {
      error.value = result
    } else if (route.name === 'sign-in') {
      await router.replace({ name: 'instructor', params: { courseId: route.params.courseId } })
    }
  } finally {
    password.value = ''
    isSigningIn.value = false
  }
}
</script>
