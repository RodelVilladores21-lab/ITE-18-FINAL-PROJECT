<script setup>
import { ref, computed, onMounted } from 'vue'
import Employees from './views/Employees.vue'
import Sidebar from './components/Sidebar.vue'
import Topbar from './components/Topbar.vue'

import Login from './views/Login.vue'
import Dashboard from './views/Dashboard.vue'
import Farms from './views/Farms.vue'
import Crops from './views/Crops.vue'
import Plantings from './views/Plantings.vue'
import Harvests from './views/Harvests.vue'
import RejectedDamaged from './views/RejectedDamaged.vue'
import Inventory from './views/Inventory.vue'
import ActivityLogs from './views/ActivityLogs.vue'

import { useAgriData } from './composables/useAgriData'
import { api, getToken, setSession, clearSession } from './services_api'

const { loadData } = useAgriData()

const user = ref(null)
const active = ref('Dashboard')

const pages = {
  Dashboard,
  Farms,
  Crops,
  Plantings,
  Harvests,
  'Rejected / Damaged Crops': RejectedDamaged,
  Inventory,
  Employees,
  'Activity Logs': ActivityLogs
}

const currentPage = computed(() => pages[active.value] || Dashboard)

onMounted(async () => {
  if (!getToken()) return
  try {
    const profile = await api('/auth/me')
    user.value = { ...profile, name: profile.full_name, role: profile.role }
    await loadData()
  } catch {
    clearSession()
    user.value = null
  }
})

async function login(account) {
  user.value = { ...account.user, name: account.user.full_name, role: account.user.role }
  setSession(account.access_token, user.value)
  try {
    await loadData()
    active.value = 'Dashboard'
  } catch (error) {
    clearSession()
    user.value = null
    window.alert(`Unable to load AgriTrack data: ${error.message}`)
  }
}

function logout() {
  clearSession()
  user.value = null
  active.value = 'Dashboard'
}

function navigate(page) {
  active.value = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <Login
    v-if="!user"
    @login="login"
  />

  <div v-else class="app-layout">

    <Sidebar
      :active="active"
      :user="user"
      @navigate="navigate"
      @logout="logout"
    />

    <main class="main-content">

      <Topbar
        :title="active"
        :user="user"
      />

      <component :is="currentPage" />

      <footer>
        AgriTrack · Farm Management System
      </footer>

    </main>
  </div>
</template>