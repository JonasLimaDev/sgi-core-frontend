<!-- app/components/ToastContainer.vue -->
<script lang="ts">
export type ToastPosition = 'top-right' | 'bottom-right' | 'top-center' | 'bottom-center'
</script>

<script setup lang="ts">
import type { ToastVariant } from '../composables/useToast'

interface Props {
  position?: ToastPosition
}

withDefaults(defineProps<Props>(), {
  position: 'top-right',
})

const { toasts, remove } = useToast()

const positionClasses: Record<ToastPosition, string> = {
  'top-right': 'top-3 inset-x-0 px-3 items-stretch sm:top-4 sm:left-auto sm:right-4 sm:w-full sm:max-w-sm sm:px-0 sm:items-end',
  'bottom-right': 'bottom-3 inset-x-0 px-3 items-stretch sm:bottom-4 sm:left-auto sm:right-4 sm:w-full sm:max-w-sm sm:px-0 sm:items-end',
  'top-center': 'top-3 inset-x-0 px-3 items-stretch sm:top-4 sm:left-1/2 sm:right-auto sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:px-0 sm:items-center',
  'bottom-center': 'bottom-3 inset-x-0 px-3 items-stretch sm:bottom-4 sm:left-1/2 sm:right-auto sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:px-0 sm:items-center',
}

const variantStyles: Record<ToastVariant, { border: string; iconBox: string; iconPath: string }> = {
  confirm: {
    border: 'border-l-confirm',
    iconBox: 'bg-confirm/10 text-confirm',
    iconPath: 'M5 13l4 4L19 7',
  },
  warning: {
    border: 'border-l-warning',
    iconBox: 'bg-warning/20 text-warning-hover',
    iconPath: 'M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
  },
  alert: {
    border: 'border-l-alert',
    iconBox: 'bg-alert/10 text-alert',
    iconPath: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  neutral: {
    border: 'border-l-neutral',
    iconBox: 'bg-neutral/10 text-content',
    iconPath: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        aria-live="polite"
        aria-atomic="false"
        :class="[
          'pointer-events-none fixed z-[60] flex flex-col gap-2.5 sm:gap-3',
          positionClasses[position],
        ]"
      >
        <TransitionGroup
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="translate-y-2 opacity-0 scale-95"
          enter-to-class="translate-y-0 opacity-100 scale-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="translate-x-4 opacity-0 scale-95"
          move-class="transition duration-200 ease-out"
        >
          <div
            v-for="toast in toasts"
            :key="toast.id"
            :role="toast.variant === 'alert' ? 'alert' : 'status'"
            :class="[
              'pointer-events-auto flex w-full items-start gap-2.5 rounded-xl border border-line border-l-4 bg-surface p-3 text-content shadow-lg transition-colors sm:gap-3 sm:p-4',
              variantStyles[toast.variant].border,
            ]"
          >
            <!-- Ícone da variante -->
            <span
              :class="[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                variantStyles[toast.variant].iconBox,
              ]"
            >
              <svg
                class="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path :d="variantStyles[toast.variant].iconPath" />
              </svg>
            </span>

            <!-- Texto -->
            <div class="min-w-0 flex-1 pt-0.5">
              <p class="typo-label font-semibold leading-snug">
                {{ toast.title }}
              </p>
              <p
                v-if="toast.message"
                class="typo-caption mt-1 leading-relaxed"
              >
                {{ toast.message }}
              </p>
            </div>

            <!-- Botão fechar -->
            <button
              type="button"
              aria-label="Fechar notificação"
              class="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface-muted hover:text-content focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral"
              @click="remove(toast.id)"
            >
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
        </TransitionGroup>
      </div>
    </Teleport>
  </ClientOnly>
</template>