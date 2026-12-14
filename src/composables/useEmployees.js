import { ref } from 'vue'
import { api } from '../services_api'

const hr = ref({ employees: [], attendance: [] })
const loading = ref(false)

const fromEmployee = x => ({
  id: x.id,
  name: x.name,
  email: x.email,
  contact: x.contact_no,
  salary: Number(x.monthly_salary)
})

const fromAttendance = x => ({
  id: x.id,
  employeeId: x.employee_id,
  date: x.work_date,
  timeIn: x.time_in,
  timeOut: x.time_out
})

const pad = n => String(n).padStart(2, '0')

export function dateKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function monthKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export function fmtTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function hoursBetween(inIso, outIso) {
  if (!inIso || !outIso) return 0
  return Math.max(0, (new Date(outIso) - new Date(inIso)) / 36e5)
}

export function money(value) {
  return Number(value || 0).toLocaleString('en-PH', { style: 'currency', currency: 'PHP' })
}

export function resetHr() {
  hr.value = { employees: [], attendance: [] }
}

export function useEmployees() {
  async function loadHr() {
    loading.value = true
    try {
      const [employees, attendance] = await Promise.all([
        api('/employees'),
        api('/employees/attendance')
      ])
      hr.value = {
        employees: employees.map(fromEmployee),
        attendance: attendance.map(fromAttendance)
      }
    } finally {
      loading.value = false
    }
  }

  async function saveEmployee(emp, editingId = null) {
    const payload = {
      name: emp.name.trim(),
      email: emp.email.trim(),
      contact_no: emp.contact.trim(),
      monthly_salary: Number(emp.salary) || 0
    }
    const result = await api(
      `/employees${editingId !== null ? `/${editingId}` : ''}`,
      { method: editingId !== null ? 'PATCH' : 'POST', body: JSON.stringify(payload) }
    )
    const saved = fromEmployee(result)
    if (editingId !== null) {
      const i = hr.value.employees.findIndex(e => e.id === editingId)
      if (i !== -1) hr.value.employees.splice(i, 1, saved)
    } else {
      hr.value.employees.push(saved)
      hr.value.employees.sort((a, b) => a.name.localeCompare(b.name))
    }
  }

  async function deleteEmployee(id) {
    await api(`/employees/${id}`, { method: 'DELETE' })
    hr.value.employees = hr.value.employees.filter(e => e.id !== id)
    hr.value.attendance = hr.value.attendance.filter(a => a.employeeId !== id)
  }

  const openRecord = employeeId =>
    hr.value.attendance.find(a => a.employeeId === employeeId && !a.timeOut)

  const todayRecords = employeeId =>
    hr.value.attendance.filter(a => a.employeeId === employeeId && a.date === dateKey())

  async function timeIn(employeeId) {
    const rec = await api(`/employees/${employeeId}/time-in`, { method: 'POST' })
    hr.value.attendance.unshift(fromAttendance(rec))
  }

  async function timeOut(employeeId) {
    const rec = await api(`/employees/${employeeId}/time-out`, { method: 'POST' })
    const i = hr.value.attendance.findIndex(a => a.id === rec.id)
    if (i !== -1) hr.value.attendance.splice(i, 1, fromAttendance(rec))
  }

  async function deleteAttendance(id) {
    await api(`/employees/attendance/${id}`, { method: 'DELETE' })
    hr.value.attendance = hr.value.attendance.filter(a => a.id !== id)
  }

  /**
   * hourly rate = monthly salary / working days / hours per day
   * basic pay   = hourly rate x hours actually worked in the month
   * net pay     = basic pay + bonus - deductions
   */
  function computePayslip(employeeId, month, opts = {}) {
    const emp = hr.value.employees.find(e => e.id === employeeId)
    if (!emp) return null

    const workingDays = Number(opts.workingDays) || 22
    const hoursPerDay = Number(opts.hoursPerDay) || 8
    const bonus = Number(opts.bonus) || 0
    const deductions = Number(opts.deductions) || 0

    const records = hr.value.attendance.filter(
      a => a.employeeId === employeeId && a.date.startsWith(month) && a.timeOut
    )
    const totalHours = records.reduce((sum, a) => sum + hoursBetween(a.timeIn, a.timeOut), 0)
    const daysPresent = new Set(records.map(a => a.date)).size
    const hourlyRate = emp.salary / workingDays / hoursPerDay
    const basicPay = hourlyRate * totalHours

    return {
      employee: emp, month, workingDays, hoursPerDay, daysPresent,
      totalHours, hourlyRate, basicPay, bonus, deductions,
      netPay: basicPay + bonus - deductions
    }
  }

  return {
    hr, loading, loadHr, saveEmployee, deleteEmployee,
    timeIn, timeOut, openRecord, todayRecords, deleteAttendance, computePayslip
  }
}