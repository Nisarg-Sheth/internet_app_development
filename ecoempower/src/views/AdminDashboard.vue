<template>
  <div class="admin-dashboard container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h2">Admin Dashboard</h1>
      <button class="btn btn-outline-primary btn-sm">Export Data</button>
    </div>
    
    <div class="row">
      <!-- Lists Section -->
      <div class="col-12 col-sm-12 col-md-12 col-lg-8 col-xl-8 col-xxl-8 mb-4">
        <div class="card mb-4 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Wellness Circles</h5>
          </div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between align-items-center" v-for="circle in store.state.wellnessCircles" :key="circle.id">
              <div>
                <strong>{{ circle.name }}</strong><br>
                <small class="text-muted"><i class="bi bi-geo-alt"></i> {{ circle.location }}</small>
              </div>
              <button class="btn btn-sm btn-danger" @click="store.removeWellnessCircle(circle.id)">Remove</button>
            </li>
          </ul>
          <div class="card-body text-center text-muted" v-if="store.state.wellnessCircles.length === 0">
            No wellness circles available.
          </div>
        </div>

        <div class="card shadow-sm mb-4">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Youth Events</h5>
          </div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between align-items-center" v-for="event in store.state.youthEvents" :key="event.id">
              <div>
                <strong>{{ event.title }}</strong><br>
                <small class="text-muted">{{ event.date }} - {{ event.location }} (Capacity: {{ event.capacity }})</small>
              </div>
              <button class="btn btn-sm btn-danger" @click="store.removeYouthEvent(event.id)">Remove</button>
            </li>
          </ul>
          <div class="card-body text-center text-muted" v-if="store.state.youthEvents.length === 0">
            No youth events available.
          </div>
        </div>
      </div>
      
      <!-- Add Form Section -->
      <div class="col-12 col-sm-12 col-md-12 col-lg-4 col-xl-4 col-xxl-4">
        <div class="card shadow-sm sticky-top" style="top: 20px;">
          <div class="card-header bg-primary text-white">
            <h5 class="card-title mb-0">Add New Activity</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="activityTitle" class="form-label">Activity Title</label>
                <input type="text" class="form-control" id="activityTitle" v-model="newActivity.title" @blur="() => validateTitle(true)" @input="() => validateTitle(false)">
                <div v-if="errors.title" class="text-danger mt-1 small">{{ errors.title }}</div>
              </div>
              <div class="mb-3">
                <label for="activityDate" class="form-label">Date</label>
                <input type="date" class="form-control" id="activityDate" v-model="newActivity.date" @blur="() => validateDate(true)" @input="() => validateDate(false)">
                <div v-if="errors.date" class="text-danger mt-1 small">{{ errors.date }}</div>
              </div>
              <div class="mb-3">
                <label for="activityLocation" class="form-label">Location</label>
                <input type="text" class="form-control" id="activityLocation" v-model="newActivity.location" @blur="() => validateLocation(true)" @input="() => validateLocation(false)">
                <div v-if="errors.location" class="text-danger mt-1 small">{{ errors.location }}</div>
              </div>
              <div class="mb-3">
                <label for="activityCapacity" class="form-label">Capacity (Max 500)</label>
                <input type="number" class="form-control" id="activityCapacity" v-model="newActivity.capacity" @blur="() => validateCapacity(true)" @input="() => validateCapacity(false)">
                <div v-if="errors.capacity" class="text-danger mt-1 small">{{ errors.capacity }}</div>
              </div>
              <div class="mb-3">
                <label for="activityDescription" class="form-label">Description</label>
                <textarea class="form-control" id="activityDescription" rows="3" v-model="newActivity.description" @blur="() => validateDescription(true)" @input="() => validateDescription(false)"></textarea>
                <div v-if="errors.description" class="text-danger mt-1 small">{{ errors.description }}</div>
              </div>
              <button type="submit" class="btn btn-primary w-100">Add Activity</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from '../services/store'

const store = useStore()

const newActivity = ref({
  title: '',
  date: '',
  location: '',
  capacity: '',
  description: ''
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

const validateDescription = (blur) => {
  if (blur || newActivity.value.description !== '') {
    if (newActivity.value.description.trim() === '') {
      errors.value.description = 'Description is required.'
    } else if (newActivity.value.description.length < 10) {
      errors.value.description = 'Description must be at least 10 characters.'
    } else {
      errors.value.description = ''
    }
  }
}

const submitForm = () => {
  validateTitle(true)
  validateDate(true)
  validateLocation(true)
  validateCapacity(true)
  validateDescription(true)
  
  if (!errors.value.title && !errors.value.date && !errors.value.location && !errors.value.capacity && !errors.value.description) {
    const activity = {
      id: Date.now(),
      ...newActivity.value
    }
    
    store.addYouthEvent(activity)
    console.log('Added new activity to store:', activity)
    
    // Reset form
    newActivity.value = {
      title: '',
      date: '',
      location: '',
      capacity: '',
      description: ''
    }
    errors.value = {}
    alert('Activity added successfully!')
  }
}
</script>

<style scoped>
</style>
