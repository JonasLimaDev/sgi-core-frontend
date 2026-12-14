<script lang="ts">
export type ButtonVariant = 'confirm' | 'warning' | 'alert' | 'cancel' | 'neutral'
export type ButtonSize = 'sm' | 'md' | 'lg'
</script>

<script setup lang="ts">
interface Props {
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  block?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false
})

const variantClasses: Record<ButtonVariant, string> = {
  confirm: 'btn-confirm',
  warning: 'btn-warning',
  alert: 'btn-alert',
  cancel: 'btn-cancel',
  neutral: 'btn-neutral'
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'btn-sm',
  md: 'btn-md',
  lg: 'btn-lg'
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
    :class="['btn', variantClasses[props.variant], sizeClasses[props.size], { 'w-full': block }]"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
    <span><slot /></span>
  </button>
</template>