<script setup>
defineProps({
  title: String,
  user: Object
})
</script>

<template>
  <header class="topbar">
    <div>
      <small>AGRITRACK / MANAGEMENT</small>
      <h1>{{ title }}</h1>
    </div>

    <span>Welcome, {{ user.name }}</span>
  </header>
</template>