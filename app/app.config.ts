// sgi-core-frontend/app/app.config.ts
import type { CoreNavItem } from '../shared/types/nav'

const navItems: Record<string, CoreNavItem | false> = {
  home: {
    label: 'Início',
    to: '/',
    order: 0,
    exact: true,
  },
}

export default defineAppConfig({
  sgi: {
    appName: 'SGI Core',
    navItems,
  },
})