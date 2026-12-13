<script setup>
import { ref } from 'vue'
import { apiLogin } from '../services_api'

const emit = defineEmits(['login'])

const email = ref('')
const password = ref('')
const error = ref('')

async function submitLogin() {
  error.value = ''
  try {
    const account = await apiLogin(email.value.trim().toLowerCase(), password.value)
    emit('login', account)
  } catch (err) {
    error.value = err.message || 'Unable to sign in.'
  }

}
</script>

<template>
  <main class="login-page">
    <form class="login-card" @submit.prevent="submitLogin">
      <div class="logo">🌱</div>

      <p class="eyebrow">FARM MANAGEMENT SYSTEM</p>
      <h1>AgriTrack</h1>
      <p class="muted">Sign in to manage your farm operations.</p>

      <label>Email</label>
      <input v-model="email" type="email" required>

      <label>Password</label>
      <input v-model="password" type="password" required>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="primary full">Sign In</button>

      <div class="demo">Sign in using an account registered in AgriTrack.</div>
    </form>
  </main>
</template>