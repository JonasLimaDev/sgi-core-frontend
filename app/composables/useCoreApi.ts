// sgi-core-frontend/app/composables/useCoreApi.ts
import type { UseFetchOptions } from 'nuxt/app'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export type CoreApiOptions<T> = Omit<UseFetchOptions<T>, 'method' | 'baseURL'> & {
  method?: HttpMethod | Lowercase<HttpMethod>
  baseURL?: string
}

export function useCoreApi<T = unknown>(
  url: string | (() => string),
  options: CoreApiOptions<T> = {},
) {
  const config = useRuntimeConfig()
  const authStore = useCoreAuthStore()
  const { baseURL, ...fetchOptions } = options

  const customFetch = $fetch.create({
    baseURL: baseURL || config.public.ssoApiBase || config.public.apiBase,
    onRequest({ options: reqOptions }) {
      if (authStore.token) {
        const headers = new Headers(reqOptions.headers)
        headers.set('Authorization', `Bearer ${authStore.token}`)
        reqOptions.headers = headers
      }
    },
    async onResponseError({ response }) {
      if (response.status === 401 && import.meta.client) {
        await authStore.fetchUser()
        if (!authStore.isAuthenticated) {
          authStore.clearSession()
          await navigateTo(config.public.loginPath)
        }
      }
    },})

  return useFetch<T>(url, {
    $fetch: customFetch,
    ...fetchOptions,
  } as any)
}