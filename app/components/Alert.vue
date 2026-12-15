<!-- app/components/Alert.vue -->
<script lang="ts">
export type AlertVariant = 'confirm' | 'warning' | 'alert' | 'neutral'
</script>

<script setup lang="ts">
interface Props {
  variant?: AlertVariant
  title?: string
  message?: string
  dismissible?: boolean
  hideIcon?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  title: undefined,
  message: undefined,
  dismissible: false,
  hideIcon: false,
})

const emit = defineEmits<{
  (e: 'dismiss'): void
}>()

const isVisible = ref(true)

const variantStyles: Record<
  AlertVariant,
  {
    container: string
    icon: string
    titleTypo: string
    iconPath: string
  }
> = {
  confirm: {
    container: 'border-confirm/30 bg-confirm/10',
    icon: 'text-confirm',
    titleTypo: 'typo-confirm font-semibold',
    iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  warning: {
    container: 'border-warning/40 bg-warning/15',
    icon: 'text-warning-hover',
    titleTypo: 'typo-warning font-semibold',
    iconPath: 'M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
  },
  alert: {
    container: 'border-alert/30 bg-alert/10',
    icon: 'text-alert',
    titleTypo: 'typo-alert font-semibold',
    iconPath: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  neutral: {
    container: 'border-line bg-surface-muted/70',
    icon: 'text-content-muted',
    titleTypo: 'typo-label font-semibold',
    iconPath: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
}

const currentStyle = computed(() => variantStyles[props.variant])
const ariaRole = computed(() =>
  props.variant === 'alert' || props.variant === 'warning' ? 'alert' : 'status',
)

function handleDismiss() {
  isVisible.value = false
  emit('dismiss')
}
</script>

<template>
  <Transition
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100 scale-100"
    leave-to-class="opacity-0 scale-95"
  >
    <div
      v-if="isVisible"
      :role="ariaRole"
      :class="[
        'flex items-start gap-2.5 rounded-xl border p-3 transition-colors sm:gap-3 sm:p-4',
        currentStyle.container,
      ]"
    >
      <!-- Ícone -->
      <div
        v-if="!hideIcon"
        :class="['mt-0.5 shrink-0', currentStyle.icon]"
      >
        <slot name="icon">
          <svg
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="currentStyle.iconPath" />
          </svg>
        </slot>
      </div>

      <!-- Conteúdo -->
      <div class="min-w-0 flex-1 space-y-1">
        <p v-if="title" :class="currentStyle.titleTypo">
          {{ title }}
        </p>

        <div v-if="message || $slots.default" class="typo-body break-words">
          <slot>
            {{ message }}
          </slot>
        </div>

        <div v-if="$slots.actions" class="flex flex-wrap gap-2 pt-2">
          <slot name="actions" />
        </div>
      </div>

      <!-- Botão fechar (área de toque mínima 32x32px) -->
      <button
        v-if="dismissible"
        type="button"
        aria-label="Fechar alerta"
        class="-mr-1.5 -mt-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface/60 hover:text-content focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral"
        @click="handleDismiss"
      >
        <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
      </button>
    </div>
  </Transition>
</template>