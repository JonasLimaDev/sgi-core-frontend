// sgi-core-frontend/shared/types/nav.ts
export interface CoreNavItem {
  label: string
  to: string
  order?: number
  exact?: boolean
  external?: boolean
  requiresAuth?: boolean
  requiredGroup?: string
  requiredPermission?: string
}