// app/composables/useCoreApi.ts
import type { UseFetchOptions } from 'nuxt/app'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS'

export type CoreApiOptions<T> = Omit<UseFetchOptions<T>, 'method'> & {
  method?: HttpMethod | Lowercase<HttpMethod>
}

export function useCoreApi<T = unknown>(
  url: string | (() => string),
  options: CoreApiOptions<T> = {},
) {
  const config = useRuntimeConfig()
  const authStore = useCoreAuthStore()

  const customFetch = $fetch.create({
    baseURL: config.public.apiBase,
    credentials: 'include',
    async onResponseError({ response }) {
      if (response.status === 401 && import.meta.client) {
        authStore.user = null
        await navigateTo(config.public.loginPath)
      }
    },
  })

  return useFetch<T>(url, {
    $fetch: customFetch,
    ...options,
  } as any)
}