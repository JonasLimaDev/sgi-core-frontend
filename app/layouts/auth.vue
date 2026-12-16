<!-- sgi-core-frontend/app/layouts/auth.vue -->
<script setup lang="ts">
const authStore = useCoreAuthStore()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-canvas text-content font-sans transition-colors">
    <CoreHeader :user="authStore.user" @logout="authStore.logout">
      <template #nav>
        <NuxtLink to="/" class="typo-link py-1">Início</NuxtLink>
      </template>
    </CoreHeader>

    <main class="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center px-4 pt-6 pb-8 sm:px-6 sm:pt-10 sm:pb-12 lg:px-8 lg:pt-14">
      <slot />
    </main>

    <CoreToastContainer />
  </div>
</template>