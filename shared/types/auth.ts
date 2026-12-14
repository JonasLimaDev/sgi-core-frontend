// sgi-core-frontend/shared/types/auth.ts
export interface GroupSchema {
  id: number
  name: string
}

export interface PermissionItemSchema {
  app_label: string
  model: string
  codename: string
  name: string
}

export interface UserSchema {
  id: number
  email: string
  first_name?: string | null
  last_name?: string | null
  is_active: boolean
  groups: GroupSchema[]
  permissions: Array<string | Partial<PermissionItemSchema>>
}

export interface UserLoggedSchema {
  token: string
  user: UserSchema
}

export interface LoginSchema {
  username: string
  password: string
}

export interface RegisterSchema {
  email: string
  password: string
  first_name?: string
  last_name?: string
}

export interface CreatedUserSchema {
  email: string
  first_name?: string | null
  last_name?: string | null
}

export interface UserListSchema {
  id: number
  email: string
  first_name?: string | null
  last_name?: string | null
  is_active: boolean
  groups: GroupSchema[]
}

export interface UpdateGroupsSchema {
  group_ids: number[]
}

export type AuthUser = UserSchema