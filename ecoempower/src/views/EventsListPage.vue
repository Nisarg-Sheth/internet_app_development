<template>
  <div class="events-list-page container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h2 text-primary">Find Activities</h1>
    </div>

    <!-- Youth Events Section -->
    <div class="mb-5">
      <h3 class="mb-3 text-secondary"><i class="bi bi-calendar2-heart"></i> Youth Events</h3>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" v-if="store.state.youthEvents.length > 0">
        <div class="col" v-for="event in store.state.youthEvents" :key="'event-' + event.id">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-primary">{{ event.title }}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                <i class="bi bi-calendar-event"></i> {{ event.date }}
              </h6>
              <p class="card-text text-truncate">{{ event.description }}</p>
            </div>
            <div class="card-footer bg-white border-0 text-end">
              <router-link :to="`/event/${event.id}`" class="btn btn-outline-primary btn-sm">
                View Details
              </router-link>
            </div>
          </div>
        </div>
      </div>
      <div class="alert alert-info" v-else>
        There are currently no youth events scheduled.
      </div>
    </div>

    <!-- Wellness Circles Section -->
    <div class="mb-5">
      <h3 class="mb-3 text-secondary"><i class="bi bi-people"></i> Wellness Circles</h3>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" v-if="store.state.wellnessCircles.length > 0">
        <div class="col" v-for="circle in store.state.wellnessCircles" :key="'circle-' + circle.id">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-success">{{ circle.name }}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                <i class="bi bi-geo-alt"></i> {{ circle.location }}
              </h6>
              <p class="card-text text-truncate">{{ circle.description }}</p>
            </div>
            <!-- NOTE: Wellness circles don't currently have a dedicated details page in the router. 
                 We'll just list them here for now, or we can route them to event details as well if we combine them. -->
          </div>
        </div>
      </div>
      <div class="alert alert-info" v-else>
        There are currently no wellness circles available.
      </div>
    </div>

  </div>
</template>

<script setup>
import { useStore } from '../services/store'

const store = useStore()
</script>

<style scoped>
.card {
  transition: transform 0.2s;
}
.card:hover {
  transform: translateY(-5px);
}
</style>
