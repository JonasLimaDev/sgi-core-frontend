<!-- app/components/List.vue -->
<!-- sgi-core-frontend/app/components/List.vue -->
<script setup lang="ts" generic="T extends Record<string, any> = Record<string, any>">
interface Props {
  items: T[]
  keyField?: string
  divided?: boolean
  bordered?: boolean
  hoverable?: boolean
  loading?: boolean
  emptyText?: string
}

const props = withDefaults(defineProps<Props>(), {
  keyField: 'id',
  divided: true,
  bordered: true,
  hoverable: false,
  loading: false,
  emptyText: 'Nenhum item encontrado.',
})

function resolveKey(item: T, index: number): string | number {
  const key = item?.[props.keyField]
  return typeof key === 'string' || typeof key === 'number' ? key : index
}
</script>

<template>
  <div
    :class="[
      'overflow-hidden rounded-xl bg-surface text-content shadow-sm transition-colors',
      bordered ? 'border border-line' : '',
    ]"
  >
    <!-- Estado de carregamento -->
    <div v-if="loading" class="divide-y divide-line">
      <div v-for="n in 3" :key="n" class="flex items-center justify-between gap-4 px-3 py-3 sm:px-4 sm:py-3.5">
        <div class="w-full space-y-2">
          <div class="h-3.5 w-1/3 animate-pulse rounded bg-line" />
          <div class="h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
        </div>
      </div>
    </div>

    <!-- Estado vazio -->
    <div
      v-else-if="!items.length"
      class="typo-muted px-4 py-6 text-center sm:py-8"
    >
      <slot name="empty">
        {{ emptyText }}
      </slot>
    </div>

    <!-- Itens -->
    <ul
      v-else
      :class="[
        divided ? 'divide-y divide-line' : 'space-y-1 p-1',
      ]"
    >
      <li
        v-for="(item, index) in items"
        :key="resolveKey(item, index)"
        :class="[
          'typo-body min-w-0 px-3 py-2.5 transition-colors sm:px-4 sm:py-3',
          hoverable ? 'hover:bg-surface-muted/60' : '',
          !divided ? 'rounded-lg' : '',
        ]"
      >
        <slot name="item" :item="item" :index="index" />
      </li>
    </ul>
  </div>
</template>