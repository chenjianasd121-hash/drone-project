import { createRouter, createWebHistory } from 'vue-router'
import { pageLoaders } from './page-loaders'
import { useSessionStore } from '@/stores/session'
import type { components } from '@/generated/api'
import { deliveryRoutes } from '@/modules/delivery/router/routes'

declare module 'vue-router' {
  interface RouteMeta {
    pageId?: string
    roles?: components['schemas']['RoleCode'][]
    title?: string
    public?: boolean
    layout?: 'public' | 'user' | 'ops' | 'auth'
    standalone?: boolean
    surface?: 'admin' | 'delivery'
  }
}
const adminPages = [
  'overview',
  'users',
  'operators',
  'applications',
  'roles',
  'drones',
  'agents',
  'agent-health',
  'stations',
  'nodes',
  'node-inspection',
  'missions',
  'logs',
  'settings-basic',
  'settings-delivery',
  'settings-notifications',
  'settings-security',
  'settings-data',
  'settings-status',
] as const
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    ...deliveryRoutes.map((route) => ({ ...route, meta: { ...route.meta, surface: 'delivery' as const } })),
    { path: '/admin', redirect: '/admin/overview' },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: pageLoaders.login,
      meta: { pageId: 'login', surface: 'admin' },
    },
    ...adminPages.map((id) => ({
      path: `/admin/${id}`,
      name: `admin-${id}`,
      component: pageLoaders[id],
      meta: {
        pageId: id,
        roles: ['ADMIN'] as components['schemas']['RoleCode'][],
        surface: 'admin' as const,
      },
    })),
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/auth/NotFound.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.beforeEach(async (to) => {
  const session = useSessionStore()
  await session.restore()
  if (to.meta.roles && !session.role)
    return {
      path: to.path.startsWith('/admin')
        ? '/admin/login'
        : to.path.startsWith('/ops')
          ? '/ops/login'
          : '/login',
      query: { redirect: to.fullPath },
    }
  if (to.meta.roles && !to.meta.roles.some((role) => session.roles.includes(role))) return '/403'
  if (to.name === 'admin-login' && session.roles.includes('ADMIN')) return '/admin/overview'
})
router.afterEach((to, _from, failure) => {
  if (failure) return
  document.documentElement.dataset.appSurface = to.meta.surface || 'admin'
  if (to.meta.title) document.title = `${to.meta.title} · 云翼乡递`
})
