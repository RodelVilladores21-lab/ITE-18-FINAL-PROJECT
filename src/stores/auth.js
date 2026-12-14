import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api, getToken, setSession, clearSession } from '../services_api'
import { useAgriStore } from './agri'
import { resetHr } from '../composables/useEmployees'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  // true once the saved session has been checked (done once, on the first navigation)
  const restored = ref(false)

  async function restore() {
    restored.value = true
    if (!getToken()) return
    try {
      const profile = await api('/auth/me')
      user.value = { ...profile, name: profile.full_name, role: profile.role }
      await useAgriStore().loadData()
    } catch {
      clearSession()
      user.value = null
    }
  }

  async function login(account) {
    user.value = { ...account.user, name: account.user.full_name, role: account.user.role }
    setSession(account.access_token, user.value)
    try {
      await useAgriStore().loadData()
    } catch (error) {
      logout()
      throw error
    }
  }

  function logout() {
    clearSession()
    user.value = null
    useAgriStore().reset()
    resetHr()
  }

  return { user, restored, restore, login, logout }
})