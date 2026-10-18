<template>
  <div class="container mt-5 mb-5">
    <!-- Hero Section -->
    <div class="p-5 mb-4 text-center rounded-4 shadow-sm hero-bg text-white position-relative overflow-hidden">
      <h1 class="display-4 fw-bold">EcoEmpower Youth</h1>
      <p class="fs-4 mt-3 mb-4 mx-auto" style="max-width: 700px;">
        Turn your eco-anxiety into local action. Connect with youth climate events and peer support groups right in your neighborhood.
      </p>
      <div class="d-flex justify-content-center gap-3 flex-wrap">
        <router-link to="/event" class="btn btn-light btn-lg text-success fw-bold px-4 rounded-pill shadow-sm">
          Browse Activities
        </router-link>
        <router-link to="/map" class="btn btn-outline-light btn-lg fw-bold px-4 rounded-pill shadow-sm">
          <i class="bi bi-geo-alt-fill me-1"></i> Interactive Map & Routes
        </router-link>
      </div>
    </div>

    <!-- Feature Highlights -->
    <div class="row g-4 mb-4">
      <div class="col-md-4">
        <div class="card h-100 p-4 rounded-4 shadow-sm border-0 about-bg text-white">
          <div class="fs-1 mb-2"><i class="bi bi-people-fill" aria-hidden="true"></i></div>
          <h3 class="h4 fw-bold">Peer Support Circles</h3>
          <p class="small opacity-90">
            Localized wellness circles to counter the paralysis of doom-scrolling. Share experiences and build psychological resilience.
          </p>
          <router-link to="/event" class="text-white fw-semibold small mt-auto text-decoration-underline" aria-label="Join a wellness circle">
            Join a Circle ➔
          </router-link>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card h-100 p-4 rounded-4 shadow-sm border-0 how-bg text-white">
          <div class="fs-1 mb-2"><i class="bi bi-calendar-check-fill" aria-hidden="true"></i></div>
          <h3 class="h4 fw-bold">Hands-On Conservation</h3>
          <p class="small opacity-90">
            Volunteer for tree plantings, park clean-ups, and urban micro-forests. Turn feelings of overwhelm into measurable local impact.
          </p>
          <router-link to="/event" class="text-white fw-semibold small mt-auto text-decoration-underline" aria-label="View upcoming youth conservation events">
            View Events ➔
          </router-link>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card h-100 p-4 rounded-4 shadow-sm border-0 map-card-bg text-white">
          <div class="fs-1 mb-2"><i class="bi bi-pin-map-fill" aria-hidden="true"></i></div>
          <h3 class="h4 fw-bold">Eco Travel & Navigation</h3>
          <p class="small opacity-90">
            Plan your transit and walking routes to event venues, search points of interest, and track your carbon emissions savings.
          </p>
          <router-link to="/map" class="text-white fw-semibold small mt-auto text-decoration-underline" aria-label="Launch interactive navigation map">
            Launch Map ➔
          </router-link>
        </div>
      </div>
    </div>

    <!-- Action CTA Section -->
    <div class="p-4 rounded-4 shadow-sm text-center bg-white border">
      <h3 class="fw-bold text-success">Ready to Make an Impact?</h3>
      <p class="text-muted">Browse upcoming climate volunteering events, plant native trees, and connect with peer circles in Melbourne.</p>
      <router-link to="/event" class="btn btn-success px-4 rounded-pill fw-semibold shadow-sm" aria-label="Explore upcoming community activities">
        <i class="bi bi-compass me-1" aria-hidden="true"></i> Explore Activities
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { useStore } from '../services/store'

const store = useStore()
</script>

<style scoped>
.hero-bg {
  background: linear-gradient(135deg, #20c997 0%, #0f5132 100%);
}
.about-bg {
  background: linear-gradient(135deg, #198754 0%, #146c43 100%);
}
.how-bg {
  background: linear-gradient(135deg, #0dcaf0 0%, #0aa2c0 100%);
}
.map-card-bg {
  background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
}
</style>
