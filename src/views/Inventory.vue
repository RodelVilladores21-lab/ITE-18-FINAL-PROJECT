<script setup>
import { useAgriData } from '../composables/useAgriData'
import ModuleManager from '../components/ModuleManager.vue'
import DataTable from '../components/DataTable.vue'

const { data } = useAgriData()

const fields = [
  { key: 'name', label: 'Inventory Item', type: 'text' },
  { key: 'quantity', label: 'Current Quantity', type: 'number' },
  { key: 'unit', label: 'Unit', type: 'text' },
  { key: 'reorderLevel', label: 'Reorder Level', type: 'number' }
]

const columns = [
  { key: 'name', label: 'Item' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'unit', label: 'Unit' },
  { key: 'reorderLevel', label: 'Reorder Level' }
]

const transactionColumns = [
  { key: 'dateTime', label: 'Date / Time' },
  { key: 'user', label: 'User' },
  { key: 'item', label: 'Item' },
  { key: 'transactionType', label: 'Transaction' },
  { key: 'direction', label: 'IN / OUT' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'balance', label: 'Balance' }
]
</script>

<template>
  <section>
    <ModuleManager module="Inventory" :fields="fields" :columns="columns" />

    <div class="panel">
      <h3>Inventory Transaction History</h3>
      <p class="muted">Track stock additions, deductions, and adjustments.</p>

      <DataTable
        :columns="transactionColumns"
        :records="data.inventoryTransactions"
        :show-actions="false"
      />
    </div>
  </section>
</template>