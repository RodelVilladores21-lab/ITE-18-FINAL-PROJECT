import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../services_api'

const empty = () => ({
  farms: [], crops: [], plantings: [], harvests: [], losses: [],
  inventory: [], inventoryTransactions: [], activityLogs: [], farmMembers: []
})

const pad = n => String(n).padStart(2, '0')
// "YYYY-MM-DD" from the local calendar date. toISOString() gives the UTC date,
// which is the previous day in the Philippines before 8:00 AM.
const localDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const statusToApi = s => ({ Planted: 'planned', Growing: 'growing', 'Ready for Harvest': 'growing', Harvested: 'harvested' }[s] || String(s || 'planned').toLowerCase())
const statusFromApi = s => ({ planned: 'Planted', growing: 'Growing', harvested: 'Harvested', cancelled: 'Cancelled' }[s] || s)

const endpoints = {
  Farms: 'farms',
  Crops: 'crops',
  Plantings: 'plantings',
  Harvests: 'harvests',
  Inventory: 'inventory',
  'Rejected / Damaged Crops': 'activities'
}

export const useAgriStore = defineStore('agri', () => {
  /* ---------- state ---------- */
  const data = ref(empty())
  const loaded = ref(false)
  const loading = ref(false)

  /* ---------- getters ---------- */
  const totalHarvest = computed(() =>
    data.value.harvests.reduce((n, x) => n + Number(x.quantity || 0), 0)
  )
  const lowStock = computed(() =>
    data.value.inventory.filter(x => Number(x.quantity) <= Number(x.reorderLevel))
  )

  /* ---------- helpers ---------- */
  const nextId = list => Math.max(0, ...list.map(x => Number(x.id) || 0)) + 1
  const farmName = id => data.value.farms.find(x => Number(x.id) === Number(id))?.name || 'Unknown farm'
  const cropName = id => data.value.crops.find(x => Number(x.id) === Number(id))?.name || 'Unknown crop'

  /* ---------- actions ---------- */
  async function loadData() {
    loading.value = true
    try {
      const [farms, crops, plantings, harvests, inventory, activities, members] = await Promise.all([
        api('/farms'), api('/crops'), api('/plantings'), api('/harvests'),
        api('/inventory'), api('/activities'), api('/farm-members')
      ])
      data.value = {
        ...empty(),
        farms: farms.map(x => ({ ...x, area: Number(x.area_hectares), unit: 'hectares' })),
        crops,
        plantings: plantings.map(x => ({
          ...x, farmId: x.farm_id, cropId: x.crop_id, area: Number(x.planted_area_hectares),
          plantedDate: x.planting_date, expectedHarvest: x.expected_harvest_date, status: statusFromApi(x.status)
        })),
        harvests: harvests.map(x => {
          const p = plantings.find(y => y.id === x.planting_id)
          return { ...x, farmId: p?.farm_id, cropId: p?.crop_id, date: x.harvest_date }
        }),
        inventory: inventory.map(x => ({
          ...x, farmId: x.farm_id, name: x.item_name,
          reorderLevel: Number(x.low_stock_threshold), quantity: Number(x.quantity)
        })),
        activityLogs: activities.map(x => ({
          ...x, dateTime: x.activity_date, action: x.activity_type, module: 'Farm Activity',
          details: x.description, user: `User #${x.recorded_by || ''}`
        })),
        farmMembers: members.map(x => ({
          ...x, id: `${x.farm_id}-${x.user_id}`, farmId: x.farm_id, name: `User #${x.user_id}`,
          email: '', role: x.can_record_harvest ? 'Farm Worker' : 'Member', status: 'Active'
        }))
      }
      // The API stores operational activities; classify loss records separately.
      data.value.losses = activities
        .filter(x => String(x.activity_type).toLowerCase().includes('loss'))
        .map(x => ({
          ...x, farmId: x.farm_id, cropId: null, date: x.activity_date, lossType: x.activity_type,
          quantity: 0, unit: '', reason: x.description || '', notes: ''
        }))
      loaded.value = true
      return data.value
    } finally {
      loading.value = false
    }
  }

  function reset() {
    data.value = empty()
    loaded.value = false
  }

  function addActivity(action, module, details = '') {
    const farm = data.value.farms[0]
    if (!farm) return Promise.resolve()
    return api('/activities', {
      method: 'POST',
      body: JSON.stringify({
        farm_id: farm.id,
        activity_type: `${action} - ${module}`.slice(0, 100),
        activity_date: localDate(),
        description: details
      })
    })
  }

  function addInventoryTransaction() { /* Transaction history is not represented in the backend schema. */ }

  function toApi(module, item) {
    if (module === 'Farms') return { name: item.name, location: item.location, area_hectares: Number(item.area || 0) }
    if (module === 'Crops') return { name: item.name, variety: item.variety || null, description: item.description || null }
    if (module === 'Plantings') {
      return {
        farm_id: Number(item.farmId), crop_id: Number(item.cropId), planted_area_hectares: Number(item.area),
        planting_date: item.plantedDate, expected_harvest_date: item.expectedHarvest || undefined,
        status: statusToApi(item.status), notes: item.notes || undefined
      }
    }
    if (module === 'Harvests') {
      const planting = data.value.plantings.find(p => Number(p.farmId) === Number(item.farmId) && Number(p.cropId) === Number(item.cropId))
      if (!planting) throw new Error('Create a planting for this farm and crop before recording a harvest.')
      return { planting_id: planting.id, harvest_date: item.date, quantity: Number(item.quantity), unit: item.unit, notes: item.notes || undefined }
    }
    if (module === 'Inventory') {
      if (!item.farmId && data.value.farms.length) item.farmId = data.value.farms[0].id
      if (!item.farmId) throw new Error('Create a farm before adding inventory.')
      return {
        farm_id: Number(item.farmId), item_name: item.name, quantity: Number(item.quantity),
        unit: item.unit, low_stock_threshold: Number(item.reorderLevel || 0)
      }
    }
    if (module === 'Rejected / Damaged Crops') {
      return {
        farm_id: Number(item.farmId), activity_type: `${item.lossType || 'Crop'} loss record`, activity_date: item.date,
        description: `${item.reason || ''} ${item.notes || ''} Quantity: ${item.quantity} ${item.unit || ''}`.trim()
      }
    }
    throw new Error(`The ${module} module is not supported by the backend yet.`)
  }

  function fromApi(module, x) {
    if (module === 'Farms') return { ...x, area: Number(x.area_hectares), unit: 'hectares' }
    if (module === 'Plantings') {
      return {
        ...x, farmId: x.farm_id, cropId: x.crop_id, area: Number(x.planted_area_hectares),
        plantedDate: x.planting_date, expectedHarvest: x.expected_harvest_date, status: statusFromApi(x.status)
      }
    }
    if (module === 'Inventory') {
      return { ...x, farmId: x.farm_id, name: x.item_name, reorderLevel: Number(x.low_stock_threshold), quantity: Number(x.quantity) }
    }
    if (module === 'Harvests') {
      const p = data.value.plantings.find(y => y.id === x.planting_id)
      return { ...x, farmId: p?.farmId, cropId: p?.cropId, date: x.harvest_date }
    }
    if (module === 'Rejected / Damaged Crops') {
      return { ...x, farmId: x.farm_id, date: x.activity_date, lossType: x.activity_type, reason: x.description || '', quantity: 0, unit: '' }
    }
    return x
  }

  async function saveRecord(module, item, editingId = null) {
    const endpoint = endpoints[module]
    if (!endpoint) throw new Error('Unsupported module.')
    const payload = toApi(module, item)
    const result = await api(`/${endpoint}${editingId !== null ? `/${editingId}` : ''}`, {
      method: editingId !== null ? 'PATCH' : 'POST',
      body: JSON.stringify(payload)
    })
    const key = module === 'Rejected / Damaged Crops' ? 'losses' : module.toLowerCase()
    const normalized = fromApi(module, result)
    if (module === 'Rejected / Damaged Crops') {
      data.value.activityLogs.unshift({
        ...result, dateTime: result.activity_date, action: result.activity_type,
        module: 'Farm Activity', details: result.description
      })
    }
    if (editingId !== null) {
      const idx = data.value[key].findIndex(x => x.id === editingId)
      if (idx >= 0) data.value[key].splice(idx, 1, normalized)
    } else {
      data.value[key].unshift(normalized)
    }
    return normalized
  }

  async function deleteRecord(module, id) {
    const endpoint = endpoints[module]
    if (!endpoint) throw new Error('Unsupported module.')
    await api(`/${endpoint}/${id}`, { method: 'DELETE' })
    const key = module === 'Rejected / Damaged Crops' ? 'losses' : module.toLowerCase()
    data.value[key] = data.value[key].filter(x => x.id !== id)
  }

  function monthlyAnalytics() {
    const year = new Date().getFullYear()
    return Array.from({ length: 12 }, (_, i) => ({
      month: new Date(year, i, 1).toLocaleString('en', { month: 'short' }),
      harvest: data.value.harvests
        .filter(x => new Date(x.date).getFullYear() === year && new Date(x.date).getMonth() === i)
        .reduce((n, x) => n + Number(x.quantity || 0), 0),
      planting: data.value.plantings
        .filter(x => new Date(x.plantedDate).getFullYear() === year && new Date(x.plantedDate).getMonth() === i).length
    }))
  }

  function weeklyAnalytics() {
    const now = new Date()
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now)
      d.setDate(now.getDate() - 6 + i)
      const key = localDate(d)
      return {
        label: d.toLocaleDateString('en', { weekday: 'short' }),
        quantity: data.value.harvests.filter(x => x.date === key).reduce((n, x) => n + Number(x.quantity || 0), 0)
      }
    })
  }

  return {
    data, loaded, loading, totalHarvest, lowStock,
    nextId, farmName, cropName,
    loadData, reset, addActivity, addInventoryTransaction,
    saveRecord, deleteRecord, monthlyAnalytics, weeklyAnalytics
  }
})