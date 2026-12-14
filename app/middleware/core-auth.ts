// sgi-core-frontend/app/middleware/core-auth.ts
export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useCoreAuthStore()
  const config = useRuntimeConfig()

  if (!authStore.isInitialized || (authStore.token && !authStore.user)) {
    await authStore.fetchUser()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: config.public.loginPath,
      query: { redirect: to.fullPath },
    })
  }

  const requiredGroup = (to.meta.requiredGroup ?? to.meta.requiredRole) as string | undefined
  if (requiredGroup && !authStore.hasGroup(requiredGroup)) {
    return abortNavigation(createError({ statusCode: 403, statusMessage: 'Acesso negado' }))
  }

  const requiredPermission = to.meta.requiredPermission as string | undefined
  if (requiredPermission && !authStore.hasPermission(requiredPermission)) {
    return abortNavigation(createError({ statusCode: 403, statusMessage: 'Permissão insuficiente' }))
  }
})