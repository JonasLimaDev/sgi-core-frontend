// sgi-core-frontend/app/middleware/core-auth.ts
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useCoreAuthStore()
  const config = useRuntimeConfig()

  if (!authStore.isInitialized) {
    await authStore.fetchUser()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: config.public.loginPath,
      query: { redirect: to.fullPath },
    })
  }

  const requiredRole = to.meta.requiredRole as string | undefined
  if (requiredRole && !authStore.hasRole(requiredRole)) {
    return abortNavigation(createError({ statusCode: 403, statusMessage: 'Acesso negado' }))
  }
})