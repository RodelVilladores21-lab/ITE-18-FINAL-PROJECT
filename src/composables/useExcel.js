import * as XLSX from 'xlsx'
import { useAgriData } from './useAgriData'

export function useExcel() {
  const { data, farmName, cropName, addActivity } = useAgriData()

  function exportAllExcel() {
    const workbook = XLSX.utils.book_new()

    const sheets = {
      'Dashboard Summary': [
        { Information: 'Total Farms', Value: data.value.farms.length },
        { Information: 'Total Crops', Value: data.value.crops.length },
        { Information: 'Total Plantings', Value: data.value.plantings.length },
        { Information: 'Total Harvests', Value: data.value.harvests.length }
      ],

      Farms: data.value.farms,
      Crops: data.value.crops,
      'Farm Members': data.value.farmMembers,

      Plantings: data.value.plantings.map(item => ({
        ...item,
        farmName: farmName(item.farmId),
        cropName: cropName(item.cropId)
      })),

      Harvests: data.value.harvests.map(item => ({
        ...item,
        farmName: farmName(item.farmId),
        cropName: cropName(item.cropId)
      })),

      'Rejected Damaged': data.value.losses,
      Inventory: data.value.inventory,
      'Inventory Transactions': data.value.inventoryTransactions,
      'Activity Logs': data.value.activityLogs
    }

    Object.entries(sheets).forEach(([name, rows]) => {
      const worksheet = XLSX.utils.json_to_sheet(
        rows.length ? rows : [{ Information: 'No records available' }]
      )

      XLSX.utils.book_append_sheet(workbook, worksheet, name)
    })

    XLSX.writeFile(workbook, 'AgriTrack_Report.xlsx')

    addActivity('Exported report', 'Dashboard', 'Complete Excel report exported.')
  }

  function exportModuleExcel(module, rows) {
    if (!rows.length) {
      alert('No records available.')
      return
    }

    const worksheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Records')

    XLSX.writeFile(workbook, `AgriTrack_${module.replaceAll(' ', '_')}.xlsx`)
  }

  function importModuleExcel(event, module, onImport) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = async e => {
      try {
        const workbook = XLSX.read(e.target.result, { type: 'array' })
        const worksheet = workbook.Sheets[workbook.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(worksheet)

        if (!rows.length) throw new Error('No data found in Excel file.')

        await onImport(rows)
        await addActivity('Imported Excel', module, `${rows.length} rows processed.`)
      } catch (error) {
        alert(error.message)
      }

      event.target.value = ''
    }

    reader.readAsArrayBuffer(file)
  }

  return {
    exportAllExcel,
    exportModuleExcel,
    importModuleExcel
  }
}