<script setup>
import { ref, computed } from 'vue'
import { useAgriData } from '../composables/useAgriData'
import { useExcel } from '../composables/useExcel'
import DataTable from '../components/DataTable.vue'

const {
  data,
  totalHarvest,
  lowStock,
  farmName,
  addActivity,
  nextId,
  monthlyAnalytics,
  weeklyAnalytics
} = useAgriData()

const { exportAllExcel } = useExcel()

const memberForm = ref({
  name: '',
  email: '',
  role: 'Farm Worker',
  farmId: '',
  status: 'Active'
})

const editingMemberId = ref(null)
const memberError = ref('')

const monthly = computed(() => monthlyAnalytics())
const weekly = computed(() => weeklyAnalytics())

const weeklyTotal = computed(() =>
  weekly.value.reduce((sum, day) => sum + day.quantity, 0)
)

const weeklyMax = computed(() =>
  Math.max(1, ...weekly.value.map(day => day.quantity))
)

const monthlyMax = computed(() =>
  Math.max(
    1,
    ...monthly.value.flatMap(item => [item.harvest, item.planting])
  )
)

function saveMember() {
  const item = {
    ...memberForm.value,
    farmId: Number(memberForm.value.farmId)
  }

  if (!item.name.trim() || !item.email.trim() || !item.farmId) {
    memberError.value = 'Complete all required fields.'
    return
  }

  if (!data.value.farms.some(farm => farm.id === item.farmId)) {
    memberError.value = 'Select a valid farm.'
    return
  }

  if (editingMemberId.value !== null) {
    const index = data.value.farmMembers.findIndex(
      member => member.id === editingMemberId.value
    )

    if (index !== -1) {
      data.value.farmMembers[index] = {
        ...data.value.farmMembers[index],
        ...item
      }
    }

    addActivity('Updated farm member', 'Farm Members', item.name)
  } else {
    data.value.farmMembers.push({
      id: nextId(data.value.farmMembers),
      ...item
    })

    addActivity('Added farm member', 'Farm Members', item.name)
  }

  resetForm()
}

function editMember(member) {
  editingMemberId.value = member.id
  memberForm.value = { ...member }
  memberError.value = ''
}

function deleteMember(member) {
  if (!confirm(`Remove ${member.name}?`)) return

  data.value.farmMembers = data.value.farmMembers.filter(
    item => item.id !== member.id
  )

  addActivity('Removed farm member', 'Farm Members', member.name)

  if (editingMemberId.value === member.id) {
    resetForm()
  }
}

function resetForm() {
  memberForm.value = {
    name: '',
    email: '',
    role: 'Farm Worker',
    farmId: '',
    status: 'Active'
  }

  editingMemberId.value = null
  memberError.value = ''
}
</script>

<template>
  <section>
    <div class="hero">
      <p>FARM OVERVIEW</p>
      <h2>Manage your farm operations in one place.</h2>
      <p>Monitor planting, harvest, crop losses, and inventory.</p>

      <button class="primary" @click="exportAllExcel">
        ↓ Export Complete System Report
      </button>
    </div>

    <!-- STATISTICS -->
    <div class="stats">
      <article>
        <small>Total Farms</small>
        <h2>{{ data.farms.length }}</h2>
      </article>

      <article>
        <small>Total Crops</small>
        <h2>{{ data.crops.length }}</h2>
      </article>

      <article>
        <small>Planting Records</small>
        <h2>{{ data.plantings.length }}</h2>
      </article>

      <article>
        <small>Harvest Quantity</small>
        <h2>{{ totalHarvest }}</h2>
      </article>

      <article>
        <small>Crop Loss Records</small>
        <h2>{{ data.losses.length }}</h2>
      </article>

      <article>
        <small>Inventory Items</small>
        <h2>{{ data.inventory.length }}</h2>
      </article>

      <article>
        <small>Farm Members</small>
        <h2>{{ data.farmMembers.length }}</h2>
      </article>
    </div>

    <!-- ANALYTICS -->
    <div class="analytics-grid">

      <!-- MONTHLY ANALYTICS -->
      <article class="panel">
        <h3>Monthly Farm Analytics</h3>
        <p class="muted">Harvest quantity and planting activity</p>

        <div class="chart-legend">
          <span>🔵 Harvest Quantity</span>
          <span>🟢 Planting Records</span>
        </div>

        <div class="monthly-chart">
          <div
            v-for="item in monthly"
            :key="item.month"
            class="month-column"
          >
            <div class="month-bars">
              <div
                class="month-bar harvest-bar"
                :style="{ height: `${item.harvest / monthlyMax * 100}%` }"
                :title="`Harvest: ${item.harvest}`"
              ></div>

              <div
                class="month-bar planting-bar"
                :style="{ height: `${item.planting / monthlyMax * 100}%` }"
                :title="`Plantings: ${item.planting}`"
              ></div>
            </div>

            <small>{{ item.month }}</small>
          </div>
        </div>

        <div class="analytics-foot">
          <span>Total Harvest Quantity</span>
          <strong>{{ totalHarvest.toLocaleString() }}</strong>
        </div>
      </article>

      <!-- WEEKLY ANALYTICS -->
      <article class="panel">
        <h3>This Week Statistics</h3>
        <p class="muted">Harvest quantity for the last 7 days</p>

        <h2 class="weekly-total">
          {{ weeklyTotal.toLocaleString() }}
        </h2>

        <div class="bar-chart">
          <div
            v-for="day in weekly"
            :key="day.label"
            class="bar-column"
          >
            <span class="bar-value">{{ day.quantity || '' }}</span>

            <div class="bar-track">
              <div
                class="bar-fill"
                :style="{ height: `${day.quantity / weeklyMax * 100}%` }"
              ></div>
            </div>

            <small>{{ day.label }}</small>
          </div>
        </div>
      </article>
    </div>

    <!-- FARM MEMBERS -->
    <section class="panel">
      <div class="panel-title-row">
        <div>
          <h3>Farm Members</h3>
          <p class="muted">Manage your assigned farm members.</p>
        </div>

        <span>{{ data.farmMembers.length }} members</span>
      </div>

      <form class="member-form" @submit.prevent="saveMember">
        <label>
          Full Name
          <input v-model="memberForm.name" required>
        </label>

        <label>
          Email
          <input v-model="memberForm.email" type="email" required>
        </label>

        <label>
          Role
          <select v-model="memberForm.role">
            <option>Farm Owner</option>
            <option>Farm Manager</option>
            <option>Farm Supervisor</option>
            <option>Farm Worker</option>
          </select>
        </label>

        <label>
          Assigned Farm
          <select v-model="memberForm.farmId" required>
            <option value="">Select Farm</option>
            <option
              v-for="farm in data.farms"
              :key="farm.id"
              :value="farm.id"
            >
              {{ farm.name }}
            </option>
          </select>
        </label>

        <label>
          Status
          <select v-model="memberForm.status">
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </label>

        <div class="member-form-actions">
          <button class="primary">
            {{ editingMemberId !== null ? 'Update Member' : 'Add Member' }}
          </button>

          <button
            v-if="editingMemberId !== null"
            type="button"
            class="secondary"
            @click="resetForm"
          >
            Cancel
          </button>
        </div>

        <p v-if="memberError" class="error">{{ memberError }}</p>
      </form>

      <DataTable
        :columns="[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'role', label: 'Role' },
          { key: 'farmId', label: 'Farm', format: (value) => farmName(value) },
          { key: 'status', label: 'Status' }
        ]"
        :records="data.farmMembers"
        @edit="editMember"
        @delete="deleteMember"
      />
    </section>

    <!-- LOW STOCK -->
    <section class="panel">
      <h3>Low Stock Alerts</h3>

      <p v-for="item in lowStock" :key="item.id">
        ⚠ {{ item.name }} — {{ item.quantity }} {{ item.unit }}
      </p>

      <p v-if="!lowStock.length">No low-stock items.</p>
    </section>

    <!-- RECENT ACTIVITIES -->
    <section class="panel">
      <h3>Recent Activities</h3>

      <p
        v-for="activity in data.activityLogs.slice(0, 5)"
        :key="activity.id"
      >
        {{ activity.dateTime }} — {{ activity.action }}
        ({{ activity.module }})
      </p>

      <p v-if="!data.activityLogs.length">No activities recorded.</p>
    </section>
  </section>
</template>