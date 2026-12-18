<!-- sgi-core-frontend/app/components/Card.vue -->
<script lang="ts">
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'
export type CardSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'
</script>

<script setup lang="ts">
interface Props {
  title?: string
  subtitle?: string
  padding?: CardPadding
  size?: CardSize
  centered?: boolean
  hoverable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  subtitle: undefined,
  padding: 'md',
  size: 'full',
  centered: false,
  hoverable: false,
})

const slots = useSlots()

const hasHeader = computed(() =>
  Boolean(props.title || props.subtitle || slots.header || slots['header-actions']),
)

const sizeClasses: Record<CardSize, string> = {
  sm: 'w-full max-w-md',
  md: 'w-full max-w-lg sm:max-w-xl',
  lg: 'w-full max-w-2xl lg:max-w-3xl',
  xl: 'w-full max-w-4xl lg:max-w-5xl',
  full: 'w-full',
}

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-6 lg:p-7',
  lg: 'p-5 sm:p-7 lg:p-8',
}
</script>

<template>
 <section
    :class="[
      'flex flex-col overflow-hidden rounded-xl border border-line bg-surface text-content shadow-sm transition-colors',
      sizeClasses[size],
      centered ? 'mx-auto' : '',
      hoverable ? 'hover:border-content-muted/40' : '',
    ]"
  >
    <header
      v-if="hasHeader"
      class="flex flex-col gap-3 border-b border-line px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-6 sm:py-4 lg:px-7 lg:py-5"
    >
      <slot name="header">
        <div class="min-w-0 flex-1">
          <h3 v-if="title" class="typo-card-title">
            {{ title }}
          </h3>
          <p v-if="subtitle" class="typo-subtitle mt-0.5">
            {{ subtitle }}
          </p>
        </div>
      </slot>

      <div v-if="$slots['header-actions']" class="flex shrink-0 flex-wrap items-center gap-2">
        <slot name="header-actions" />
      </div>
    </header>

   <div :class="['flex flex-1 flex-col', paddingClasses[padding]]">
      <slot />
    </div>

    <footer
      v-if="$slots.footer"
      class="border-t border-line bg-surface-muted/60 px-4 py-3 sm:px-6 sm:py-3.5 lg:px-7"
    >
      <slot name="footer" />
    </footer>
  </section>
</template>