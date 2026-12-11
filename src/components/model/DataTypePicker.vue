<template>
  <div class="type-picker">
    <label>
      <span class="sr-only">{{ label }}</span>
      <select :value="modelValue?.name ?? ''" @change="selectType">
        <option value="">Choisir un type</option>
        <option v-for="name in typeNames" :key="name" :value="name">{{ name }}</option>
      </select>
    </label>
    <div v-if="modelValue?.name === 'CHAR' || modelValue?.name === 'VARCHAR'" class="parameters">
      <label>
        Longueur
        <input type="number" min="1" :max="parameterLimits[modelValue.name]" step="1" :value="modelValue.length" @input="setParameter('length', $event)">
      </label>
    </div>
    <div v-else-if="modelValue?.name === 'NUMERIC'" class="parameters">
      <label>
        Précision
        <input type="number" min="1" :max="parameterLimits.precision" step="1" :value="modelValue.precision" @input="setParameter('precision', $event)">
      </label>
      <label>
        Échelle
        <input type="number" min="0" :max="Math.min(modelValue.precision ?? parameterLimits.scale, parameterLimits.scale)" step="1"
          :value="modelValue.scale" @input="setParameter('scale', $event)">
      </label>
    </div>
    <small v-if="modelValue && error" class="type-error">{{ error }}</small>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { parameterLimits, typeNames, typeParametersError } from '@/domain/dataTypes'
import type { DataType } from '@/domain/dataTypes'

const props = defineProps<{ modelValue?: DataType, label: string }>()
const emit = defineEmits<{ 'update:modelValue': [type?: DataType] }>()
const error = computed(() => typeParametersError(props.modelValue))

function selectType (event: Event) {
  const selected = (event.target as HTMLSelectElement).value
  const name = typeNames.find(item => item === selected)
  emit('update:modelValue', name ? { name } : undefined)
}

function setParameter (parameter: 'length' | 'precision' | 'scale', event: Event) {
  if (!props.modelValue) return
  const input = event.target as HTMLInputElement
  const next = { ...props.modelValue }
  if (Number.isFinite(input.valueAsNumber)) next[parameter] = input.valueAsNumber
  else delete next[parameter]
  emit('update:modelValue', next)
}
</script>

<style scoped>
.type-picker {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.parameters {
  display: flex;
  gap: 8px;
}

.parameters label {
  flex: 1;
  min-width: 0;
  font-size: .8rem;
  color: var(--labo-muted);
}

select,
input {
  display: block;
  width: 100%;
  min-height: 35px;
  padding: 5px 9px;
  border: 1px solid var(--labo-control-line);
  border-radius: 6px;
  color: var(--labo-ink);
  background: var(--labo-surface);
}

select {
  appearance: auto;
}

.type-error {
  color: var(--labo-error);
}
</style>
