<script setup>
import ModuleManager from '../components/ModuleManager.vue'

const fields = [
  { key: 'farmId', label: 'Farm', type: 'farm' },
  { key: 'cropId', label: 'Crop', type: 'crop' },
  { key: 'date', label: 'Harvest Date', type: 'date' },
  { key: 'quantity', label: 'Harvest Quantity', type: 'number' },
  {
    key: 'unit',
    label: 'Unit',
    type: 'select',
    options: ['kg', 'tons', 'sacks', 'crates']
  },
  { key: 'notes', label: 'Notes', type: 'text' }
]

const columns = [
  { key: 'farmId', label: 'Farm' },
  { key: 'cropId', label: 'Crop' },
  { key: 'date', label: 'Harvest Date' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'unit', label: 'Unit' },
  { key: 'notes', label: 'Notes' }
]
</script>

<template>
  <ModuleManager module="Harvests" :fields="fields" :columns="columns" />
</template>