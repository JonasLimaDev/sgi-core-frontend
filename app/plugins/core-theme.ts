// app/plugins/core-theme.ts
export default defineNuxtPlugin(() => {
  const { isDark, palette } = useTheme()

  useHead({
    htmlAttrs: {
      class: computed(() => (isDark.value ? 'dark' : undefined)),
      'data-theme': computed(() => (palette.value === 'default' ? undefined : palette.value)),
    },
  })
})