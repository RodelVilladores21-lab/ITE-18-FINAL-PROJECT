<script setup>
import ModuleManager from '../components/ModuleManager.vue'

const fields = [
  { key: 'name', label: 'Farm Name', type: 'text' },
  { key: 'location', label: 'Location', type: 'text' },
  { key: 'area', label: 'Farm Area', type: 'number' },
  { key: 'unit', label: 'Area Unit', type: 'select', options: ['hectares', 'acres'] }
]

const columns = [
  { key: 'name', label: 'Farm Name' },
  { key: 'location', label: 'Location' },
  { key: 'area', label: 'Area' },
  { key: 'unit', label: 'Unit' }
]
</script>

<template>
  <ModuleManager module="Farms" :fields="fields" :columns="columns" />
</template>