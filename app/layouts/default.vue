<!-- sgi-core-frontend/app/layouts/default.vue -->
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

    <main class="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <slot />
    </main>

    <CoreToastContainer />
  </div>
</template>