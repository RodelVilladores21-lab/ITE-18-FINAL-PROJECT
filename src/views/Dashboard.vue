<script setup>
import { computed } from 'vue'
import { useAgriData } from '../composables/useAgriData'
import { useExcel } from '../composables/useExcel'

const {
  data,
  totalHarvest,
  lowStock,
  monthlyAnalytics,
  weeklyAnalytics
} = useAgriData()

const { exportAllExcel } = useExcel()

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
    </div>

    <!-- ANALYTICS -->
    <div class="analytics-grid">
      <article class="panel">
        <h3>Monthly Farm Analytics</h3>
        <p class="muted">Harvest quantity and planting activity</p>

        <div class="chart-legend">
          <span>🔵 Harvest Quantity</span>
          <span>🟢 Planting Records</span>
        </div>

        <div class="monthly-chart">
          <div v-for="item in monthly" :key="item.month" class="month-column">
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

      <article class="panel">
        <h3>This Week Statistics</h3>
        <p class="muted">Harvest quantity for the last 7 days</p>

        <h2 class="weekly-total">{{ weeklyTotal.toLocaleString() }}</h2>

        <div class="bar-chart">
          <div v-for="day in weekly" :key="day.label" class="bar-column">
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
      <p v-for="activity in data.activityLogs.slice(0, 5)" :key="activity.id">
        {{ activity.dateTime }} — {{ activity.action }} ({{ activity.module }})
      </p>
      <p v-if="!data.activityLogs.length">No activities recorded.</p>
    </section>
  </section>
</template>