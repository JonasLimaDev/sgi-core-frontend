<!-- components/BaseCard.vue -->
<script lang="ts">
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'
</script>

<script setup lang="ts">
import { computed, useSlots } from '#imports'

interface Props {
  title?: string
  subtitle?: string
  padding?: CardPadding
  hoverable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  subtitle: undefined,
  padding: 'md',
  hoverable: false
})

const slots = useSlots()

const hasHeader = computed(() =>
  Boolean(props.title || props.subtitle || slots.header || slots['header-actions'])
)

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-6'
}
</script>

<template>
  <section
    :class="[
      'overflow-hidden rounded-xl border border-line bg-surface text-content shadow-sm transition-colors',
      hoverable ? 'hover:border-content-muted/40' : ''
    ]"
  >
    <header
      v-if="hasHeader"
      class="flex items-start justify-between gap-4 border-b border-line px-5 py-4"
    >
      <slot name="header">
        <div>
          <h3 v-if="title" class="typo-card-title">
            {{ title }}
          </h3>
          <p v-if="subtitle" class="typo-subtitle mt-0.5">
            {{ subtitle }}
          </p>
        </div>
      </slot>

      <div v-if="$slots['header-actions']" class="shrink-0">
        <slot name="header-actions" />
      </div>
    </header>

    <div :class="paddingClasses[padding]">
      <slot />
    </div>

    <footer
      v-if="$slots.footer"
      class="border-t border-line bg-surface-muted/60 px-5 py-3"
    >
      <slot name="footer" />
    </footer>
  </section>
</template>