<!-- app/layouts/default.vue -->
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

    <main class="mx-auto w-full max-w-7xl flex-1 px-3 py-4 sm:px-6 sm:py-6">
      <slot />
    </main>

    <CoreBaseToastContainer />
  </div>
</template>