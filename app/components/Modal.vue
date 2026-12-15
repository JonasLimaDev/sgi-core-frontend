<!-- app/components/Modal.vue -->
<script lang="ts">
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'
</script>

<script setup lang="ts">
interface Props {
  modelValue: boolean
  title?: string
  subtitle?: string
  size?: ModalSize
  closeOnBackdrop?: boolean
  closeOnEsc?: boolean
  persistent?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  subtitle: undefined,
  size: 'md',
  closeOnBackdrop: true,
  closeOnEsc: true,
  persistent: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

const slots = useSlots()
const titleId = useId()

const hasHeader = computed(() =>
  Boolean(props.title || props.subtitle || slots.header || !props.persistent),
)

const sizeClasses: Record<ModalSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
}

function closeModal() {
  if (props.persistent) return
  emit('update:modelValue', false)
  emit('close')
}

function handleBackdropClick() {
  if (props.closeOnBackdrop) closeModal()
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.modelValue && props.closeOnEsc) {
    closeModal()
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (import.meta.client) {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }
  },
)

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="modelValue"
          class="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="title ? titleId : undefined"
          @click.self="handleBackdropClick"
        >
          <div
            :class="[
              'flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-line bg-surface text-content shadow-xl sm:max-h-[90dvh] sm:rounded-xl',
              sizeClasses[size],
            ]"
          >
            <!-- Cabeçalho -->
            <header
              v-if="hasHeader"
              class="flex items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4"
            >
              <slot name="header">
                <div class="min-w-0 flex-1">
                  <h3
                    v-if="title"
                    :id="titleId"
                    class="typo-card-title"
                  >
                    {{ title }}
                  </h3>
                  <p v-if="subtitle" class="typo-subtitle mt-0.5">
                    {{ subtitle }}
                  </p>
                </div>
              </slot>

              <button
                v-if="!persistent"
                type="button"
                aria-label="Fechar modal"
                class="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-content-muted transition-colors hover:bg-surface-muted hover:text-content focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral"
                @click="closeModal"
              >
                <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"
                  />
                </svg>
              </button>
            </header>

            <!-- Corpo -->
            <div class="typo-body overscroll-contain overflow-y-auto p-4 sm:p-5">
              <slot />
            </div>

            <!-- Rodapé -->
            <footer
              v-if="$slots.footer"
              class="flex flex-col-reverse gap-2 border-t border-line bg-surface-muted/60 px-4 py-3 sm:flex-row sm:flex-wrap sm:justify-end sm:px-5"
            >
              <slot name="footer" />
            </footer>
          </div>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>