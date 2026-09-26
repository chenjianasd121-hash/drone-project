import type { components } from '@/generated/api'

const verificationKey = 'cloudwing.password-reset.verification'
const resultKey = 'cloudwing.password-reset.result'

export type PasswordResetVerification = components['schemas']['PasswordResetVerification']

export function savePasswordResetVerification(value: PasswordResetVerification) {
  sessionStorage.setItem(verificationKey, JSON.stringify(value))
  sessionStorage.removeItem(resultKey)
}

export function loadPasswordResetVerification(): PasswordResetVerification | null {
  const raw = sessionStorage.getItem(verificationKey)
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<PasswordResetVerification>
    if (
      typeof value.reset_token !== 'string' ||
      typeof value.phone_masked !== 'string' ||
      typeof value.expires_at !== 'string' ||
      Date.parse(value.expires_at) <= Date.now()
    ) {
      clearPasswordResetVerification()
      return null
    }
    return value as PasswordResetVerification
  } catch {
    clearPasswordResetVerification()
    return null
  }
}

export function clearPasswordResetVerification() {
  sessionStorage.removeItem(verificationKey)
}

export function completePasswordReset(phoneMasked: string, resetAt: string) {
  clearPasswordResetVerification()
  sessionStorage.setItem(resultKey, JSON.stringify({ phoneMasked, resetAt }))
}

export function loadPasswordResetResult() {
  const raw = sessionStorage.getItem(resultKey)
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as { phoneMasked?: unknown; resetAt?: unknown }
    return typeof value.phoneMasked === 'string' && typeof value.resetAt === 'string'
      ? { phoneMasked: value.phoneMasked, resetAt: value.resetAt }
      : null
  } catch {
    return null
  }
}
