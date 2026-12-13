<script setup>
defineProps({
  active: String,
  user: Object
})

const emit = defineEmits(['navigate', 'logout'])

const modules = [
  'Dashboard',
  'Farms',
  'Crops',
  'Plantings',
  'Harvests',
  'Rejected / Damaged Crops',
  'Inventory',
  'Employees',
  'Activity Logs'
]
</script>

<template>
  <aside class="sidebar">
    <h2>🌱 AgriTrack</h2>
    <p class="sidebar-label">FARM MANAGEMENT</p>

    <button
      v-for="page in modules"
      :key="page"
      :class="{ selected: active === page }"
      @click="emit('navigate', page)"
    >
      {{ page }}
    </button>

    <div class="user-area">
      <strong>{{ user.name }}</strong>
      <small>{{ user.role }}</small>

      <button class="logout" @click="emit('logout')">
        ↪ Logout
      </button>
    </div>
  </aside>
</template>