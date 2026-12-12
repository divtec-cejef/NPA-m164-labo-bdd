<template>
  <fieldset class="constraint-picker">
    <legend class="sr-only">Contraintes de {{ field.name }}</legend>
    <label class="required-choice">
      <input type="checkbox" :checked="selected.required" @change="changeRequired">
      Obligatoire
    </label>
    <label>
      Unicité
      <select :value="typeof selected.unique === 'number' ? 'group' : selected.unique" @change="changeUniqueness">
        <option value="none">Aucune</option>
        <option value="individual">Individuelle</option>
        <option value="group">Composite</option>
      </select>
    </label>
    <label v-if="typeof selected.unique === 'number'">
      Groupe d’unicité
      <select :value="selected.unique" @change="changeGroup">
        <option v-for="[number, members] in groups" :key="number" :value="number">
          {{ number }} · {{ members.join(', ') }}
        </option>
        <option value="new">Créer un groupe</option>
      </select>
    </label>
    <p v-if="typeof selected.unique === 'number' && groups.get(selected.unique)?.length === 1" class="group-note">
      Ajoute au moins un autre champ à ce groupe.
    </p>
  </fieldset>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { noConstraint, uniqueGroups } from '@/domain/constraints'
import type { FieldConstraint, ModelConstraints } from '@/domain/constraints'
import { fieldId } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'

const props = defineProps<{ table: TableName, field: ModelField, constraints: ModelConstraints }>()
const emit = defineEmits<{ change: [constraint: FieldConstraint] }>()
const selected = computed(() => props.constraints[fieldId(props.table, props.field)] ?? noConstraint)
const groups = computed(() => uniqueGroups(props.table, props.constraints))

function changeRequired (event: Event) {
  emit('change', { ...selected.value, required: (event.target as HTMLInputElement).checked })
}

function changeUniqueness (event: Event) {
  const value = (event.target as HTMLSelectElement).value
  const unique = value === 'group' ? groups.value.keys().next().value ?? 1 : value === 'individual' ? 'individual' : 'none'
  emit('change', { ...selected.value, unique })
}

function changeGroup (event: Event) {
  const value = (event.target as HTMLSelectElement).value
  let group = value === 'new' ? 1 : Number(value)
  if (value === 'new') {
    while (groups.value.has(group)) group++
  }
  emit('change', { ...selected.value, unique: group })
}
</script>

<style scoped>
.constraint-picker { display: grid; gap: 7px; min-width: 0; border: 0; font-size: .8rem; }
.required-choice { display: flex; align-items: center; gap: 6px; }
.required-choice input { accent-color: var(--labo-accent); }
.constraint-picker select {
  display: block;
  width: 100%;
  margin-top: 3px;
  padding: 5px 7px;
  appearance: auto;
  border: 1px solid var(--labo-control-line);
  border-radius: 6px;
  color: var(--labo-ink);
  background: var(--labo-surface);
}
.group-note { color: var(--labo-muted); }
</style>
