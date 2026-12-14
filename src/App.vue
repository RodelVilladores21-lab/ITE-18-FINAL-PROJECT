<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import Topbar from './components/Topbar.vue'
import { useAuthStore } from './stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const active = computed(() => route.meta.title || 'Dashboard')

async function onLogin(account) {
  try {
    await auth.login(account)
    router.push({ name: 'dashboard' })
  } catch (error) {
    window.alert(`Unable to load AgriTrack data: ${error.message}`)
  }
}

function navigate(page) {
  const target = router.getRoutes().find(r => r.meta.title === page)
  if (target) router.push(target.path)
}

function logout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <router-view v-if="route.meta.public" @login="onLogin" />

  <div v-else-if="auth.user" class="app-layout">
    <Sidebar
      :active="active"
      :user="auth.user"
      @navigate="navigate"
      @logout="logout"
    />

    <main class="main-content">
      <Topbar :title="active" :user="auth.user" />

      <router-view />

      <footer>
        AgriTrack · Farm Management System
      </footer>
    </main>
  </div>
</template>