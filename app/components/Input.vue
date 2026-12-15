<!-- app/components/Input.vue -->
<script lang="ts">
export type FieldSize = 'sm' | 'md' | 'lg'
</script>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })

interface Props {
  modelValue?: string | number | null
  label?: string
  id?: string
  type?: string
  placeholder?: string
  size?: FieldSize
  hint?: string
  error?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  id: undefined,
  type: 'text',
  placeholder: undefined,
  size: 'md',
  hint: undefined,
  error: undefined,
  disabled: false,
  readonly: false,
  required: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'blur', event: FocusEvent): void
  (e: 'focus', event: FocusEvent): void
}>()

const slots = useSlots()
const generatedId = useId()
const inputId = computed(() => props.id ?? generatedId)
const helperId = computed(() => `${inputId.value}-helper`)

const sizeClasses: Record<FieldSize, string> = {
  sm: 'h-9 text-sm rounded sm:h-8 sm:text-xs',
  md: 'h-11 text-base rounded-lg sm:h-10 sm:text-sm sm:rounded-md',
  lg: 'h-12 text-base rounded-lg',
}

const inputClasses = computed(() => [
  'w-full border bg-surface text-content placeholder:text-content-muted/70 transition-colors duration-150',
  'focus:outline-none focus:ring-2',
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-content-muted disabled:opacity-75',
  'read-only:bg-surface-muted/50',
  sizeClasses[props.size],
  slots.prefix ? 'pl-9' : 'px-3',
  slots.suffix ? 'pr-9' : 'px-3',
  props.error
    ? 'border-alert focus:border-alert focus:ring-alert/25'
    : 'border-line focus:border-neutral focus:ring-neutral/20',
])

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement
  const value = props.type === 'number' && target.value !== '' ? Number(target.value) : target.value
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label
      v-if="label"
      :for="inputId"
      class="typo-label"
    >
      {{ label }}
      <span v-if="required" class="text-alert" aria-hidden="true">*</span>
    </label>

    <div class="relative flex items-center">
      <div
        v-if="$slots.prefix"
        class="pointer-events-none absolute left-3 flex items-center text-content-muted"
      >
        <slot name="prefix" />
      </div>

      <input
        :id="inputId"
        v-bind="$attrs"
        :type="type"
        :value="modelValue ?? ''"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :aria-invalid="Boolean(error)"
        :aria-describedby="error || hint ? helperId : undefined"
        :class="inputClasses"
        @input="handleInput"
        @blur="emit('blur', $event)"
        @focus="emit('focus', $event)"
      >

      <div
        v-if="$slots.suffix"
        class="absolute right-3 flex items-center text-content-muted"
      >
        <slot name="suffix" />
      </div>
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