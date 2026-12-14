<!-- app/components/Header.vue -->
<script setup lang="ts">
defineProps<{
  user?: AuthUser | null
}>()

defineEmits<{
  logout: []
}>()
</script>

<template>
  <header class="border-b border-line bg-surface transition-colors">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
      <div class="flex items-center gap-6">
        <span class="typo-section-title">SGI Core</span>
        <nav class="flex items-center gap-4">
          <slot name="nav" />
        </nav>
      </div>

      <div class="flex items-center gap-3">
        <template v-if="user">
          <span class="typo-label">{{ user.name }}</span>
          <button type="button" class="btn btn-sm btn-neutral" @click="$emit('logout')">
            Sair
          </button>
        </template>
      </div>
    </div>
  </header>
</template>