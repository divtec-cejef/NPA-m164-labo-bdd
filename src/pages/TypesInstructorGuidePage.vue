<template>
  <article class="guide-page">
    <header class="mb-3">
      <p class="context-label">4.1 — Attribuer les types de données</p>
      <h1>Guide du formateur</h1>
    </header>
    <TypesInstructorGuide />
  </article>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import TypesInstructorGuide from '@/components/model/TypesInstructorGuide.vue'

const initialTitle = document.title
onMounted(() => { document.title = 'Guide du formateur · Activité 4.1' })
onUnmounted(() => { document.title = initialTitle })
</script>

<style scoped>
.guide-page {
  max-width: 760px;
  margin: 20px auto;
  padding: clamp(16px, 4vw, 30px);
  border: 1px solid var(--labo-line);
  border-radius: 12px;
  background: var(--labo-surface);
}
</style>
