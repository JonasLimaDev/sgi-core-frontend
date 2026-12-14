<!-- components/BaseTable.vue -->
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
  emptyText: 'Nenhum registro encontrado.'
})

const alignClasses: Record<ColumnAlign, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right'
}

function resolveRowKey(row: Record<string, any>, index: number): string | number {
  const key = row?.[props.rowKey]
  return typeof key === 'string' || typeof key === 'number' ? key : index
}
</script>

<template>
  <div class="overflow-hidden rounded-xl border border-line bg-surface text-content shadow-sm transition-colors">
    <div class="overflow-x-auto">
      <table class="min-w-full border-collapse">
        <thead class="border-b border-line bg-surface-muted/70">
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              scope="col"
              :style="col.width ? { width: col.width } : undefined"
              :class="[
                'typo-overline px-4 py-3',
                alignClasses[col.align ?? 'left']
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
              <td v-for="col in columns" :key="col.key" class="px-4 py-3.5">
                <div class="h-3.5 w-3/4 animate-pulse rounded bg-line" />
              </td>
            </tr>
          </template>

          <!-- Vazio -->
          <tr v-else-if="!rows.length">
            <td
              :colspan="columns.length"
              class="typo-muted px-4 py-10 text-center"
            >
              <slot name="empty">
                {{ emptyText }}
              </slot>
            </td>
          </tr>

          <!-- Linhas -->
          <tr
            v-else
            v-for="(row, rowIndex) in rows"
            :key="resolveRowKey(row, rowIndex)"
            :class="[
              'transition-colors',
              striped ? 'even:bg-surface-muted/40' : '',
              hoverable ? 'hover:bg-surface-muted/70' : ''
            ]"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              :class="[
                'typo-body px-4 py-3 whitespace-nowrap',
                alignClasses[col.align ?? 'left']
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