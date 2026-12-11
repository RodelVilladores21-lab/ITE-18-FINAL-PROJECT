<script setup>
import { ref, computed, onMounted } from 'vue'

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

const { addActivity } = useAgriData()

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
  'Activity Logs': ActivityLogs
}

const currentPage = computed(() => pages[active.value] || Dashboard)

onMounted(() => {
  try {
    user.value = JSON.parse(localStorage.getItem('agri_user') || 'null')
  } catch {
    user.value = null
  }
})

function login(account) {
  user.value = account

  localStorage.setItem('agri_user', JSON.stringify(account))

  addActivity('Login', 'Authentication', 'User logged in.')

  active.value = 'Dashboard'
}

function logout() {
  addActivity('Logout', 'Authentication', 'User logged out.')

  localStorage.removeItem('agri_user')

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