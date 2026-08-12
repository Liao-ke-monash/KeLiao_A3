<template>
  <div class="assistant-page">
    <h1 class="text-center">Health Information Assistant</h1>
    <p class="text-center text-muted mb-4">
      Ask a general health and wellbeing question for an older adult or carer.
    </p>

    <p class="alert alert-warning">
      This assistant gives general information only. For an emergency, call 000.
    </p>

    <form @submit.prevent="askQuestion">
      <div class="mb-3">
        <label for="health-question" class="form-label">Your question</label>
        <textarea
          id="health-question"
          v-model="question"
          class="form-control"
          rows="5"
          maxlength="500"
          placeholder="For example, what are some simple ways to stay active at home?"
          required
        ></textarea>
        <small class="text-muted">{{ question.length }}/500</small>
      </div>

      <button type="submit" class="btn btn-success" :disabled="isLoading">
        {{ isLoading ? 'Thinking...' : 'Ask Assistant' }}
      </button>
    </form>

    <p v-if="errorMessage" class="alert alert-danger mt-4" role="alert">{{ errorMessage }}</p>

    <section v-if="answer" class="border p-3 mt-4" aria-live="polite">
      <h2 class="h4">Answer</h2>
      <p class="mb-0 answer-text">{{ answer }}</p>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const question = ref('')
const answer = ref('')
const errorMessage = ref('')
const isLoading = ref(false)
const healthApiUrl = import.meta.env.VITE_HEALTH_API_URL || '/deepseek-health'

const askQuestion = async () => {
  answer.value = ''
  errorMessage.value = ''

  if (question.value.trim().length < 10) {
    errorMessage.value = 'Please enter at least 10 characters.'
    return
  }

  isLoading.value = true

  try {
    const response = await fetch(healthApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: question.value }),
    })
    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'The assistant could not answer the question.')
    }

    answer.value = result.answer
  } catch (error) {
    errorMessage.value = error.message || 'The assistant could not answer the question.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.assistant-page {
  max-width: 720px;
  margin: 0 auto;
}

.answer-text {
  white-space: pre-wrap;
}
</style>
