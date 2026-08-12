<template>
  <div class="account-page">
    <h1 class="text-center">Bulk Email</h1>
    <p class="text-center text-muted mb-4">Send the same message to selected registered users.</p>

    <p v-if="successMessage" class="alert alert-success" role="status">{{ successMessage }}</p>
    <p v-if="errorMessage" class="alert alert-danger" role="alert">{{ errorMessage }}</p>

    <p v-if="!users.length" class="alert alert-info">There are no registered users to email yet.</p>

    <form v-else @submit.prevent="sendBulkEmail">
      <fieldset class="mb-3">
        <legend class="h5">Select recipients</legend>
        <div class="form-check mb-2">
          <input id="select-all" v-model="allSelected" class="form-check-input" type="checkbox" />
          <label for="select-all" class="form-check-label">Select all users</label>
        </div>
        <div v-for="user in users" :key="user.email" class="form-check">
          <input
            :id="`user-${user.id}`"
            v-model="selectedEmails"
            class="form-check-input"
            type="checkbox"
            :value="user.email"
          />
          <label :for="`user-${user.id}`" class="form-check-label">
            {{ user.fullName }} , {{ user.email }}
          </label>
        </div>
      </fieldset>

      <div class="mb-3">
        <label for="bulk-subject" class="form-label">Subject</label>
        <input id="bulk-subject" v-model="subject" class="form-control" type="text" required />
      </div>

      <div class="mb-3">
        <label for="bulk-message" class="form-label">Message</label>
        <textarea id="bulk-message" v-model="message" class="form-control" rows="5" required></textarea>
      </div>

      <button type="submit" class="btn btn-success" :disabled="isSending">
        {{ isSending ? 'Sending...' : `Send to ${selectedEmails.length} user(s)` }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const savedUsers = JSON.parse(localStorage.getItem('users')) || []
const users = savedUsers.filter((user) => user.role === 'user')
const selectedEmails = ref([])
const subject = ref('')
const message = ref('')
const successMessage = ref('')
const errorMessage = ref('')
const isSending = ref(false)

const allSelected = computed({
  get() {
    return users.length > 0 && selectedEmails.value.length === users.length
  },
  set(value) {
    selectedEmails.value = value ? users.map((user) => user.email) : []
  },
})

const sendBulkEmail = async () => {
  successMessage.value = ''
  errorMessage.value = ''

  if (!selectedEmails.value.length) {
    errorMessage.value = 'Please select at least one recipient.'
    return
  }

  isSending.value = true
  const emailApiUrl = import.meta.env.VITE_EMAIL_API_URL || '/send-email'
  let sentCount = 0

  for (const email of selectedEmails.value) {
    const formData = new FormData()
    formData.append('to', email)
    formData.append('subject', subject.value)
    formData.append('message', message.value)

    try {
      const response = await fetch(emailApiUrl, { method: 'POST', body: formData })
      const result = await response.json()

      if (response.ok && result.success) {
        sentCount += 1
      }
    } catch {
      errorMessage.value = 'Some emails could not be sent. Please try again.'
    }
  }

  isSending.value = false
  successMessage.value = `${sentCount} email(s) were sent.`
}
</script>

<style scoped>
.account-page {
  max-width: 650px;
  margin: 0 auto;
}
</style>
