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
  </div>
</template>

<script setup>
import { ref } from 'vue'

const wellnessCircles = ref([])
const youthEvents = ref([])
</script>

<style scoped>
/* Styling will be added in Phase 2 */
</style>
