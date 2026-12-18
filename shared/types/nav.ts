export interface CoreNavItem {
  label: string
  shortLabel?: string
  description?: string
  to: string
  order?: number
  exact?: boolean
  external?: boolean
  requiresAuth?: boolean
  requiredGroup?: string
  requiredPermission?: string
  children?: CoreNavItem[]
}