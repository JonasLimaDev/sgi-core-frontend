<!-- sgi-core-frontend/app/components/Header.vue -->
<script setup lang="ts">
const props = defineProps<{
  user?: UserSchema | null
}>()

defineEmits<{
  logout: []
}>()

const config = useRuntimeConfig()

const displayName = computed(() => {
  if (!props.user) return ''
  const fullName = [props.user.first_name, props.user.last_name].filter(Boolean).join(' ').trim()
  return fullName || props.user.email
})
</script>

<template>
  <header class="border-b border-line bg-surface transition-colors">
    <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
      <div class="flex items-center gap-6">
        <NuxtLink to="/" class="typo-section-title">SGI Core</NuxtLink>
        <nav class="flex items-center gap-4">
          <slot name="nav" />
        </nav>
      </div>

      <div class="flex items-center gap-3">
        <template v-if="user">
          <span class="typo-label">{{ displayName }}</span>
          <button type="button" class="btn btn-sm btn-neutral" @click="$emit('logout')">
            Sair
          </button>
        </template>
        <template v-else>
          <NuxtLink :to="config.public.loginPath" class="btn btn-sm btn-neutral">
            Entrar
          </NuxtLink>
          <NuxtLink :to="config.public.registerPath" class="btn btn-sm btn-confirm">
            Criar conta
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>