// app/composables/useTheme.ts
export type ThemeMode = 'light' | 'dark'
export type ThemePalette =
  | 'default'
  | 'ocean'
  | 'terracotta'
  | 'graphite'
  | 'nordic'
  | 'pop'
  | 'amethyst'

export interface PaletteOption {
  id: ThemePalette
  label: string
  swatches: [string, string, string]
}

export const THEME_PALETTES: PaletteOption[] = [
  { id: 'default', label: 'Padrão', swatches: ['#10b981', '#fbbf24', '#ef4444'] },
  { id: 'ocean', label: 'Corporativo Oceano', swatches: ['#0d9488', '#2563eb', '#e11d48'] },
  { id: 'terracotta', label: 'Editorial Terracota', swatches: ['#15803d', '#ea580c', '#b91c1c'] },
  { id: 'graphite', label: 'Tech Grafite', swatches: ['#059669', '#7c3aed', '#dc2626'] },
  { id: 'nordic', label: 'Botânico Nórdico', swatches: ['#a7f3d0', '#fde68a', '#fecdd3'] },
  { id: 'pop', label: 'Neo-Brutalismo Pop', swatches: ['#a3e635', '#fde047', '#38bdf8'] },
  { id: 'amethyst', label: 'Veludo Ametista', swatches: ['#0d9488', '#7c3aed', '#db2777'] },
]

export function useTheme() {
  const theme = useCookie<ThemeMode>('app-theme', {
    default: () => 'light',
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  const palette = useCookie<ThemePalette>('app-palette', {
    default: () => 'default',
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  const isDark = computed(() => theme.value === 'dark')

  const currentPalette = computed<PaletteOption>(() =>
    THEME_PALETTES.find(item => item.id === palette.value) ?? THEME_PALETTES[0]!,
  )

  function setTheme(mode: ThemeMode) {
    theme.value = mode
  }

  function toggleTheme() {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  function setPalette(name: ThemePalette) {
    palette.value = name
  }

  return {
    theme,
    palette,
    palettes: THEME_PALETTES,
    currentPalette,
    isDark,
    setTheme,
    toggleTheme,
    setPalette,
  }
}