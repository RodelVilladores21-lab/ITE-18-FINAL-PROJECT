<script setup>
import { useAgriData } from '../composables/useAgriData'
import DataTable from '../components/DataTable.vue'

const { data } = useAgriData()

const columns = [
  { key: 'dateTime', label: 'Date / Time' },
  { key: 'user', label: 'User' },
  { key: 'action', label: 'Action' },
  { key: 'module', label: 'Module' },
  { key: 'details', label: 'Details' }
]
</script>

<template>
  <section class="panel">
    <h3>System Activity Logs</h3>
    <p class="muted">Monitor activities performed in AgriTrack.</p>

    <DataTable
      :columns="columns"
      :records="data.activityLogs"
      :show-actions="false"
    />
  </section>
</template>