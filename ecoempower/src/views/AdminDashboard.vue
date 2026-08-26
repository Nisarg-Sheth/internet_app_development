<template>
  <div class="admin-dashboard">
    <h1>Admin Dashboard</h1>
    <div>
      <h2>Manage Wellness Circles</h2>
      <ul>
        <li v-for="circle in wellnessCircles" :key="circle.id">
          {{ circle.name }} - {{ circle.location }}
        </li>
      </ul>
      <p v-if="wellnessCircles.length === 0">No wellness circles available.</p>
    </div>
    
    <div>
      <h2>Manage Youth Events</h2>
      <ul>
        <li v-for="event in youthEvents" :key="event.id">
          {{ event.title }} - {{ event.date }}
        </li>
      </ul>
      <p v-if="youthEvents.length === 0">No youth events available.</p>
    </div>
    <div class="mt-5">
      <h2>Add New Activity</h2>
      <div class="card">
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
            <button type="submit" class="btn btn-primary">Add Activity</button>
          </form>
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
