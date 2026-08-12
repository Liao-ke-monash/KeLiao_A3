<template>
  <div>
    <h1 class="text-center">Administrator Area</h1>
    <p class="text-center text-muted mb-4">Review charity activity and support requests.</p>

    <div class="row g-3 mb-4">
      <div class="col-12 col-md-4">
        <div class="border p-3 h-100">
          <h2 class="h5">Registered users</h2>
          <p class="display-6 mb-0">{{ users.length }}</p>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="border p-3 h-100">
          <h2 class="h5">Support requests</h2>
          <p class="display-6 mb-0">{{ requests.length }}</p>
        </div>
      </div>
      <div class="col-12 col-md-4">
        <div class="border p-3 h-100">
          <h2 class="h5">Community ratings</h2>
          <p class="display-6 mb-0">{{ ratings.length }}</p>
        </div>
      </div>
    </div>

    <section class="border p-3 mb-5">
      <h2 class="h4">Support Request Chart</h2>

      <div class="row g-3 mb-3">
        <div class="col-12 col-md-6">
          <label for="chart-period" class="form-label">Show requests from</label>
          <select id="chart-period" v-model="selectedPeriod" class="form-select">
            <option value="all">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>
        <div class="col-12 col-md-6 d-flex align-items-end">
          <button type="button" class="btn btn-outline-secondary" @click="selectedType = 'All'">
            Show all request types
          </button>
        </div>
      </div>

      <p class="mb-3">Select a bar to filter the support request table.</p>

      <div v-if="periodRequests.length" class="chart-list">
        <button
          v-for="item in requestChart"
          :key="item.type"
          type="button"
          class="chart-row"
          :class="{ selected: selectedType === item.type }"
          :aria-pressed="selectedType === item.type"
          @click="selectType(item.type)"
        >
          <span class="chart-label">{{ item.type }}</span>
          <span class="chart-track">
            <span class="chart-bar" :style="{ width: `${barWidth(item.count)}%` }"></span>
          </span>
          <span class="chart-count">{{ item.count }}</span>
        </button>
      </div>
      <p v-else class="alert alert-info mb-0">No support requests are available for this period.</p>
    </section>

    <InteractiveTable :rows="users" :columns="userColumns" title="User Accounts" />
    <InteractiveTable :rows="requestRows" :columns="requestColumns" title="Support Requests" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import InteractiveTable from '../components/InteractiveTable.vue'

const savedUsers = JSON.parse(localStorage.getItem('users')) || []
const users = ref(savedUsers.filter((user) => user.role === 'user'))
const requests = ref(JSON.parse(localStorage.getItem('supportRequests')) || [])
const ratings = ref(JSON.parse(localStorage.getItem('communityRatings')) || [])
const selectedPeriod = ref('all')
const selectedType = ref('All')

const userColumns = [
  { field: 'fullName', label: 'Name' },
  { field: 'email', label: 'Email' },
  { field: 'role', label: 'Role' },
]

const requestColumns = [
  { field: 'referenceNumber', label: 'Reference' },
  { field: 'email', label: 'Email' },
  { field: 'requestType', label: 'Request type' },
  { field: 'submittedAt', label: 'Submitted' },
]

const periodRequests = computed(() => {
  if (selectedPeriod.value === 'all') {
    return requests.value
  }

  const days = Number(selectedPeriod.value)
  const earliestDate = new Date()
  earliestDate.setDate(earliestDate.getDate() - days)

  return requests.value.filter((request) => new Date(request.submittedAt) >= earliestDate)
})

const requestChart = computed(() => {
  const requestTypes = ['General question', 'Service request', 'Appointment request']

  return requestTypes.map((type) => ({
    type,
    count: periodRequests.value.filter((request) => request.requestType === type).length,
  }))
})

const highestCount = computed(() => {
  return Math.max(1, ...requestChart.value.map((item) => item.count))
})

const filteredRequests = computed(() => {
  if (selectedType.value === 'All') {
    return periodRequests.value
  }

  return periodRequests.value.filter((request) => request.requestType === selectedType.value)
})

const requestRows = computed(() => {
  return filteredRequests.value.map((request) => ({
    id: request.referenceNumber,
    referenceNumber: request.referenceNumber,
    email: request.email,
    requestType: request.requestType,
    submittedAt: new Date(request.submittedAt).toLocaleDateString(),
  }))
})

const barWidth = (count) => {
  return (count / highestCount.value) * 100
}

const selectType = (type) => {
  selectedType.value = selectedType.value === type ? 'All' : type
}

</script>

<style scoped>
.chart-list {
  display: grid;
  gap: 0.75rem;
}

.chart-row {
  display: grid;
  grid-template-columns: minmax(130px, 1fr) minmax(80px, 3fr) 2rem;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.4rem;
  border: 1px solid transparent;
  background-color: transparent;
  text-align: left;
}

.chart-row.selected {
  border-color: #146c63;
  background-color: #e8f5f2;
}

.chart-track {
  height: 1.25rem;
  background-color: #e9ecef;
}

.chart-bar {
  display: block;
  height: 100%;
  min-width: 2px;
  background-color: #146c63;
}

.chart-count {
  font-weight: 700;
}

@media (max-width: 576px) {
  .chart-row {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
}
</style>
