<script setup>
import ModuleManager from '../components/ModuleManager.vue'

const fields = [
  { key: 'name', label: 'Crop Name', type: 'text' },
  { key: 'variety', label: 'Crop Variety', type: 'text' },
  { key: 'description', label: 'Description and Purpose', type: 'textarea' }
]

const columns = [
  { key: 'name', label: 'Crop Name' },
  { key: 'variety', label: 'Variety' },
  { key: 'description', label: 'Description / Purpose' }
]
</script>

<template>
  <ModuleManager module="Crops" :fields="fields" :columns="columns" />
</template>