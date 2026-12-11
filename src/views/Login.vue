<script setup>
import { ref } from 'vue'

const emit = defineEmits(['login'])

const email = ref('admin@agritrack.com')
const password = ref('password123')
const error = ref('')

function submitLogin() {
  if (
    email.value.trim().toLowerCase() === 'admin@agritrack.com' &&
    password.value === 'password123'
  ) {
    error.value = ''

    emit('login', {
      name: 'AgriTrack Admin',
      email: email.value,
      role: 'Farm Owner'
    })
  } else {
    error.value = 'Invalid email or password.'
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

      <div class="demo">
        Demo Email: admin@agritrack.com<br>
        Demo Password: password123
      </div>
    </form>
  </main>
</template>