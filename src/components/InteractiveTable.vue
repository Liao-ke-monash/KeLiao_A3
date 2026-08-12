<template>
  <section class="mb-5">
    <h2 class="h4">{{ title }}</h2>

    <div class="table-responsive">
      <table class="table table-striped align-middle">
        <thead>
          <tr>
            <th v-for="column in columns" :key="column.field">
              <button type="button" class="table-sort-button" @click="sortBy(column.field)">
                {{ column.label }}
                <span v-if="sortField === column.field">
                  {{ sortDirection === 'asc' ? '↑' : '↓' }}
                </span>
              </button>
              <input
                v-model="searchValues[column.field]"
                type="search"
                class="form-control form-control-sm mt-2"
                :placeholder="`Search ${column.label}`"
                :aria-label="`Search ${column.label}`"
              />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pageRows" :key="row.id">
            <td v-for="column in columns" :key="column.field">
              {{ row[column.field] }}
            </td>
          </tr>
          <tr v-if="pageRows.length === 0">
            <td :colspan="columns.length" class="text-center">No matching records found.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="d-flex justify-content-between align-items-center gap-3">
      <span class="small text-muted">{{ filteredRows.length }} record(s) found</span>
      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          Previous
        </button>
        <span class="small">Page {{ currentPage }} of {{ totalPages }}</span>
        <button
          type="button"
          class="btn btn-outline-secondary btn-sm"
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >
          Next
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: 'Data',
  },
  rows: {
    type: Array,
    default: () => [],
  },
  columns: {
    type: Array,
    default: () => [],
  },
})

const pageSize = 10
const currentPage = ref(1)
const sortField = ref('')
const sortDirection = ref('asc')
const searchValues = ref({})

const filteredRows = computed(() => {
  return props.rows.filter((row) => {
    return props.columns.every((column) => {
      const searchText = String(searchValues.value[column.field] || '').toLowerCase()
      const cellValue = String(row[column.field] || '').toLowerCase()
      return cellValue.includes(searchText)
    })
  })
})

const sortedRows = computed(() => {
  const rows = [...filteredRows.value]

  if (!sortField.value) {
    return rows
  }

  return rows.sort((firstRow, secondRow) => {
    const firstValue = String(firstRow[sortField.value] || '')
    const secondValue = String(secondRow[sortField.value] || '')
    const result = firstValue.localeCompare(secondValue)
    return sortDirection.value === 'asc' ? result : -result
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / pageSize)))

const pageRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return sortedRows.value.slice(start, start + pageSize)
})

watch(
  searchValues,
  () => {
    currentPage.value = 1
  },
  { deep: true },
)

watch(totalPages, () => {
  if (currentPage.value > totalPages.value) {
    currentPage.value = totalPages.value
  }
})

const sortBy = (field) => {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}
</script>

<style scoped>
.table-sort-button {
  padding: 0;
  border: 0;
  background: transparent;
  font-weight: 600;
}
</style>
