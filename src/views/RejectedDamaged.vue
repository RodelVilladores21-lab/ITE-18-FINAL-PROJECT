<script setup>
import ModuleManager from '../components/ModuleManager.vue'

const fields = [
  { key: 'farmId', label: 'Farm', type: 'farm' },
  { key: 'cropId', label: 'Crop', type: 'crop' },
  { key: 'date', label: 'Date', type: 'date' },
  {
    key: 'lossType',
    label: 'Record Type',
    type: 'select',
    options: ['Rejected', 'Damaged']
  },
  { key: 'quantity', label: 'Affected Quantity', type: 'number' },
  {
    key: 'unit',
    label: 'Unit',
    type: 'select',
    options: ['kg', 'tons', 'sacks', 'crates']
  },
  { key: 'reason', label: 'Reason', type: 'text' },
  { key: 'notes', label: 'Additional Notes', type: 'textarea' }
]

const columns = [
  { key: 'farmId', label: 'Farm' },
  { key: 'cropId', label: 'Crop' },
  { key: 'date', label: 'Date' },
  { key: 'lossType', label: 'Type' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'unit', label: 'Unit' },
  { key: 'reason', label: 'Reason' }
]
</script>

<template>
  <ModuleManager
    module="Rejected / Damaged Crops"
    :fields="fields"
    :columns="columns"
  />
</template>