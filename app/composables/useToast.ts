// app/composables/useToast.ts
export type { ToastItem, ToastOptions, ToastVariant } from '../../shared/types/toast'

const MAX_TOASTS = 5
const activeTimers = new Map<string, ReturnType<typeof setTimeout>>()

export function useToast() {
  const toasts = useState<ToastItem[]>('app-toasts', () => [])

  function remove(id: string) {
    const timer = activeTimers.get(id)
    if (timer) {
      clearTimeout(timer)
      activeTimers.delete(id)
    }
    toasts.value = toasts.value.filter(item => item.id !== id)
  }

  function clear() {
    activeTimers.forEach(timer => clearTimeout(timer))
    activeTimers.clear()
    toasts.value = []
  }

  function add(options: ToastOptions) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const duration = options.duration ?? 4000

    const toast: ToastItem = {
      id,
      title: options.title,
      message: options.message,
      variant: options.variant ?? 'neutral',
      duration,
    }

    if (toasts.value.length >= MAX_TOASTS) {
      const oldest = toasts.value[0]
      if (oldest) remove(oldest.id)
    }

    toasts.value = [...toasts.value, toast]

    if (import.meta.client && duration > 0) {
      const timer = setTimeout(() => remove(id), duration)
      activeTimers.set(id, timer)
    }

    return id
  }

  return {
    toasts,
    add,
    remove,
    clear,
    confirm: (title: string, message?: string, duration?: number) =>
      add({ title, message, variant: 'confirm', duration }),
    warning: (title: string, message?: string, duration?: number) =>
      add({ title, message, variant: 'warning', duration }),
    alert: (title: string, message?: string, duration?: number) =>
      add({ title, message, variant: 'alert', duration }),
    neutral: (title: string, message?: string, duration?: number) =>
      add({ title, message, variant: 'neutral', duration }),
  }
}