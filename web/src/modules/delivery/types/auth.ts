export type AppRole = 'USER' | 'OPERATOR'

export interface SessionIdentity {
  id: string
  name: string
  role: AppRole
  title: string
  avatar?: string
}

export interface LoginInput {
  account: string
  password: string
  role: AppRole
  code: string
  captchaId?: string
}
