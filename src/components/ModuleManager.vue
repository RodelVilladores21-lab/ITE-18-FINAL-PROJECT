<script setup>
import { ref, computed } from 'vue'
import { useAgriData } from '../composables/useAgriData'
import { useExcel } from '../composables/useExcel'
import DataTable from './DataTable.vue'

const props = defineProps({
  module: {
    type: String,
    required: true
  },
  fields: {
    type: Array,
    required: true
  },
  columns: {
    type: Array,
    required: true
  }
})

const {
  data,
  farmName,
  cropName,
  saveRecord,
  deleteRecord,
  addActivity,
  nextId
} = useAgriData()

const {
  exportModuleExcel,
  importModuleExcel
} = useExcel()

const form = ref({})
const editingId = ref(null)
const search = ref('')
const error = ref('')
const message = ref('')

const keyMap = {
  'Rejected / Damaged Crops': 'losses'
}

const dataKey = computed(() =>
  keyMap[props.module] || props.module.toLowerCase()
)

const records = computed(() => data.value[dataKey.value] || [])

const filteredRecords = computed(() => {
  const keyword = search.value.toLowerCase()

  return records.value.filter(record => {
    return JSON.stringify(record).toLowerCase().includes(keyword)
  })
})

const displayColumns = computed(() =>
  props.columns.map(column => ({
    ...column,
    format: (value, record) => {
      if (column.key === 'farmId') return farmName(value)
      if (column.key === 'cropId') return cropName(value)
      return value ?? ''
    }
  }))
)

function resetForm() {
  form.value = {}
  editingId.value = null
  error.value = ''
}

function edit(record) {
  editingId.value = record.id
  form.value = { ...record }
  error.value = ''
  message.value = ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function remove(record) {
  if (!confirm('Are you sure you want to delete this record?')) return

  try { await deleteRecord(props.module, record.id) } catch (err) { error.value = err.message; return }
  message.value = 'Record deleted successfully.'

  if (editingId.value === record.id) resetForm()
}

async function submit() {
  error.value = ''
  message.value = ''

  for (const field of props.fields) {
    const value = form.value[field.key]

    if (value === undefined || value === null || value === '') {
      error.value = `${field.label} is required.`
      return
    }

    if (field.type === 'number') {
      if (!Number.isFinite(Number(value)) || Number(value) < 0) {
        error.value = `${field.label} must be a valid non-negative number.`
        return
      }

      if (
        ['area', 'quantity'].includes(field.key) &&
        Number(value) <= 0
      ) {
        error.value = `${field.label} must be greater than zero.`
        return
      }
    }
  }

  try {
    await saveRecord(props.module, form.value, editingId.value)

    message.value = editingId.value !== null
      ? 'Record successfully updated.'
      : 'Record successfully added.'

    resetForm()
  } catch (err) {
    error.value = err.message
  }
}

async function importRows(rows) {
  let count = 0

  const requiredColumns = props.fields.map(field => field.key)

  for (const row of rows) {
    if (!requiredColumns.every(key =>
      row[key] !== undefined && row[key] !== ''
    )) {
      continue
    }

    const item = {}

    props.fields.forEach(field => {
      item[field.key] = row[field.key]
    })

    for (const key of ['farmId', 'cropId', 'area', 'quantity', 'reorderLevel']) {
      if (item[key] !== undefined) item[key] = Number(item[key])
    }

    if (
      ['Plantings', 'Harvests', 'Rejected / Damaged Crops'].includes(props.module)
    ) {
      if (!data.value.farms.some(f => f.id === item.farmId)) continue
      if (!data.value.crops.some(c => c.id === item.cropId)) continue
    }

    if (
      ['area', 'quantity'].some(key =>
        item[key] !== undefined && (!Number.isFinite(item[key]) || item[key] <= 0)
      )
    ) continue

    try { await saveRecord(props.module, item) } catch { continue }

    if (props.module === 'Inventory' && item.quantity > 0) {
      const { addInventoryTransaction } = useAgriData()

      addInventoryTransaction(
        item,
        'Stock Added by Excel Import',
        'IN',
        item.quantity,
        item.quantity
      )
    }

    count++
  }

  if (!count) {
    throw new Error('No valid records were imported. Check your Excel columns and IDs.')
  }

  addActivity('Imported Excel records', props.module, `${count} records imported.`)
  message.value = `${count} records successfully imported.`
}

function handleImport(event) {
  importModuleExcel(event, props.module, importRows)
}
</script>

<template>
  <section>
    <div class="panel">
      <h3>{{ editingId !== null ? 'Update Record' : 'Add New Record' }}</h3>

      <form class="form-grid" @submit.prevent="submit">
        <label v-for="field in fields" :key="field.key">
          {{ field.label }}

          <select
            v-if="field.type === 'farm'"
            v-model="form[field.key]"
            required
          >
            <option value="">Select Farm</option>
            <option
              v-for="farm in data.farms"
              :key="farm.id"
              :value="farm.id"
            >
              {{ farm.name }}
            </option>
          </select>

          <select
            v-else-if="field.type === 'crop'"
            v-model="form[field.key]"
            required
          >
            <option value="">Select Crop</option>
            <option
              v-for="crop in data.crops"
              :key="crop.id"
              :value="crop.id"
            >
              {{ crop.name }}
            </option>
          </select>

          <select
            v-else-if="field.type === 'select'"
            v-model="form[field.key]"
            required
          >
            <option value="">Select {{ field.label }}</option>
            <option
              v-for="option in field.options"
              :key="option"
              :value="option"
            >
              {{ option }}
            </option>
          </select>

          <textarea
            v-else-if="field.type === 'textarea'"
            v-model="form[field.key]"
            rows="3"
            required
          ></textarea>

          <input
            v-else
            v-model="form[field.key]"
            :type="field.type"
            :min="field.type === 'number' ? 0 : undefined"
            :step="field.type === 'number' ? 'any' : undefined"
            required
          >
        </label>

        <p v-if="error" class="error wide">{{ error }}</p>

        <div class="wide buttons">
          <button class="primary">
            {{ editingId !== null ? 'Update Record' : 'Save Record' }}
          </button>

          <button
            type="button"
            class="secondary"
            @click="resetForm"
          >
            Clear
          </button>
        </div>
      </form>

      <p v-if="message" class="success">{{ message }}</p>
    </div>

    <div class="panel">
      <div class="table-heading">
        <div>
          <h3>{{ module }} Records</h3>
          <small>{{ records.length }} total records</small>
        </div>

        <div class="excel-buttons">
          <button
            class="secondary"
            @click="exportModuleExcel(module, records)"
          >
            Export Excel
          </button>

          <label
            v-if="['Plantings', 'Harvests', 'Rejected / Damaged Crops', 'Inventory'].includes(module)"
            class="secondary import-button"
          >
            Import Excel
            <input type="file" accept=".xlsx,.xls" @change="handleImport">
          </label>
        </div>
      </div>

      <input
        v-model="search"
        class="search"
        placeholder="Search records..."
      >

      <DataTable
        :columns="displayColumns"
        :records="filteredRecords"
        @edit="edit"
        @delete="remove"
      />
    </div>
  </section>
</template>