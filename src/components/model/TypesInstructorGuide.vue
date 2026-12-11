<template>
  <dl class="instructor-guide">
    <div v-for="[question, answer] in instructorGuide" :key="question">
      <dt>{{ question }}</dt>
      <dd>{{ answer }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { instructorGuide } from '@/activities/types/guided'
</script>

<style scoped>
.instructor-guide > div { padding: 10px 0; border-bottom: 1px solid var(--labo-line); }
.instructor-guide > div:last-child { border-bottom: 0; }
.instructor-guide dt { font-weight: 700; }
.instructor-guide dd { margin-top: 3px; color: var(--labo-muted); }
</style>
