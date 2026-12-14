// sgi-core-frontend/app/plugins/core-auth.ts
export default defineNuxtPlugin(async () => {
  const authStore = useCoreAuthStore()

  if (!authStore.isInitialized) {
    await authStore.fetchUser()
  }
})