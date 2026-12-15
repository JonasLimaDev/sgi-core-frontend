<!-- app/components/Badge.vue -->
<script lang="ts">
export type BadgeVariant = 'confirm' | 'warning' | 'alert' | 'neutral'
export type BadgeAppearance = 'soft' | 'solid' | 'outline'
export type BadgeSize = 'sm' | 'md' | 'lg'
</script>

<script setup lang="ts">
interface Props {
  variant?: BadgeVariant
  appearance?: BadgeAppearance
  size?: BadgeSize
  dot?: boolean
  rounded?: 'full' | 'md'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  appearance: 'soft',
  size: 'md',
  dot: false,
  rounded: 'full',
})

const styleMatrix: Record<BadgeAppearance, Record<BadgeVariant, string>> = {
  soft: {
    confirm:
      'border-confirm/40 bg-confirm/20 text-confirm-border dark:border-confirm/60 dark:bg-confirm/30 dark:text-confirm-fg',
    warning:
      'border-warning/50 bg-warning/25 text-warning-border dark:border-warning/60 dark:bg-warning/30 dark:text-warning-fg',
    alert:
      'border-alert/40 bg-alert/20 text-alert-hover dark:border-alert/60 dark:bg-alert/30 dark:text-alert-fg',
    neutral:
      'border-neutral-border/40 bg-neutral/20 text-neutral-border dark:border-neutral/50 dark:bg-neutral/30 dark:text-neutral-fg',
  },
  solid: {
    confirm: 'border-confirm-border bg-confirm text-confirm-fg',
    warning: 'border-warning-border bg-warning text-warning-fg',
    alert: 'border-alert-border bg-alert text-alert-fg',
    neutral: 'border-neutral-border bg-neutral text-neutral-fg',
  },
  outline: {
    confirm:
      'border-confirm bg-confirm/10 text-confirm-border dark:border-confirm dark:bg-confirm/20 dark:text-confirm-fg',
    warning:
      'border-warning-hover bg-warning/10 text-warning-border dark:border-warning dark:bg-warning/20 dark:text-warning-fg',
    alert:
      'border-alert bg-alert/10 text-alert-hover dark:border-alert dark:bg-alert/20 dark:text-alert-fg',
    neutral:
      'border-neutral bg-neutral/10 text-neutral-border dark:border-neutral dark:bg-neutral/20 dark:text-neutral-fg',
  },
}

const dotVariantClasses: Record<BadgeVariant, string> = {
  confirm: 'bg-confirm',
  warning: 'bg-warning-hover dark:bg-warning',
  alert: 'bg-alert',
  neutral: 'bg-neutral-border dark:bg-neutral',
}

const sizeClasses: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs gap-1 sm:px-2.5 sm:py-1 sm:gap-1.5',
  md: 'px-2.5 py-1 text-xs gap-1.5 sm:px-3.5 sm:py-1.5 sm:gap-2',
  lg: 'px-3 py-1.5 text-xs gap-1.5 sm:px-4 sm:py-2 sm:text-sm sm:gap-2',
}

const badgeClasses = computed(() => [
  'inline-flex max-w-full items-center justify-center border font-medium leading-none text-center whitespace-nowrap transition-colors',
  props.rounded === 'full' ? 'rounded-full' : 'rounded-md',
  sizeClasses[props.size],
  styleMatrix[props.appearance][props.variant],
])

const resolvedDotClass = computed(() =>
  props.appearance === 'solid' ? 'bg-current opacity-85' : dotVariantClasses[props.variant],
)
</script>

<template>
  <span :class="badgeClasses">
    <span
      v-if="dot"
      :class="['h-1.5 w-1.5 shrink-0 rounded-full', resolvedDotClass]"
      aria-hidden="true"
    />
    <span class="truncate text-center">
      <slot />
    </span>
  </span>
</template>