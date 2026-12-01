import { ref, computed, watch } from 'vue'

const initialData = {
  farms: [
    {
      id: 1,
      name: 'Green Valley Farm',
      location: 'Butuan City',
      area: 12,
      unit: 'hectares'
    }
  ],

  crops: [
    {
      id: 1,
      name: 'Rice',
      variety: 'NSIC Rc 160',
      description: 'A cereal crop mainly used as a staple food.'
    },
    {
      id: 2,
      name: 'Corn',
      variety: 'Yellow Corn',
      description: 'A grain crop used for food and animal feed.'
    }
  ],

  plantings: [],
  harvests: [],
  losses: [],
  inventory: [],
  inventoryTransactions: [],
  activityLogs: [],
  farmMembers: []
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem('agri_data'))

    return {
      ...structuredClone(initialData),
      ...(saved || {})
    }
  } catch {
    return structuredClone(initialData)
  }
}

const data = ref(loadData())

watch(
  data,
  value => {
    localStorage.setItem('agri_data', JSON.stringify(value))
  },
  { deep: true }
)

const totalHarvest = computed(() =>
  data.value.harvests.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  )
)

const lowStock = computed(() =>
  data.value.inventory.filter(
    item => Number(item.quantity) <= Number(item.reorderLevel)
  )
)

function nextId(list) {
  return Math.max(0, ...list.map(item => Number(item.id) || 0)) + 1
}

function dateTime() {
  return new Date().toLocaleString()
}

function farmName(id) {
  return data.value.farms.find(
    farm => Number(farm.id) === Number(id)
  )?.name || 'Unknown farm'
}

function cropName(id) {
  return data.value.crops.find(
    crop => Number(crop.id) === Number(id)
  )?.name || 'Unknown crop'
}

function addActivity(action, module, details = '') {
  data.value.activityLogs.unshift({
    id: nextId(data.value.activityLogs),
    user: 'AgriTrack Admin',
    action,
    module,
    details,
    dateTime: dateTime()
  })
}

function addInventoryTransaction(item, type, direction, quantity, balance) {
  data.value.inventoryTransactions.unshift({
    id: nextId(data.value.inventoryTransactions),
    item: item.name,
    transactionType: type,
    direction,
    quantity: Math.abs(Number(quantity)),
    balance: Number(balance),
    unit: item.unit || '',
    user: 'AgriTrack Admin',
    dateTime: dateTime()
  })
}

function saveRecord(module, item, editingId = null) {
  const keys = {
    'Rejected / Damaged Crops': 'losses'
  }

  const key = keys[module] || module.toLowerCase()
  const list = data.value[key]

  if (!list) throw new Error('Invalid module.')

  const numericFields = [
    'farmId', 'cropId', 'area', 'quantity', 'reorderLevel'
  ]

  const record = { ...item }

  numericFields.forEach(field => {
    if (record[field] !== undefined && record[field] !== '') {
      record[field] = Number(record[field])
    }
  })

  if (['Plantings', 'Harvests', 'Rejected / Damaged Crops'].includes(module)) {
    if (!data.value.farms.some(f => f.id === record.farmId)) {
      throw new Error('Please select an existing farm.')
    }

    if (!data.value.crops.some(c => c.id === record.cropId)) {
      throw new Error('Please select an existing crop.')
    }
  }

  if (editingId !== null) {
    const index = list.findIndex(item => item.id === editingId)

    if (index === -1) throw new Error('Record not found.')

    const old = { ...list[index] }
    list[index] = { ...old, ...record }

    if (module === 'Inventory') {
      const difference = record.quantity - Number(old.quantity)

      if (difference !== 0) {
        addInventoryTransaction(
          record,
          'Stock Adjustment',
          difference > 0 ? 'IN' : 'OUT',
          difference,
          record.quantity
        )
      }
    }

    addActivity('Updated record', module, `Record ID: ${editingId}`)
  } else {
    const id = nextId(list)
    list.push({ id, ...record })

    if (module === 'Inventory' && record.quantity > 0) {
      addInventoryTransaction(
        record,
        'Initial Stock Added',
        'IN',
        record.quantity,
        record.quantity
      )
    }

    addActivity('Added record', module, `Record ID: ${id}`)
  }
}

function deleteRecord(module, id) {
  const keys = {
    'Rejected / Damaged Crops': 'losses'
  }

  const key = keys[module] || module.toLowerCase()
  const list = data.value[key]

  if (!list) return

  const record = list.find(item => item.id === id)

  if (!record) return

  if (module === 'Inventory' && record.quantity > 0) {
    addInventoryTransaction(
      record,
      'Inventory Record Deleted',
      'OUT',
      record.quantity,
      0
    )
  }

  data.value[key] = list.filter(item => item.id !== id)

  addActivity('Deleted record', module, `Record ID: ${id}`)
}

function monthlyAnalytics() {
  const year = new Date().getFullYear()

  return Array.from({ length: 12 }, (_, index) => ({
    month: new Date(year, index, 1).toLocaleString('en', {
      month: 'short'
    }),

    harvest: data.value.harvests
      .filter(item => {
        const date = new Date(item.date)
        return date.getFullYear() === year &&
          date.getMonth() === index
      })
      .reduce((sum, item) => sum + Number(item.quantity || 0), 0),

    planting: data.value.plantings.filter(item => {
      const date = new Date(item.plantedDate)
      return date.getFullYear() === year &&
        date.getMonth() === index
    }).length
  }))
}

function weeklyAnalytics() {
  const today = new Date()

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(today)
    day.setDate(today.getDate() - (6 - index))

    const key = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, '0'),
      String(day.getDate()).padStart(2, '0')
    ].join('-')

    return {
      label: day.toLocaleDateString('en', { weekday: 'short' }),
      quantity: data.value.harvests
        .filter(item => item.date === key)
        .reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    }
  })
}

export function useAgriData() {
  return {
    data,
    totalHarvest,
    lowStock,
    nextId,
    farmName,
    cropName,
    addActivity,
    addInventoryTransaction,
    saveRecord,
    deleteRecord,
    monthlyAnalytics,
    weeklyAnalytics
  }
}