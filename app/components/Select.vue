<!-- app/components/Select.vue -->
<script lang="ts">
import type { FieldSize } from './Input.vue'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}
</script>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })

interface Props {
  modelValue?: string | number | null
  options: SelectOption[]
  label?: string
  id?: string
  placeholder?: string
  size?: FieldSize
  hint?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  id: undefined,
  placeholder: 'Selecione uma opção',
  size: 'md',
  hint: undefined,
  error: undefined,
  disabled: false,
  required: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number | null): void
}>()

const generatedId = useId()
const selectId = computed(() => props.id ?? generatedId)
const helperId = computed(() => `${selectId.value}-helper`)

const sizeClasses: Record<FieldSize, string> = {
  sm: 'h-9 pl-3 pr-8 text-sm rounded sm:h-8 sm:text-xs',
  md: 'h-11 pl-3 pr-9 text-base rounded-lg sm:h-10 sm:text-sm sm:rounded-md',
  lg: 'h-12 pl-3.5 pr-10 text-base rounded-lg',
}

const selectClasses = computed(() => [
  'w-full appearance-none border bg-surface transition-colors duration-150',
  'focus:outline-none focus:ring-2',
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-content-muted disabled:opacity-75',
  sizeClasses[props.size],
  props.modelValue === '' || props.modelValue === null || props.modelValue === undefined
    ? 'text-content-muted'
    : 'text-content',
  props.error
    ? 'border-alert focus:border-alert focus:ring-alert/25'
    : 'border-line focus:border-neutral focus:ring-neutral/20',
])

function handleChange(event: Event) {
  const raw = (event.target as HTMLSelectElement).value

  if (raw === '') {
    emit('update:modelValue', '')
    return
  }

  const matched = props.options.find(opt => String(opt.value) === raw)
  emit('update:modelValue', matched ? matched.value : raw)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="label"
      :for="selectId"
      class="typo-label"
    >
      {{ label }}
      <span v-if="required" class="text-alert" aria-hidden="true">*</span>
    </label>

    <div class="relative flex items-center">
      <select
        :id="selectId"
        v-bind="$attrs"
        :value="modelValue ?? ''"
        :disabled="disabled"
        :required="required"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error || hint ? helperId : undefined"
        :class="selectClasses"
        @change="handleChange"
      >
        <option
          v-if="placeholder"
          value=""
          disabled
          class="bg-surface text-content-muted"
        >
          {{ placeholder }}
        </option>

        <option
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
          class="bg-surface text-content"
        >
          {{ option.label }}
        </option>
      </select>

      <svg
        class="pointer-events-none absolute right-3 h-4 w-4 text-content-muted"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fill-rule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clip-rule="evenodd"
        />
      </svg>
    </div>

    <p
      v-if="error"
      :id="helperId"
      class="typo-alert text-xs"
    >
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="helperId"
      class="typo-caption"
    >
      {{ hint }}
    </p>
  </div>
</template>