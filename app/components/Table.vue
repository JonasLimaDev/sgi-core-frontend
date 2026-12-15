<!-- app/components/Table.vue -->
<script lang="ts">
export type ColumnAlign = 'left' | 'center' | 'right'

export interface TableColumn {
  key: string
  label: string
  align?: ColumnAlign
  width?: string
}
</script>

<script setup lang="ts">
interface Props {
  columns: TableColumn[]
  rows: Record<string, any>[]
  rowKey?: string
  striped?: boolean
  hoverable?: boolean
  loading?: boolean
  emptyText?: string
}

const props = withDefaults(defineProps<Props>(), {
  rowKey: 'id',
  striped: false,
  hoverable: true,
  loading: false,
  emptyText: 'Nenhum registro encontrado.',
})

const slots = useSlots()
const hasMobileCard = computed(() => Boolean(slots['mobile-card']))

const alignClasses: Record<ColumnAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

function resolveRowKey(row: Record<string, any>, index: number): string | number {
  const key = row?.[props.rowKey]
  return typeof key === 'string' || typeof key === 'number' ? key : index
}
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-line bg-surface text-content shadow-sm transition-colors">
    <!-- Visão em cards no mobile (opcional via slot #mobile-card) -->
    <div v-if="hasMobileCard" class="md:hidden">
      <div v-if="loading" class="divide-y divide-line">
        <div v-for="n in 3" :key="n" class="space-y-2 p-3.5">
          <div class="h-3.5 w-1/3 animate-pulse rounded bg-line" />
          <div class="h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
        </div>
      </div>

      <div v-else-if="!rows.length" class="typo-muted px-4 py-8 text-center">
        <slot name="empty">
          {{ emptyText }}
        </slot>
      </div>

      <div v-else class="divide-y divide-line">
        <div
          v-for="(row, rowIndex) in rows"
          :key="resolveRowKey(row, rowIndex)"
          :class="[
            'p-3.5 transition-colors',
            striped ? 'even:bg-surface-muted/40' : '',
            hoverable ? 'hover:bg-surface-muted/70' : '',
          ]"
        >
          <slot name="mobile-card" :row="row" :index="rowIndex" />
        </div>
      </div>
    </div>

    <!-- Tabela (sempre visível se #mobile-card não for usado; md+ se #mobile-card estiver ativo) -->
    <div :class="['overflow-x-auto overscroll-x-contain', hasMobileCard ? 'hidden md:block' : '']">
      <table class="min-w-full border-collapse">
        <thead class="border-b border-line bg-surface-muted/70">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              :style="col.width ? { width: col.width } : undefined"
              :class="[
                'typo-overline px-3 py-2.5 sm:px-4 sm:py-3',
                alignClasses[col.align ?? 'left'],
              ]"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>

        <tbody class="divide-y divide-line">
          <!-- Carregando -->
          <template v-if="loading">
            <tr v-for="n in 4" :key="n">
              <td v-for="col in columns" :key="col.key" class="px-3 py-3 sm:px-4 sm:py-3.5">
                <div class="h-3.5 w-3/4 animate-pulse rounded bg-line" />
              </td>
            </tr>
          </template>

          <!-- Vazio -->
          <tr v-else-if="!rows.length">
            <td
              :colspan="columns.length"
              class="typo-muted px-4 py-8 text-center sm:py-10"
            >
              <slot name="empty">
                {{ emptyText }}
              </slot>
            </td>
          </tr>

          <!-- Linhas -->
          <tr
            v-for="(row, rowIndex) in rows"
            v-else
            :key="resolveRowKey(row, rowIndex)"
            :class="[
              'transition-colors',
              striped ? 'even:bg-surface-muted/40' : '',
              hoverable ? 'hover:bg-surface-muted/70' : '',
            ]"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              :class="[
                'typo-body px-3 py-2.5 whitespace-nowrap sm:px-4 sm:py-3',
                alignClasses[col.align ?? 'left'],
              ]"
            >
              <slot
                :name="`cell-${col.key}`"
                :row="row"
                :value="row[col.key]"
                :index="rowIndex"
              >
                {{ row[col.key] }}
              </slot>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>