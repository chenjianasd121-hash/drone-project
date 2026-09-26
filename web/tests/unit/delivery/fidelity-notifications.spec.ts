import { computed } from 'vue'
import { expect, it } from 'vitest'
import { fidelityApi } from '@/modules/delivery/api/fidelity'

it('两端通知未读角标响应已读更新，且互不影响', () => {
  const userCount = computed(() => fidelityApi.notificationCount('user-notifications'))
  const operatorCount = computed(() => fidelityApi.notificationCount('ops-notifications'))
  expect(userCount.value).toBe(3)
  expect(operatorCount.value).toBe(3)
  fidelityApi.markRead('user-notifications:g0-0')
  expect(userCount.value).toBe(2)
  expect(operatorCount.value).toBe(3)
  fidelityApi.markRead('user-notifications:g0-1')
  fidelityApi.markRead('user-notifications:g0-2')
  expect(userCount.value).toBe(0)
  fidelityApi.markRead('ops-notifications:g2-0')
  expect(operatorCount.value).toBe(2)
})
