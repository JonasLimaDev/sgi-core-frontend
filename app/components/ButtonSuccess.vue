<!-- components/BaseButton.vue -->
<script setup lang="ts">
import { computed } from "vue"

// export type ButtonVariant = 'confirm' | 'warning' | 'alert' | 'cancel' | 'neutral'
type ButtonSize = 'sm' | 'md' | 'lg'

interface Props {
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


const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs rounded',
  md: 'h-10 px-4 text-sm rounded-md',
  lg: 'h-12 px-5 text-base rounded-lg'
}

const buttonClasses = computed(() => [
  'inline-flex items-center justify-center gap-2 border font-semibold leading-none cursor-pointer select-none whitespace-nowrap transition-all duration-150',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2  ',
  'disabled:opacity-60 disabled:cursor-not-allowed disabled:active:translate-y-0 disabled:active:border-b-4',
  'rounded-full border-b-4 border-emerald-900 bg-emerald-600 px-5 py-2.5 font-semibold text-white transition duration-150 ease-out active:translate-y-0.5 active:border-b-2 hover:bg-emerald-700 ',
  sizeClasses[props.size],
  props.block ? 'w-full' : ''
])
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading"
    :class="buttonClasses"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />

    <slot />
  </button>
</template>