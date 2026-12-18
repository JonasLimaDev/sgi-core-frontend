// sgi-core-frontend/app/stores/useCoreAuthStore.ts
import { defineStore } from 'pinia'

export const AUTH_TOKEN_COOKIE = 'sgi-auth-token'

export const useCoreAuthStore = defineStore('core-auth', () => {
  const requestUrl = useRequestURL()

  const token = useCookie<string | null>(AUTH_TOKEN_COOKIE, {
    default: () => null,
    sameSite: 'lax',
    path: '/',
    secure: requestUrl.protocol === 'https:',
    maxAge: 60 * 60 * 24, // ajuste para o tempo de expiração do JWT da API SSO
  })

  const user = ref<UserSchema | null>(null)
  const isInitialized = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))

  const displayName = computed(() => {
    if (!user.value) return ''
    const fullName = [user.value.first_name, user.value.last_name].filter(Boolean).join(' ').trim()
    return fullName || user.value.email
  })

  function clearSession() {
    token.value = null
    user.value = null
    isInitialized.value = true
  }

  async function login(credentials: LoginSchema): Promise<UserLoggedSchema> {
    const config = useRuntimeConfig()
    const response = await $fetch<UserLoggedSchema>('/api/auth/login', {
      baseURL: config.public.ssoApiBase,
      method: 'POST',
      body: credentials,
      retry: 0,
    })

    token.value = response.token
    user.value = response.user
    isInitialized.value = true
    return response
  }

  async function register(payload: RegisterSchema): Promise<CreatedUserSchema> {
    const config = useRuntimeConfig()
    return await $fetch<CreatedUserSchema>('/api/auth/register', {
      baseURL: config.public.ssoApiBase,
      method: 'POST',
      body: {
        email: payload.email,
        password: payload.password,
        first_name: payload.first_name || undefined,
        last_name: payload.last_name || undefined,
      },
      retry: 0,
    })
  }

 async function fetchUser() {
    const config = useRuntimeConfig()

    if (!token.value) {
      user.value = null
      isInitialized.value = true
      return
    }

    try {
      user.value = await $fetch<UserSchema>('/api/auth/me', {
        baseURL: config.public.ssoApiBase,
        headers: {
          Authorization: `Bearer ${token.value}`,
        },
        retry: 0,
        timeout: 5000,
      })
    } catch (err: any) {
      const status = err?.status ?? err?.response?.status
      if (status === 401 || status === 403) {
        token.value = null
        user.value = null
      }
    } finally {
      isInitialized.value = true
    }
  }

  async function logout(redirect = true) {
    const config = useRuntimeConfig()
    clearSession()
    if (redirect) {
      await navigateTo(config.public.loginPath)
    }
  }

  function hasGroup(groupName: string) {
    return user.value?.groups.some(group => group.name === groupName) ?? false
  }

  function hasPermission(permission: string) {
    if (!user.value) return false
    return user.value.permissions.some((item) => {
      if (typeof item === 'string') return item === permission
      if (!item || typeof item !== 'object') return false
      const fullCode = item.app_label && item.codename ? `${item.app_label}.${item.codename}` : ''
      return item.codename === permission || fullCode === permission
    })
  }

  return {
    token,
    user,
    isInitialized,
    isAuthenticated,
    displayName,
    clearSession,
    login,
    register,
    fetchUser,
    logout,
    hasGroup,
    hasPermission,
  }
})