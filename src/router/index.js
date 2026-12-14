import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// meta.title must match the names used in Sidebar.vue
const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', name: 'login', component: () => import('../views/Login.vue'), meta: { public: true, title: 'Login' } },
  { path: '/dashboard', name: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: 'Dashboard' } },
  { path: '/farms', name: 'farms', component: () => import('../views/Farms.vue'), meta: { title: 'Farms' } },
  { path: '/crops', name: 'crops', component: () => import('../views/Crops.vue'), meta: { title: 'Crops' } },
  { path: '/plantings', name: 'plantings', component: () => import('../views/Plantings.vue'), meta: { title: 'Plantings' } },
  { path: '/harvests', name: 'harvests', component: () => import('../views/Harvests.vue'), meta: { title: 'Harvests' } },
  { path: '/rejected-damaged', name: 'rejected-damaged', component: () => import('../views/RejectedDamaged.vue'), meta: { title: 'Rejected / Damaged Crops' } },
  { path: '/inventory', name: 'inventory', component: () => import('../views/Inventory.vue'), meta: { title: 'Inventory' } },
  { path: '/employees', name: 'employees', component: () => import('../views/Employees.vue'), meta: { title: 'Employees', roles: ['admin', 'manager'] } },
  { path: '/activity-logs', name: 'activity-logs', component: () => import('../views/ActivityLogs.vue'), meta: { title: 'Activity Logs' } },
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0, behavior: 'smooth' })
})

router.beforeEach(async to => {
  const auth = useAuthStore()
  if (!auth.restored) await auth.restore()

  if (to.meta.public) {
    // a signed-in user has no reason to see the login page
    return auth.user ? { name: 'dashboard' } : true
  }
  if (!auth.user) return { name: 'login' }
  if (to.meta.roles && !to.meta.roles.includes(auth.user.role)) return { name: 'dashboard' }
  return true
})

export default router