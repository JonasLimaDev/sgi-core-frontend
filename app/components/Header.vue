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

const appSwitcherRef = ref<HTMLElement | null>(null)
const paletteMenuRef = ref<HTMLElement | null>(null)
const accountMenuRef = ref<HTMLElement | null>(null)

const isAppSwitcherOpen = ref(false)
const isPaletteMenuOpen = ref(false)
const isAccountMenuOpen = ref(false)

const sgiConfig = computed<SgiAppConfig>(
  () => (appConfig as { sgi?: SgiAppConfig }).sgi ?? {},
)

const brandName = computed(() => sgiConfig.value.appName || 'SGI')

const displayName = computed(() => {
  if (!props.user) return ''
  const fullName = [props.user.first_name, props.user.last_name].filter(Boolean).join(' ').trim()
  return fullName || props.user.email
})

const userInitial = computed(() => {
  const source = displayName.value || props.user?.email || ''
  return source.trim().charAt(0).toUpperCase() || '?'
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

function isItemAllowed(item: CoreNavItem): boolean {
  if (item.requiresAuth && !props.user) return false
  if (item.requiredGroup && !props.user?.groups.some(g => g.name === item.requiredGroup)) return false
  if (item.requiredPermission && !hasRequiredPermission(item.requiredPermission)) return false
  return true
}

function isLinkActive(item: CoreNavItem): boolean {
  if (item.external) return false
  if (item.exact || item.to === '/') {
    return route.path === item.to
  }
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

const switcherApps = computed<CoreNavItem[]>(() => {
  const itemsMap = sgiConfig.value.navItems ?? {}
  return Object.values(itemsMap)
    .filter((item): item is CoreNavItem => Boolean(item && typeof item === 'object' && item.label && item.to))
    .filter(isItemAllowed)
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100))
})

const activeApp = computed<CoreNavItem | null>(() => {
  const candidates = switcherApps.value
    .filter(app => !app.external && app.to !== '/')
    .sort((a, b) => b.to.length - a.to.length)

  return (
    candidates.find(app =>
      isLinkActive(app) || Boolean(app.children?.some(child => isLinkActive(child))),
    ) ?? null
  )
})

const activeSubLinks = computed<CoreNavItem[]>(() => {
  const children = activeApp.value?.children ?? []
  return children
    .filter(item => Boolean(item && item.label && item.to))
    .filter(isItemAllowed)
    .sort((a, b) => (a.order ?? 100) - (b.order ?? 100))
})

function isAppSelected(app: CoreNavItem): boolean {
  if (app.to === '/') return !activeApp.value && route.path === '/'
  return activeApp.value?.to === app.to
}

function closeAllMenus() {
  isAppSwitcherOpen.value = false
  isPaletteMenuOpen.value = false
  isAccountMenuOpen.value = false
}

function toggleAppSwitcher() {
  const next = !isAppSwitcherOpen.value
  closeAllMenus()
  isAppSwitcherOpen.value = next
}

function togglePaletteMenu() {
  const next = !isPaletteMenuOpen.value
  closeAllMenus()
  isPaletteMenuOpen.value = next
}

function toggleAccountMenu() {
  const next = !isAccountMenuOpen.value
  closeAllMenus()
  isAccountMenuOpen.value = next
}

function selectPalette(id: ThemePalette) {
  setPalette(id)
  isPaletteMenuOpen.value = false
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as Node | null
  if (!target) return

  if (isAppSwitcherOpen.value && appSwitcherRef.value && !appSwitcherRef.value.contains(target)) {
    isAppSwitcherOpen.value = false
  }
  if (isPaletteMenuOpen.value && paletteMenuRef.value && !paletteMenuRef.value.contains(target)) {
    isPaletteMenuOpen.value = false
  }
  if (isAccountMenuOpen.value && accountMenuRef.value && !accountMenuRef.value.contains(target)) {
    isAccountMenuOpen.value = false
  }
}

function handleDocumentKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    closeAllMenus()
  }
}

watch(() => route.fullPath, closeAllMenus)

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
  <!-- Barra principal (sticky em todos os viewports) -->
  <header class="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur transition-colors">
    <div class="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6 lg:px-6 xl:px-8">
      <!-- Esquerda: App Switcher + Marca / Módulo ativo + Rotas internas (desktop) -->
      <div class="flex min-w-0 items-center gap-2 sm:gap-2.5 lg:gap-4">
        <!-- App Switcher -->
        <div v-if="switcherApps.length" ref="appSwitcherRef" class="sm:relative">
          <button
            type="button"
            aria-haspopup="menu"
            :aria-expanded="isAppSwitcherOpen"
            aria-label="Alternar aplicação"
            title="Alternar aplicação"
            :class="[
              'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral',
              isAppSwitcherOpen
                ? 'border-confirm/50 bg-surface-muted text-content'
                : 'border-line bg-surface text-content-muted hover:bg-surface-muted hover:text-content',
            ]"
            @click="toggleAppSwitcher"
          >
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M3 3h3.5v3.5H3V3Zm5.25 0h3.5v3.5h-3.5V3Zm5.25 0H17v3.5h-3.5V3ZM3 8.25h3.5v3.5H3v-3.5Zm5.25 0h3.5v3.5h-3.5v-3.5Zm5.25 0H17v3.5h-3.5v-3.5ZM3 13.5h3.5V17H3v-3.5Zm5.25 0h3.5V17h-3.5v-3.5Zm5.25 0H17V17h-3.5v-3.5Z" />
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
              v-if="isAppSwitcherOpen"
              role="menu"
              aria-label="Aplicações disponíveis"
              class="absolute inset-x-3 top-full z-50 mt-2 rounded-xl border border-line bg-surface p-3 shadow-lg sm:inset-x-auto sm:left-0 sm:w-[22rem]"
            >
              <p class="typo-overline mb-2 px-1">
                Aplicações
              </p>

              <div class="grid grid-cols-2 gap-2">
                <template v-for="app in switcherApps" :key="`${app.to}-${app.label}`">
                  <a
                    v-if="app.external"
                    :href="app.to"
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    class="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-2.5 text-left transition-colors hover:bg-surface-muted"
                  >
                    <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-muted text-sm font-bold text-content">
                      {{ (app.label.trim().charAt(0) || '?').toUpperCase() }}
                    </span>
                    <span class="text-sm font-semibold leading-tight text-content">
                      {{ app.label }}
                    </span>
                    <span v-if="app.description" class="typo-caption line-clamp-2">
                      {{ app.description }}
                    </span>
                  </a>

                  <NuxtLink
                    v-else
                    :to="app.to"
                    role="menuitem"
                    :class="[
                      'flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-colors',
                      isAppSelected(app)
                        ? 'border-confirm/50 bg-confirm/10'
                        : 'border-line bg-surface hover:bg-surface-muted',
                    ]"
                  >
                    <span
                      :class="[
                        'flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold',
                        isAppSelected(app)
                          ? 'bg-confirm text-confirm-fg'
                          : 'bg-surface-muted text-content',
                      ]"
                    >
                      <svg
                        v-if="app.to === '/'"
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
                      </svg>
                      <template v-else>
                        {{ (app.label.trim().charAt(0) || '?').toUpperCase() }}
                      </template>
                    </span>

                    <span class="text-sm font-semibold leading-tight text-content">
                      {{ app.label }}
                    </span>

                    <span v-if="app.description" class="typo-caption line-clamp-2">
                      {{ app.description }}
                    </span>
                  </NuxtLink>
                </template>
              </div>
            </div>
          </Transition>
        </div>

        <!-- Marca + Nome do módulo ativo -->
        <div class="flex min-w-0 items-center gap-2">
          <NuxtLink to="/" class="typo-section-title shrink-0 whitespace-nowrap">
            {{ brandName }}
          </NuxtLink>

          <template v-if="activeApp">
            <span class="text-content-muted/60" aria-hidden="true">/</span>
            <NuxtLink
              :to="activeApp.to"
              class="truncate text-sm font-semibold text-content-muted transition-colors hover:text-content sm:text-base"
            >
              {{ activeApp.label }}
            </NuxtLink>
          </template>
        </div>

        <!-- Navegação interna do layer ativo (desktop lg+) -->
        <nav
          v-if="$slots.nav || activeSubLinks.length"
          class="hidden items-center gap-1 lg:flex lg:border-l lg:border-line lg:pl-4"
          aria-label="Navegação do módulo"
        >
          <slot v-if="$slots.nav" name="nav" />
          <template v-else>
            <template v-for="item in activeSubLinks" :key="`${item.to}-${item.label}`">
              <a
                v-if="item.external"
                :href="item.to"
                target="_blank"
                rel="noopener noreferrer"
                class="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-muted hover:text-content"
              >
                {{ item.shortLabel || item.label }}
              </a>
              <NuxtLink
                v-else
                :to="item.to"
                :aria-current="isLinkActive(item) ? 'page' : undefined"
                :class="[
                  'whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
                  isLinkActive(item)
                    ? 'bg-surface-muted font-semibold text-content'
                    : 'text-content-muted hover:bg-surface-muted/70 hover:text-content',
                ]"
              >
                {{ item.shortLabel || item.label }}
              </NuxtLink>
            </template>
          </template>
        </nav>
      </div>

      <!-- Direita: Seletor de paleta + Claro/Escuro + Conta -->
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <!-- Seletor de Paleta -->
        <div ref="paletteMenuRef" class="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            :aria-expanded="isPaletteMenuOpen"
            aria-label="Selecionar paleta de cores"
            class="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2 text-sm font-medium text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral sm:px-3 lg:px-2.5 xl:px-3"
            @click="togglePaletteMenu"
          >
            <span class="flex items-center -space-x-1" aria-hidden="true">
              <span
                v-for="(color, idx) in currentPalette!.swatches"
                :key="idx"
                class="h-3 w-3 rounded-full border border-surface"
                :style="{ backgroundColor: color }"
              />
            </span>
            <span class="hidden max-w-[140px] truncate sm:inline lg:hidden xl:inline">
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
          class="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-surface px-2 text-sm font-medium text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral sm:px-3 lg:px-2.5 xl:px-3"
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

          <span class="hidden sm:inline lg:hidden xl:inline">
            {{ isDark ? 'Claro' : 'Escuro' }}
          </span>
        </button>

        <!-- Menu compacto de conta (Mobile e Tablet < lg) -->
        <div ref="accountMenuRef" class="sm:relative lg:hidden">
          <button
            type="button"
            aria-haspopup="menu"
            :aria-expanded="isAccountMenuOpen"
            :aria-label="user ? 'Menu da conta' : 'Acessar conta'"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-sm font-semibold text-content transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral"
            @click="toggleAccountMenu"
          >
            <span v-if="user">{{ userInitial }}</span>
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
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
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
              v-if="isAccountMenuOpen"
              role="menu"
              class="absolute inset-x-3 top-full z-50 mt-2 rounded-xl border border-line bg-surface p-3 shadow-lg sm:inset-x-auto sm:right-0 sm:w-64"
            >
              <template v-if="user">
                <div class="mb-3 space-y-0.5">
                  <p class="typo-label truncate">{{ displayName }}</p>
                  <p class="typo-caption truncate">{{ user.email }}</p>
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-neutral w-full"
                  @click="$emit('logout')"
                >
                  Sair
                </button>
              </template>
              <template v-else>
                <div class="grid grid-cols-2 gap-2">
                  <NuxtLink :to="config.public.loginPath" class="btn btn-sm btn-neutral w-full">
                    Entrar
                  </NuxtLink>
                  <NuxtLink :to="config.public.registerPath" class="btn btn-sm btn-confirm w-full">
                    Criar conta
                  </NuxtLink>
                </div>
              </template>
            </div>
          </Transition>
        </div>

        <!-- Ações de usuário (Desktop lg+) -->
        <div class="hidden items-center gap-2 lg:flex lg:border-l lg:border-line lg:pl-3">
          <template v-if="user">
            <span class="typo-label max-w-[130px] truncate xl:max-w-[180px]">
              {{ displayName }}
            </span>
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
  </header>

  <!-- Navegação interna do layer ativo em mobile/tablet (não-sticky para preservar espaço vertical) -->
  <nav
    v-if="($slots.nav || activeSubLinks.length)"
    aria-label="Navegação do módulo"
    class="border-b border-line bg-surface transition-colors lg:hidden"
  >
    <div class="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 sm:px-6">
      <slot v-if="$slots.nav" name="nav" />
      <template v-else>
        <template v-for="item in activeSubLinks" :key="`sub-${item.to}-${item.label}`">
          <a
            v-if="item.external"
            :href="item.to"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex h-11 shrink-0 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-sm font-medium text-content-muted transition-colors hover:text-content"
          >
            {{ item.label }}
          </a>
          <NuxtLink
            v-else
            :to="item.to"
            :aria-current="isLinkActive(item) ? 'page' : undefined"
            :class="[
              'inline-flex h-11 shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-sm font-medium transition-colors',
              isLinkActive(item)
                ? 'border-confirm font-semibold text-content'
                : 'border-transparent text-content-muted hover:text-content',
            ]"
          >
            {{ item.label }}
          </NuxtLink>
        </template>
      </template>
    </div>
  </nav>
</template>