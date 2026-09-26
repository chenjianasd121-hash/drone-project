import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useSessionStore as useApplicationSession } from '@/stores/session'
import type { LoginInput } from '@/modules/delivery/types/auth'

export const useSessionStore = defineStore('delivery-session', () => {
  const application = useApplicationSession()
  const identity = computed(() => application.deliveryIdentity)
  const role = computed(() => identity.value?.role ?? null)
  const loggingIn = computed(() => application.loggingIn)
  const isAuthenticated = computed(() => identity.value !== null)
  const login = (input: LoginInput) => application.loginDelivery(input)
  const logout = () => application.logout()
  return { identity, role, loggingIn, isAuthenticated, login, logout }
})
