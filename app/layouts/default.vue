<!-- app/layouts/default.vue -->
<script setup lang="ts">
const authStore = useCoreAuthStore()
</script>

<template>
  <div class="min-h-screen flex flex-col bg-canvas text-content font-sans transition-colors">
    <CoreHeader :user="authStore.user" @logout="authStore.logout">
      <template #nav>
        <NuxtLink to="/" class="typo-link">Início</NuxtLink>
      </template>
    </CoreHeader>

    <main class="flex-1 mx-auto w-full max-w-7xl p-6">
      <slot />
    </main>
  </div>
</template>