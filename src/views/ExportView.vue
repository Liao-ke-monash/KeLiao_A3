<template>
  <div>
    <h1 class="text-center">Export Data</h1>
    <p class="text-center text-muted mb-4">Download stored website data as a CSV file.</p>

    <div class="row g-3 align-items-end mb-4">
      <div class="col-12 col-md-6">
        <label for="export-type" class="form-label">Choose data to export</label>
        <select id="export-type" v-model="exportType" class="form-select">
          <option value="users">Registered users</option>
          <option value="requests">Support requests</option>
          <option value="ratings">Community ratings</option>
        </select>
      </div>
      <div class="col-12 col-md-6 d-flex gap-2">
        <button type="button" class="btn btn-success" :disabled="!rows.length" @click="downloadCsv">
          Download CSV
        </button>
        <button type="button" class="btn btn-outline-secondary" :disabled="!rows.length" @click="printData">
          Print or save as PDF
        </button>
      </div>
    </div>

    <p class="visually-hidden" aria-live="polite">{{ exportMessage }}</p>
    <p v-if="exportMessage" class="alert alert-success" role="status">{{ exportMessage }}</p>

    <p v-if="!rows.length" class="alert alert-info">There is no saved data in this section yet.</p>

    <div v-else class="table-responsive">
      <table class="table table-striped align-middle">
        <caption class="caption-top">{{ exportTitle }} preview, {{ rows.length }} record(s).</caption>
        <thead>
          <tr>
            <th v-for="column in columns" :key="column.field" scope="col">{{ column.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in rows" :key="index">
            <td v-for="column in columns" :key="column.field">{{ row[column.field] }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const exportType = ref('users')
const exportMessage = ref('')

const savedUsers = JSON.parse(localStorage.getItem('users')) || []
const savedRequests = JSON.parse(localStorage.getItem('supportRequests')) || []
const savedRatings = JSON.parse(localStorage.getItem('communityRatings')) || []

const exportOptions = {
  users: {
    title: 'Registered users',
    fileName: 'registered-users',
    columns: [
      { field: 'fullName', label: 'Name' },
      { field: 'email', label: 'Email' },
      { field: 'role', label: 'Role' },
    ],
    rows: savedUsers.map((user) => ({
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    })),
  },
  requests: {
    title: 'Support requests',
    fileName: 'support-requests',
    columns: [
      { field: 'referenceNumber', label: 'Reference' },
      { field: 'email', label: 'Email' },
      { field: 'requestType', label: 'Request type' },
      { field: 'submittedAt', label: 'Submitted date' },
    ],
    rows: savedRequests.map((request) => ({
      referenceNumber: request.referenceNumber,
      email: request.email,
      requestType: request.requestType,
      submittedAt: new Date(request.submittedAt).toLocaleDateString(),
    })),
  },
  ratings: {
    title: 'Community ratings',
    fileName: 'community-ratings',
    columns: [
      { field: 'userName', label: 'Name' },
      { field: 'rating', label: 'Rating' },
      { field: 'comment', label: 'Comment' },
      { field: 'submittedAt', label: 'Submitted date' },
    ],
    rows: savedRatings.map((rating) => ({
      userName: rating.userName,
      rating: rating.rating,
      comment: rating.comment,
      submittedAt: new Date(rating.submittedAt).toLocaleDateString(),
    })),
  },
}

const selectedOption = computed(() => exportOptions[exportType.value])
const exportTitle = computed(() => selectedOption.value.title)
const columns = computed(() => selectedOption.value.columns)
const rows = computed(() => selectedOption.value.rows)

const formatCsvValue = (value) => {
  return `"${String(value || '').replaceAll('"', '""')}"`
}

const downloadCsv = () => {
  const headerRow = columns.value.map((column) => formatCsvValue(column.label)).join(',')
  const dataRows = rows.value.map((row) => {
    return columns.value.map((column) => formatCsvValue(row[column.field])).join(',')
  })
  const csvContent = [headerRow, ...dataRows].join('\n')
  const file = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const fileUrl = URL.createObjectURL(file)
  const link = document.createElement('a')

  link.href = fileUrl
  link.download = `${selectedOption.value.fileName}.csv`
  link.click()
  URL.revokeObjectURL(fileUrl)

  exportMessage.value = `${exportTitle.value} was downloaded as a CSV file.`
}

const printData = () => {
  window.print()
}
</script>
