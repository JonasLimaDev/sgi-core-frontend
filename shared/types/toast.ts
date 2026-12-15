// shared/types/toast.ts
export type ToastVariant = 'confirm' | 'warning' | 'alert' | 'neutral'

export interface ToastItem {
  id: string
  title: string
  message?: string
  variant: ToastVariant
  duration: number
}

export interface ToastOptions {
  title: string
  message?: string
  variant?: ToastVariant
  duration?: number
}