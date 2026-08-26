<template>
  <div class="admin-dashboard container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h2">Admin Dashboard</h1>
      <button class="btn btn-outline-primary btn-sm">Export Data</button>
    </div>
    
    <div class="row">
      <!-- Lists Section -->
      <div class="col-lg-8">
        <div class="card mb-4 shadow-sm">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Wellness Circles</h5>
          </div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between align-items-center" v-for="circle in wellnessCircles" :key="circle.id">
              <div>
                <strong>{{ circle.name }}</strong><br>
                <small class="text-muted"><i class="bi bi-geo-alt"></i> {{ circle.location }}</small>
              </div>
              <button class="btn btn-sm btn-danger">Remove</button>
            </li>
          </ul>
          <div class="card-body text-center text-muted" v-if="wellnessCircles.length === 0">
            No wellness circles available.
          </div>
        </div>

        <div class="card shadow-sm mb-4">
          <div class="card-header bg-white">
            <h5 class="card-title mb-0">Manage Youth Events</h5>
          </div>
          <ul class="list-group list-group-flush">
            <li class="list-group-item d-flex justify-content-between align-items-center" v-for="event in youthEvents" :key="event.id">
              <div>
                <strong>{{ event.title }}</strong><br>
                <small class="text-muted">{{ event.date }} - {{ event.location }}</small>
              </div>
              <button class="btn btn-sm btn-danger">Remove</button>
            </li>
          </ul>
          <div class="card-body text-center text-muted" v-if="youthEvents.length === 0">
            No youth events available.
          </div>
        </div>
      </div>
      
      <!-- Add Form Section -->
      <div class="col-lg-4">
        <div class="card shadow-sm sticky-top" style="top: 20px;">
          <div class="card-header bg-primary text-white">
            <h5 class="card-title mb-0">Add New Activity</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleAddActivity">
              <div class="mb-3">
                <label for="activityTitle" class="form-label">Activity Title</label>
                <input type="text" class="form-control" id="activityTitle" v-model="newActivity.title" required>
              </div>
              <div class="mb-3">
                <label for="activityDate" class="form-label">Date</label>
                <input type="date" class="form-control" id="activityDate" v-model="newActivity.date" required>
              </div>
              <div class="mb-3">
                <label for="activityLocation" class="form-label">Location</label>
                <input type="text" class="form-control" id="activityLocation" v-model="newActivity.location" required>
              </div>
              <div class="mb-3">
                <label for="activityDescription" class="form-label">Description</label>
                <textarea class="form-control" id="activityDescription" rows="3" v-model="newActivity.description" required></textarea>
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

const wellnessCircles = ref([])
const youthEvents = ref([])

const newActivity = ref({
  title: '',
  date: '',
  location: '',
  description: ''
})

const handleAddActivity = () => {
  const activity = {
    id: Date.now(),
    ...newActivity.value
  }
  youthEvents.value.push(activity)
  console.log('Added new activity:', activity)
  
  // Reset form
  newActivity.value = {
    title: '',
    date: '',
    location: '',
    description: ''
  }
}
</script>

<style scoped>
/* Styling will be added in Phase 2 */
</style>
