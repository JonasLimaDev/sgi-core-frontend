<!-- app/components/Card.vue -->
<script lang="ts">
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'
</script>

<script setup lang="ts">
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
  hoverable: false,
})

const slots = useSlots()

const hasHeader = computed(() =>
  Boolean(props.title || props.subtitle || slots.header || slots['header-actions']),
)

const paddingClasses: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-3.5 sm:p-5',
  lg: 'p-4 sm:p-6',
}
</script>

<template>
  <section
    :class="[
      'overflow-hidden rounded-xl border border-line bg-surface text-content shadow-sm transition-colors',
      hoverable ? 'hover:border-content-muted/40' : '',
    ]"
  >
    <header
      v-if="hasHeader"
      class="flex flex-col gap-3 border-b border-line px-4 py-3.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:px-5 sm:py-4"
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

    <div :class="paddingClasses[padding]">
      <slot />
    </div>

    <footer
      v-if="$slots.footer"
      class="border-t border-line bg-surface-muted/60 px-4 py-3 sm:px-5"
    >
      <slot name="footer" />
    </footer>
  </section>
</template>