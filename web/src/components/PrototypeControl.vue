<script setup lang="ts">
import { computed } from 'vue'
import type { FieldValue } from '@/types/prototype'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<{
    modelValue: FieldValue
    mode?: string
    options?: string[]
    disabled?: boolean
    optionValue?: string
  }>(),
  { mode: 'text', options: () => [] },
)
const emit = defineEmits<{ 'update:modelValue': [value: FieldValue] }>()
const textValue = computed(() => String(props.modelValue ?? ''))
const selected = computed(() => props.modelValue === props.optionValue)
</script>
<template>
  <el-checkbox
    v-if="mode === 'checkbox'"
    v-bind="$attrs"
    class="prototype-check"
    :disabled="disabled"
    :model-value="Boolean(modelValue)"
    @update:model-value="emit('update:modelValue', Boolean($event))"
  />
  <el-switch
    v-else-if="mode === 'switch'"
    v-bind="$attrs"
    class="prototype-switch"
    :disabled="disabled"
    :model-value="Boolean(modelValue)"
    @update:model-value="emit('update:modelValue', Boolean($event))"
  />
  <el-radio
    v-else-if="mode === 'radio'"
    v-bind="$attrs"
    class="prototype-radio"
    :disabled="disabled"
    :model-value="selected ? optionValue : ''"
    :value="optionValue"
    @change="emit('update:modelValue', optionValue || '')"
    ><span
  /></el-radio>
  <el-select
    v-else-if="mode === 'select'"
    v-bind="$attrs"
    class="prototype-control"
    :disabled="disabled"
    :model-value="textValue"
    :teleported="false"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-option v-for="option in options" :key="option" :label="option" :value="option" />
  </el-select>
  <el-input
    v-else
    v-bind="$attrs"
    class="prototype-control"
    :disabled="disabled"
    :model-value="textValue"
    :type="mode"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>
