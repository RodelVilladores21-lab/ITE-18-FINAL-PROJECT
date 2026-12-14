<script setup>
import { ref, computed, onMounted } from 'vue'
import * as XLSX from 'xlsx'
import {
  useEmployees,
  dateKey,
  monthKey,
  fmtTime,
  hoursBetween,
  money
} from '../composables/useEmployees'

const {
  hr,
  loadHr,
  saveEmployee,
  deleteEmployee,
  timeIn,
  timeOut,
  openRecord,
  todayRecords,
  deleteAttendance,
  computePayslip
} = useEmployees()

const tab = ref('employees')
const pageError = ref('')

async function run(fn) {
  pageError.value = ''
  try {
    await fn()
  } catch (e) {
    pageError.value = e.message
  }
}

onMounted(() => run(loadHr))

/* ---------- EMPLOYEES ---------- */
const blankForm = () => ({ name: '', email: '', contact: '', salary: '' })
const form = ref(blankForm())
const editingId = ref(null)
const error = ref('')

async function submitEmployee() {
  if (!form.value.name.trim() || !form.value.email.trim() || !form.value.contact.trim()) {
    error.value = 'Name, email and contact number are required.'
    return
  }
  if (form.value.salary === '' || !(Number(form.value.salary) >= 0)) {
    error.value = 'Enter a valid salary.'
    return
  }
  try {
    await saveEmployee(form.value, editingId.value)
    cancelEdit()
  } catch (e) {
    error.value = e.message
  }
}

function editEmployee(emp) {
  editingId.value = emp.id
  form.value = { ...emp }
  error.value = ''
}

function cancelEdit() {
  form.value = blankForm()
  editingId.value = null
  error.value = ''
}

function removeEmployee(emp) {
  if (!confirm(`Remove ${emp.name} and all of their attendance records?`)) return
  run(async () => {
    await deleteEmployee(emp.id)
    if (editingId.value === emp.id) cancelEdit()
  })
}

/* ---------- ATTENDANCE ---------- */
const attendanceMonth = ref(monthKey())
const today = dateKey()

const employeeName = id =>
  hr.value.employees.find(e => e.id === id)?.name ?? 'Deleted employee'

const monthAttendance = computed(() =>
  hr.value.attendance
    .filter(a => a.date.startsWith(attendanceMonth.value))
    .sort((a, b) => b.timeIn.localeCompare(a.timeIn))
)

function exportAttendance() {
  const rows = monthAttendance.value.map(a => ({
    Employee: employeeName(a.employeeId),
    Date: a.date,
    'Time In': fmtTime(a.timeIn),
    'Time Out': fmtTime(a.timeOut),
    'Hours Worked': Number(hoursBetween(a.timeIn, a.timeOut).toFixed(2))
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance')
  XLSX.writeFile(wb, `attendance-${attendanceMonth.value}.xlsx`)
}

/* ---------- PAYSLIP (export only) ---------- */
const payEmployeeId = ref('')
const payMonth = ref(monthKey())
const workingDays = ref(22)
const hoursPerDay = ref(8)
const bonus = ref(0)
const deductions = ref(0)

function exportPayslip() {
  const p = computePayslip(Number(payEmployeeId.value), payMonth.value, {
    workingDays: workingDays.value,
    hoursPerDay: hoursPerDay.value,
    bonus: bonus.value,
    deductions: deductions.value
  })
  if (!p) return

  const aoa = [
    ['PAYSLIP'],
    [],
    ['Employee', p.employee.name],
    ['Email', p.employee.email],
    ['Contact No.', p.employee.contact],
    ['Pay Period', p.month],
    [],
    ['Monthly Salary', p.employee.salary],
    ['Days Present', p.daysPresent],
    ['Total Hours Worked', Number(p.totalHours.toFixed(2))],
    ['Basic Pay', Number(p.basicPay.toFixed(2))],
    ['Bonus / Allowance', p.bonus],
    ['Deductions', p.deductions],
    ['NET PAY', Number(p.netPay.toFixed(2))]
  ]
  const ws = XLSX.utils.aoa_to_sheet(aoa)
  ws['!cols'] = [{ wch: 24 }, { wch: 28 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Payslip')
  const safeName = p.employee.name.replace(/[^a-z0-9]+/gi, '_')
  XLSX.writeFile(wb, `payslip-${safeName}-${p.month}.xlsx`)
}
</script>

<template>
  <section>
    <div class="hero">
      <p>HUMAN RESOURCES</p>
      <h2>Employees, attendance and payroll.</h2>
    </div>

    <div class="hr-tabs">
      <button :class="tab === 'employees' ? 'primary' : 'secondary'" @click="tab = 'employees'">Employees</button>
      <button :class="tab === 'attendance' ? 'primary' : 'secondary'" @click="tab = 'attendance'">Attendance</button>
      <button :class="tab === 'payslip' ? 'primary' : 'secondary'" @click="tab = 'payslip'">Payslip</button>
    </div>

    <p v-if="pageError" class="error">{{ pageError }}</p>

    <!-- ===== EMPLOYEES ===== -->
    <section v-if="tab === 'employees'" class="panel">
      <div class="panel-title-row">
        <div>
          <h3>Employees</h3>
          <p class="muted">Add and manage employee records.</p>
        </div>
        <span>{{ hr.employees.length }} employees</span>
      </div>

      <form class="member-form" @submit.prevent="submitEmployee">
        <label>
          Full Name
          <input v-model="form.name" required>
        </label>
        <label>
          Email
          <input v-model="form.email" type="email" required>
        </label>
        <label>
          Contact No.
          <input v-model="form.contact" type="tel" required>
        </label>
        <label>
          Monthly Salary (₱)
          <input v-model="form.salary" type="number" min="0" step="0.01" required>
        </label>

        <div class="member-form-actions">
          <button class="primary">{{ editingId !== null ? 'Update Employee' : 'Add Employee' }}</button>
          <button v-if="editingId !== null" type="button" class="secondary" @click="cancelEdit">Cancel</button>
        </div>

        <p v-if="error" class="error">{{ error }}</p>
      </form>

      <div class="hr-table-wrap">
        <table class="hr-table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Contact No.</th><th>Salary</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in hr.employees" :key="emp.id">
              <td>{{ emp.name }}</td>
              <td>{{ emp.email }}</td>
              <td>{{ emp.contact }}</td>
              <td>{{ money(emp.salary) }}</td>
              <td>
                <button class="secondary" @click="editEmployee(emp)">Edit</button>
                <button class="secondary" @click="removeEmployee(emp)">Delete</button>
              </td>
            </tr>
            <tr v-if="!hr.employees.length">
              <td colspan="5" class="muted">No employees yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- ===== ATTENDANCE ===== -->
    <template v-if="tab === 'attendance'">
      <section class="panel">
        <h3>Today's Attendance Sheet</h3>
        <p class="muted">{{ today }}</p>

        <div class="hr-table-wrap">
          <table class="hr-table">
            <thead>
              <tr>
                <th>Employee</th><th>Time In</th><th>Time Out</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="emp in hr.employees" :key="emp.id">
                <td>{{ emp.name }}</td>
                <td>
                  <div v-for="r in todayRecords(emp.id)" :key="r.id">{{ fmtTime(r.timeIn) }}</div>
                  <span v-if="!todayRecords(emp.id).length">—</span>
                </td>
                <td>
                  <div v-for="r in todayRecords(emp.id)" :key="r.id">{{ fmtTime(r.timeOut) }}</div>
                  <span v-if="!todayRecords(emp.id).length">—</span>
                </td>
                <td>
                  <template v-if="openRecord(emp.id)">🟢 Working</template>
                  <template v-else-if="todayRecords(emp.id).length">✔ Done</template>
                  <template v-else>Absent</template>
                </td>
                <td>
                  <button v-if="!openRecord(emp.id)" class="primary" @click="run(() => timeIn(emp.id))">Time In</button>
                  <button v-else class="secondary" @click="run(() => timeOut(emp.id))">Time Out</button>
                </td>
              </tr>
              <tr v-if="!hr.employees.length">
                <td colspan="5" class="muted">Add employees first.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <div class="panel-title-row">
          <div>
            <h3>Attendance History</h3>
            <p class="muted">Filter by month and export.</p>
          </div>
          <div>
            <input v-model="attendanceMonth" type="month">
            <button class="secondary" @click="exportAttendance" :disabled="!monthAttendance.length">
              ↓ Export (.xlsx)
            </button>
          </div>
        </div>

        <div class="hr-table-wrap">
          <table class="hr-table">
            <thead>
              <tr>
                <th>Employee</th><th>Date</th><th>Time In</th><th>Time Out</th><th>Hours</th><th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in monthAttendance" :key="a.id">
                <td>{{ employeeName(a.employeeId) }}</td>
                <td>{{ a.date }}</td>
                <td>{{ fmtTime(a.timeIn) }}</td>
                <td>{{ fmtTime(a.timeOut) }}</td>
                <td>{{ a.timeOut ? hoursBetween(a.timeIn, a.timeOut).toFixed(2) : '—' }}</td>
                <td><button class="secondary" @click="run(() => deleteAttendance(a.id))">Delete</button></td>
              </tr>
              <tr v-if="!monthAttendance.length">
                <td colspan="6" class="muted">No records for this month.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- ===== PAYSLIP (export only) ===== -->
    <section v-if="tab === 'payslip'" class="panel">
      <h3>Export Payslip</h3>
      <p class="muted">Pay = hourly rate × hours worked + bonus − deductions.</p>

      <form class="member-form" @submit.prevent="exportPayslip">
        <label>
          Employee
          <select v-model="payEmployeeId" required>
            <option value="">Select Employee</option>
            <option v-for="emp in hr.employees" :key="emp.id" :value="emp.id">{{ emp.name }}</option>
          </select>
        </label>
        <label>
          Pay Period
          <input v-model="payMonth" type="month" required>
        </label>
        <label>
          Working Days / Month
          <input v-model.number="workingDays" type="number" min="1">
        </label>
        <label>
          Hours / Day
          <input v-model.number="hoursPerDay" type="number" min="1">
        </label>
        <label>
          Bonus / Allowance (₱)
          <input v-model.number="bonus" type="number" min="0">
        </label>
        <label>
          Deductions (₱)
          <input v-model.number="deductions" type="number" min="0">
        </label>

        <div class="member-form-actions">
          <button class="primary">↓ Export Payslip (.xlsx)</button>
        </div>
      </form>
    </section>
  </section>
</template>

<style scoped>
.hr-tabs { display: flex; gap: 8px; margin: 16px 0; }
.hr-table-wrap { overflow-x: auto; }
.hr-table { width: 100%; border-collapse: collapse; }
.hr-table th, .hr-table td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e3e8e3; }
.hr-table td button { margin-right: 6px; }
</style>