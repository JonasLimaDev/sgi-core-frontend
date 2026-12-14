// app/stores/useCoreAuthStore.ts
import { defineStore } from 'pinia'

export const useCoreAuthStore = defineStore('core-auth', () => {
  const user = ref<AuthUser | null>(null)
  const isInitialized = ref(false)

  const isAuthenticated = computed(() => Boolean(user.value))

  async function fetchUser() {
    const config = useRuntimeConfig()
    const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined

    // No SSR (e no WARMUP), sem cookie não há sessão para validar no backend
    if (import.meta.server && !headers?.cookie) {
      user.value = null
      isInitialized.value = true
      return
    }

    try {
      user.value = await $fetch<AuthUser>('/me', {
        baseURL: config.public.apiBase,
        credentials: 'include',
        headers,
        retry: 0,
        timeout: 2000,
      })
    } catch {
      user.value = null
    } finally {
      isInitialized.value = true
    }
  }

  async function logout() {
    const config = useRuntimeConfig()
    await $fetch('/logout', {
      baseURL: config.public.apiBase,
      method: 'POST',
      credentials: 'include',
      retry: 0,
    }).catch(() => {})

    user.value = null
    await navigateTo(config.public.loginPath)
  }

  function hasRole(role: string) {
    return user.value?.roles.includes(role) ?? false
  }

  return { user, isInitialized, isAuthenticated, fetchUser, logout, hasRole }
})