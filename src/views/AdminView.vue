<template>
  <div>
    <h1 class="text-center">Administrator Area</h1>

    <div class="row g-3 mb-4">
      <div class="col-12 col-sm-6">
        <div class="border p-3 h-100">
          <h2 class="h5">Registered users</h2>
          <p class="display-6 mb-0">{{ users.length }}</p>
        </div>
      </div>
      <div class="col-12 col-sm-6">
        <div class="border p-3 h-100">
          <h2 class="h5">Support requests</h2>
          <p class="display-6 mb-0">{{ requests.length }}</p>
        </div>
      </div>
    </div>

    <InteractiveTable :rows="users" :columns="userColumns" title="User Accounts" />
    <InteractiveTable :rows="requestRows" :columns="requestColumns" title="Support Requests" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import InteractiveTable from '../components/InteractiveTable.vue'

const savedUsers = JSON.parse(localStorage.getItem('users')) || []
const users = ref(savedUsers.filter((user) => user.role === 'user'))
const requests = ref(JSON.parse(localStorage.getItem('supportRequests')) || [])

const userColumns = [
  { field: 'fullName', label: 'Name' },
  { field: 'email', label: 'Email' },
  { field: 'role', label: 'Role' },
]

const requestRows = requests.value.map((request) => ({
  id: request.referenceNumber,
  referenceNumber: request.referenceNumber,
  email: request.email,
  requestType: request.requestType,
  submittedAt: new Date(request.submittedAt).toLocaleDateString(),
}))

const requestColumns = [
  { field: 'referenceNumber', label: 'Reference' },
  { field: 'email', label: 'Email' },
  { field: 'requestType', label: 'Request type' },
  { field: 'submittedAt', label: 'Submitted' },
]
</script>
