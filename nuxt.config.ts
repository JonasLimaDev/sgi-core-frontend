// sgi-core-frontend/nuxt.config.ts
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'

const currentDir = dirname(fileURLToPath(import.meta.url))

export default defineNuxtConfig({
  $meta: {
    name: 'core',
  },

  modules: [
    '@pinia/nuxt',
  ],

  vite: {
    plugins: [
      tailwindcss(),
    ],
  },

  css: [
    join(currentDir, './app/assets/css/main.css'),
  ],
  components: [
    {
      path: join(currentDir, './app/components'),
      prefix: 'Core',
    },
  ],

  imports: {
    dirs: [
      join(currentDir, './app/stores'),
    ],
  },

runtimeConfig: {
    public: {
      ssoApiBase: process.env.NUXT_PUBLIC_SSO_API_BASE || 'http://localhost:8000',
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '',
      loginPath: process.env.NUXT_PUBLIC_LOGIN_PATH || '/login',
      registerPath: process.env.NUXT_PUBLIC_REGISTER_PATH || '/register',
    },
  },
  compatibilityDate: '2025-07-15',
})