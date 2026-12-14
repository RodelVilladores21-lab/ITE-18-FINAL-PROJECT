import { storeToRefs } from 'pinia'
import { useAgriStore } from '../stores/agri'

// Kept so every existing view (Dashboard, Farms, Plantings, ...) works unchanged.
// The data now lives in the Pinia store; this just hands it out the way the views expect.
export function useAgriData() {
  const store = useAgriStore()
  const { data, loaded, loading, totalHarvest, lowStock } = storeToRefs(store)

  return {
    data, loaded, loading, totalHarvest, lowStock,
    loadData: store.loadData,
    nextId: store.nextId,
    farmName: store.farmName,
    cropName: store.cropName,
    addActivity: store.addActivity,
    addInventoryTransaction: store.addInventoryTransaction,
    saveRecord: store.saveRecord,
    deleteRecord: store.deleteRecord,
    monthlyAnalytics: store.monthlyAnalytics,
    weeklyAnalytics: store.weeklyAnalytics
  }
}