<script setup>
import ModuleManager from '../components/ModuleManager.vue'

const fields = [
  { key: 'farmId', label: 'Farm', type: 'farm' },
  { key: 'cropId', label: 'Crop', type: 'crop' },
  { key: 'area', label: 'Planting Area (hectares)', type: 'number' },
  { key: 'plantedDate', label: 'Planting Date', type: 'date' },
  { key: 'expectedHarvest', label: 'Expected Harvest Date', type: 'date' },
  {
    key: 'status',
    label: 'Status',
    type: 'select',
    options: ['Planted', 'Growing', 'Ready for Harvest', 'Harvested']
  }
]

const columns = [
  { key: 'farmId', label: 'Farm' },
  { key: 'cropId', label: 'Crop' },
  { key: 'area', label: 'Area' },
  { key: 'plantedDate', label: 'Planting Date' },
  { key: 'expectedHarvest', label: 'Expected Harvest' },
  { key: 'status', label: 'Status' }
]
</script>

<template>
  <ModuleManager module="Plantings" :fields="fields" :columns="columns" />
</template>