<template>
  <div class="admin-dashboard container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h2">Admin Dashboard</h1>
      <button class="btn btn-outline-primary btn-sm">Export Data</button>
    </div>

    <div class="admin-panels">
      <!-- Lists Section -->
      <div class="panel-lists mb-4">
        <!-- Wellness Circles -->
        <div class="card mb-4 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Wellness Circles</h5>
          </div>
          <DataTable
            :value="store.state.wellnessCircles"
            paginator
            :rows="5"
            dataKey="id"
            v-model:filters="filtersCircles"
            :globalFilterFields="['name', 'location']"
            class="p-datatable-sm"
          >
            <template #header>
              <div class="d-flex justify-content-end">
                <input
                  v-model="filtersCircles['global'].value"
                  type="text"
                  class="form-control w-auto"
                  placeholder="Search Circles..."
                />
              </div>
            </template>
            <template #empty> No wellness circles found. </template>

            <Column field="name" header="Name" sortable></Column>
            <Column field="location" header="Location" sortable></Column>
            <Column header="Action">
              <template #body="slotProps">
                <button
                  class="btn btn-sm btn-danger"
                  @click="confirmRemoveCircle(slotProps.data.id)"
                >
                  Remove
                </button>
              </template>
            </Column>
          </DataTable>
        </div>

        <!-- Youth Events -->
        <div class="card shadow-sm mb-4">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Youth Events</h5>
          </div>
          <DataTable
            :value="store.state.youthEvents"
            paginator
            :rows="5"
            dataKey="id"
            v-model:filters="filtersEvents"
            :globalFilterFields="['title', 'location', 'date']"
            class="p-datatable-sm"
          >
            <template #header>
              <div class="d-flex justify-content-end">
                <input
                  v-model="filtersEvents['global'].value"
                  type="text"
                  class="form-control w-auto"
                  placeholder="Search Events..."
                />
              </div>
            </template>
            <template #empty> No youth events found. </template>

            <Column field="title" header="Title" sortable></Column>
            <Column field="date" header="Date" sortable></Column>
            <Column field="location" header="Location" sortable></Column>
            <Column field="capacity" header="Capacity" sortable></Column>
            <Column header="Action">
              <template #body="slotProps">
                <button
                  class="btn btn-sm btn-danger"
                  @click="confirmRemoveEvent(slotProps.data.id)"
                >
                  Remove
                </button>
              </template>
            </Column>
          </DataTable>
        </div>
      </div>

      <!-- Add Form Section -->
      <div class="panel-form">
        <div class="card shadow-sm sticky-top" style="top: 20px">
          <div class="card-header bg-primary text-white">
            <h5 class="card-title mb-0">Add New Activity</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="activityType" class="form-label">Activity Type</label>
                <select class="form-select" id="activityType" v-model="newActivity.type">
                  <option value="event">Youth Event</option>
                  <option value="circle">Wellness Circle</option>
                </select>
              </div>
              <div class="mb-3">
                <label for="activityTitle" class="form-label">{{
                  newActivity.type === 'circle' ? 'Circle Name' : 'Activity Title'
                }}</label>
                <input
                  type="text"
                  class="form-control"
                  id="activityTitle"
                  v-model="newActivity.title"
                  @blur="() => validateTitle(true)"
                  @input="() => validateTitle(false)"
                />
                <div v-if="errors.title" class="text-danger mt-1 small">{{ errors.title }}</div>
              </div>
              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityDate" class="form-label">Date</label>
                <input
                  type="date"
                  class="form-control"
                  id="activityDate"
                  v-model="newActivity.date"
                  @blur="() => validateDate(true)"
                  @input="() => validateDate(false)"
                />
                <div v-if="errors.date" class="text-danger mt-1 small">{{ errors.date }}</div>
              </div>
              <div class="mb-3">
                <label for="activityLocation" class="form-label">Location</label>
                <input
                  type="text"
                  class="form-control"
                  id="activityLocation"
                  v-model="newActivity.location"
                  @blur="() => validateLocation(true)"
                  @input="() => validateLocation(false)"
                />
                <div v-if="errors.location" class="text-danger mt-1 small">
                  {{ errors.location }}
                </div>
              </div>
              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityCapacity" class="form-label">Capacity (Max 500)</label>
                <input
                  type="number"
                  class="form-control"
                  id="activityCapacity"
                  v-model="newActivity.capacity"
                  @blur="() => validateCapacity(true)"
                  @input="() => validateCapacity(false)"
                />
                <div v-if="errors.capacity" class="text-danger mt-1 small">
                  {{ errors.capacity }}
                </div>
              </div>
              <div class="mb-3">
                <label for="activityDescription" class="form-label">Description (Optional)</label>
                <textarea
                  class="form-control"
                  id="activityDescription"
                  rows="3"
                  v-model="newActivity.description"
                ></textarea>
                <!-- Description is optional, no validation errors -->
              </div>
              <button type="submit" class="btn btn-primary w-100">
                Add {{ newActivity.type === 'circle' ? 'Circle' : 'Activity' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Custom Delete Confirmation -->
    <div
      v-if="showDeletePanel"
      class="modal fade show d-block"
      tabindex="-1"
      style="background: rgba(0, 0, 0, 0.5); z-index: 1050"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
          <div class="modal-header bg-danger text-white">
            <h5 class="modal-title">Confirm Deletion</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              @click="cancelDelete"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body py-4">
            <p class="mb-0 fs-5 text-center">Are you sure you want to delete this option?</p>
            <p class="text-muted text-center small mt-2">This action cannot be undone.</p>
          </div>
          <div class="modal-footer justify-content-center border-0 pb-4">
            <button type="button" class="btn btn-secondary px-4 me-2" @click="cancelDelete">
              Cancel
            </button>
            <button type="button" class="btn btn-danger px-4" @click="executeDelete">Delete</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from '../services/store'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'

const store = useStore()

const filtersCircles = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

const filtersEvents = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

const showDeletePanel = ref(false)
const itemToDelete = ref({ id: null, type: null })

const confirmRemoveCircle = (id) => {
  itemToDelete.value = { id, type: 'circle' }
  showDeletePanel.value = true
}

const confirmRemoveEvent = (id) => {
  itemToDelete.value = { id, type: 'event' }
  showDeletePanel.value = true
}

const cancelDelete = () => {
  showDeletePanel.value = false
  itemToDelete.value = { id: null, type: null }
}

const executeDelete = () => {
  if (itemToDelete.value.type === 'circle') {
    store.removeWellnessCircle(itemToDelete.value.id)
  } else if (itemToDelete.value.type === 'event') {
    store.removeYouthEvent(itemToDelete.value.id)
  }
  showDeletePanel.value = false
  itemToDelete.value = { id: null, type: null }
}

const newActivity = ref({
  type: 'event',
  title: '',
  date: '',
  location: '',
  capacity: '',
  description: '',
})

const errors = ref({})

const validateTitle = (blur) => {
  if (blur || newActivity.value.title !== '') {
    if (newActivity.value.title.trim() === '') {
      errors.value.title = 'Title is required.'
    } else if (newActivity.value.title.length < 5) {
      errors.value.title = 'Title must be at least 5 characters.'
    } else {
      errors.value.title = ''
    }
  }
}

const validateDate = (blur) => {
  if (newActivity.value.type !== 'event') return
  if (blur || newActivity.value.date !== '') {
    if (!newActivity.value.date) {
      errors.value.date = 'Date is required.'
    } else {
      const selectedDate = new Date(newActivity.value.date)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (selectedDate < today) {
        errors.value.date = 'Date must be today or in the future.'
      } else {
        errors.value.date = ''
      }
    }
  }
}

const validateLocation = (blur) => {
  if (blur || newActivity.value.location !== '') {
    if (newActivity.value.location.trim() === '') {
      errors.value.location = 'Location is required.'
    } else {
      errors.value.location = ''
    }
  }
}

const validateCapacity = (blur) => {
  if (newActivity.value.type !== 'event') return
  if (blur || newActivity.value.capacity !== '') {
    if (!newActivity.value.capacity) {
      errors.value.capacity = 'Capacity is required.'
    } else if (newActivity.value.capacity < 1 || newActivity.value.capacity > 500) {
      errors.value.capacity = 'Capacity must be a number between 1 and 500.'
    } else {
      errors.value.capacity = ''
    }
  }
}

const submitForm = () => {
  validateTitle(true)
  validateLocation(true)

  if (newActivity.value.type === 'event') {
    validateDate(true)
    validateCapacity(true)
  } else {
    errors.value.date = ''
    errors.value.capacity = ''
  }

  if (
    !errors.value.title &&
    !errors.value.location &&
    (!errors.value.date || errors.value.date === '') &&
    (!errors.value.capacity || errors.value.capacity === '')
  ) {
    if (newActivity.value.type === 'event') {
      store.addYouthEvent({
        id: Date.now(),
        title: newActivity.value.title,
        date: newActivity.value.date,
        location: newActivity.value.location,
        capacity: newActivity.value.capacity,
        description: newActivity.value.description,
      })
    } else {
      store.addWellnessCircle({
        id: Date.now(),
        name: newActivity.value.title,
        location: newActivity.value.location,
        description: newActivity.value.description,
      })
    }

    // Reset form
    const currentType = newActivity.value.type
    newActivity.value = {
      type: currentType,
      title: '',
      date: '',
      location: '',
      capacity: '',
      description: '',
    }
    errors.value = {}
    alert('Added successfully!')
  }
}
</script>

<style scoped>
/* By default stacked on mobile, but at >1200px (xl) use flex row */
@media (min-width: 1200px) {
  .admin-panels {
    display: flex;
    flex-direction: row;
    gap: 1.5rem;
  }
  .panel-lists {
    flex: 2;
    min-width: 0;
  }
  .panel-form {
    flex: 1;
    min-width: 0;
  }
}

/* Force DataTable background to white and text to dark */
:deep(.p-datatable),
:deep(.p-datatable-header),
:deep(.p-datatable-thead > tr > th),
:deep(.p-datatable-tbody > tr > td),
:deep(.p-paginator) {
  background-color: #ffffff !important;
  color: #212529 !important;
  border-color: #dee2e6 !important;
}
</style>
