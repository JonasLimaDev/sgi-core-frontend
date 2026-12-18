<!-- sgi-core-frontend/app/components/Header.vue -->
<script setup lang="ts">
import type { CoreNavItem } from '../../shared/types/nav'

interface SgiAppConfig {
  appName?: string
  navItems?: Record<string, CoreNavItem | false | undefined>
}

const props = defineProps<{
  user?: UserSchema | null
}>()

defineEmits<{
  logout: []
}>()

const config = useRuntimeConfig()
const appConfig = useAppConfig()
const route = useRoute()
const { palettes, palette, currentPalette, isDark, toggleTheme, setPalette } = useTheme()

const paletteMenuRef = ref<HTMLElement | null>(null)
const isPaletteMenuOpen = ref(false)
const isMobileMenuOpen = ref(false)

const sgiConfig = computed<SgiAppConfig>(
  () => (appConfig as { sgi?: SgiAppConfig }).sgi ?? {},
)

const brandName = computed(() => sgiConfig.value.appName || 'SGI')

const displayName = computed(() => {
  if (!props.user) return ''
  const fullName = [props.user.first_name, props.user.last_name].filter(Boolean).join(' ').trim()
  return fullName || props.user.email
})

function hasRequiredPermission(permission: string): boolean {
  if (!props.user) return false
  return props.user.permissions.some((item) => {
    if (typeof item === 'string') return item === permission
    if (!item || typeof item !== 'object') return false
    const fullCode = item.app_label && item.codename ? `${item.app_label}.${item.codename}` : ''
    return item.codename === permission || fullCode === permission
  })
}

const navLinks = computed<CoreNavItem[]>(() => {
  const itemsMap = sgiConfig.value.navItems ?? {}
  return Object.values(itemsMap)
    .filter((item): item is CoreNavItem => Boolean(item && typeof item === 'object' && item.label && item.to))
    .filter((item) => {
      if (item.requiresAuth && !props.user) return false
      if (item.requiredGroup && !props.user?.groups.some(g => g.name === item.requiredGroup)) return false
      if (item.requiredPermission && !hasRequiredPermission(item.requiredPermission)) return false
      return true
    })
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100))
})

function isLinkActive(item: CoreNavItem): boolean {
  if (item.external) return false
  if (item.exact || item.to === '/') {
    return route.path === item.to
  }
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

function selectPalette(id: ThemePalette) {
  setPalette(id)
  isPaletteMenuOpen.value = false
}

function handleDocumentClick(event: MouseEvent) {
  if (!isPaletteMenuOpen.value) return
  const target = event.target as Node | null
  if (paletteMenuRef.value && target && !paletteMenuRef.value.contains(target)) {
    isPaletteMenuOpen.value = false
  }
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    isPaletteMenuOpen.value = false
    isMobileMenuOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
    isPaletteMenuOpen.value = false
  },
)

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleDocumentKeydown)
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur transition-colors">
    <div class="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
      <!-- Esquerda: Botão mobile/tablet + Marca + Navegação desktop -->
      <div class="flex min-w-0 items-center gap-3 lg:gap-6">
        <button
          type="button"
          class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral lg:hidden"
          :aria-expanded="isMobileMenuOpen"
          aria-controls="mobile-nav-panel"
          aria-label="Abrir menu de navegação"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <svg
            v-if="!isMobileMenuOpen"
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg
            v-else
            class="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <NuxtLink to="/" class="typo-section-title truncate">
          {{ brandName }}
        </NuxtLink>

        <nav class="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          <slot v-if="$slots.nav" name="nav" />
          <template v-else>
            <template v-for="item in navLinks" :key="`${item.to}-${item.label}`">
              <a
                v-if="item.external"
                :href="item.to"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded-lg px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-muted hover:text-content"
              >
                {{ item.label }}
              </a>
              <NuxtLink
                v-else
                :to="item.to"
                :class="[
                  'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                  isLinkActive(item)
                    ? 'bg-surface-muted font-semibold text-content'
                    : 'text-content-muted hover:bg-surface-muted/70 hover:text-content',
                ]"
              >
                {{ item.label }}
              </NuxtLink>
            </template>
          </template>
        </nav>
      </div>

      <!-- Direita: Seletor de paleta + Claro/Escuro + Conta (desktop) -->
      <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
        <!-- Seletor de Paleta -->
        <div ref="paletteMenuRef" class="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            :aria-expanded="isPaletteMenuOpen"
            aria-label="Selecionar paleta de cores"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-sm font-medium text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral sm:px-3"
            @click="isPaletteMenuOpen = !isPaletteMenuOpen"
          >
            <span class="flex items-center -space-x-1" aria-hidden="true">
              <span
                v-for="(color, idx) in currentPalette!.swatches"
                :key="idx"
                class="h-3 w-3 rounded-full border border-surface"
                :style="{ backgroundColor: color }"
              />
            </span>
            <span class="hidden max-w-[150px] truncate sm:inline">
              {{ currentPalette!.label }}
            </span>
            <svg
              :class="['h-4 w-4 text-content-muted transition-transform duration-150', isPaletteMenuOpen ? 'rotate-180' : '']"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fill-rule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clip-rule="evenodd"
              />
            </svg>
          </button>

          <Transition
            enter-active-class="transition duration-150 ease-out"
            enter-from-class="translate-y-1 opacity-0 scale-95"
            enter-to-class="translate-y-0 opacity-100 scale-100"
            leave-active-class="transition duration-100 ease-in"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="translate-y-1 opacity-0 scale-95"
          >
            <div
              v-if="isPaletteMenuOpen"
              role="listbox"
              class="absolute right-0 z-50 mt-2 w-60 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-lg"
            >
              <p class="typo-overline px-2.5 py-1.5">
                Paleta do tema
              </p>

              <button
                v-for="item in palettes"
                :key="item.id"
                type="button"
                role="option"
                :aria-selected="palette === item.id"
                :class="[
                  'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                  palette === item.id
                    ? 'bg-surface-muted font-semibold text-content'
                    : 'text-content-muted hover:bg-surface-muted/60 hover:text-content',
                ]"
                @click="selectPalette(item.id)"
              >
                <span class="flex items-center gap-2.5 truncate">
                  <span class="flex shrink-0 items-center -space-x-1" aria-hidden="true">
                    <span
                      v-for="(color, idx) in item.swatches"
                      :key="idx"
                      class="h-3.5 w-3.5 rounded-full border border-surface"
                      :style="{ backgroundColor: color }"
                    />
                  </span>
                  <span class="truncate">{{ item.label }}</span>
                </span>

                <svg
                  v-if="palette === item.id"
                  class="h-4 w-4 shrink-0 text-confirm"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fill-rule="evenodd"
                    d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </Transition>
        </div>

        <!-- Botão Claro / Escuro -->
        <button
          type="button"
          :aria-label="isDark ? 'Mudar para tema claro' : 'Mudar para tema escuro'"
          class="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-sm font-medium text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral sm:px-3"
          @click="toggleTheme"
        >
          <svg
            v-if="isDark"
            class="h-4 w-4 text-warning"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
          </svg>

          <svg
            v-else
            class="h-4 w-4 text-content-muted"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>

          <span class="hidden sm:inline">
            {{ isDark ? 'Claro' : 'Escuro' }}
          </span>
        </button>

        <!-- Ações de usuário (Desktop lg+) -->
        <div class="hidden items-center gap-2.5 lg:flex lg:border-l lg:border-line lg:pl-3">
          <template v-if="user">
            <span class="typo-label max-w-[180px] truncate">{{ displayName }}</span>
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
    </div>

    <!-- Painel de navegação e conta (Mobile e Tablet < lg) -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="-translate-y-1 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="-translate-y-1 opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        id="mobile-nav-panel"
        class="border-t border-line bg-surface px-4 py-3 sm:px-6 lg:hidden"
      >
        <div class="mx-auto max-w-7xl">
          <nav class="flex flex-col gap-1" aria-label="Navegação mobile e tablet">
            <slot v-if="$slots.nav" name="nav" />
            <template v-else>
              <template v-for="item in navLinks" :key="`mobile-${item.to}-${item.label}`">
                <a
                  v-if="item.external"
                  :href="item.to"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rounded-lg px-3 py-2 text-sm font-medium text-content-muted transition-colors hover:bg-surface-muted hover:text-content"
                >
                  {{ item.label }}
                </a>
                <NuxtLink
                  v-else
                  :to="item.to"
                  :class="[
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isLinkActive(item)
                      ? 'bg-surface-muted font-semibold text-content'
                      : 'text-content-muted hover:bg-surface-muted/70 hover:text-content',
                  ]"
                >
                  {{ item.label }}
                </NuxtLink>
              </template>
            </template>
          </nav>

          <div class="mt-3 border-t border-line pt-3">
            <template v-if="user">
              <div class="flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <p class="typo-label truncate">{{ displayName }}</p>
                  <p class="typo-caption truncate">{{ user.email }}</p>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-neutral shrink-0"
                  @click="$emit('logout')"
                >
                  Sair
                </button>
              </div>
            </template>
            <template v-else>
              <div class="grid grid-cols-2 gap-2 sm:max-w-xs">
                <NuxtLink :to="config.public.loginPath" class="btn btn-sm btn-neutral w-full">
                  Entrar
                </NuxtLink>
                <NuxtLink :to="config.public.registerPath" class="btn btn-sm btn-confirm w-full">
                  Criar conta
                </NuxtLink>
              </div>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>