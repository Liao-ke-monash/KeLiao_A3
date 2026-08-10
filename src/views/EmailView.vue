<template>
  <div class="account-page">
    <h1 class="text-center">Send Email</h1>
    <p class="text-center text-muted mb-4">
      Send a message and one attachment to a selected recipient.
    </p>

    <p v-if="successMessage" class="alert alert-success">{{ successMessage }}</p>
    <p v-if="errorMessage" class="alert alert-danger">{{ errorMessage }}</p>

    <form ref="emailForm" @submit.prevent="sendEmail">
      <div class="mb-3">
        <label for="recipient" class="form-label">Recipient email</label>
        <input
          id="recipient"
          v-model="recipient"
          name="to_email"
          type="email"
          class="form-control"
          required
        />
      </div>

      <div class="mb-3">
        <label for="subject" class="form-label">Subject</label>
        <input id="subject" v-model="subject" name="subject" type="text" class="form-control" required />
      </div>

      <div class="mb-3">
        <label for="message" class="form-label">Message</label>
        <textarea
          id="message"
          v-model="message"
          name="message"
          rows="5"
          class="form-control"
          required
        ></textarea>
      </div>

      <div class="mb-3">
        <label for="attachment" class="form-label">Attachment</label>
        <input
          id="attachment"
          name="attachment"
          type="file"
          class="form-control"
          accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          required
          @change="selectFile"
        />
        <small class="text-muted">Maximum file size is 5 MB.</small>
      </div>

      <button type="submit" class="btn btn-success">Send Email</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const emailForm = ref(null)
const recipient = ref('')
const subject = ref('')
const message = ref('')
const attachment = ref(null)
const successMessage = ref('')
const errorMessage = ref('')

const selectFile = (event) => {
  attachment.value = event.target.files[0] || null
}

const sendEmail = async () => {
  successMessage.value = ''
  errorMessage.value = ''

  if (!attachment.value) {
    errorMessage.value = 'Please choose an attachment.'
    return
  }

  if (attachment.value.size > 5 * 1024 * 1024) {
    errorMessage.value = 'The attachment must be smaller than 5 MB.'
    return
  }

  // Use the local Express server during development.
  // Use the same-site Pages Function after Cloudflare deployment.
  const emailApiUrl = import.meta.env.VITE_EMAIL_API_URL || '/send-email'

 
  const formData = new FormData()
  formData.append('to', recipient.value)
  formData.append('subject', subject.value)
  formData.append('message', message.value)
  formData.append('attachment', attachment.value)

  try {
    const response = await fetch(emailApiUrl, {
      method: 'POST',
      body: formData,
    })
    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'The email could not be sent.')
    }

    successMessage.value = 'The email was sent successfully.'
    emailForm.value.reset()
    recipient.value = ''
    subject.value = ''
    message.value = ''
    attachment.value = null
  } catch (error) {
    errorMessage.value = error.message || 'The email could not be sent. Please try again.'
  }
}
</script>

<style scoped>
.account-page {
  max-width: 650px;
  margin: 0 auto;
}
</style>
