<template>
  <div class="user-dashboard container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <h1 class="h2">My Dashboard</h1>
      <router-link to="/event" class="btn btn-primary">Find More Activities</router-link>
    </div>
    
    <div class="row">
      <!-- Registered Activities -->
      <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6 mb-4">
        <div class="card shadow-sm h-100 border-primary">
          <div class="card-header bg-primary text-white">
            <h5 class="mb-0"><i class="bi bi-calendar-check"></i> Registered Activities</h5>
          </div>
          <div class="card-body">
            <h1 class="display-4 text-center text-primary mb-3">2</h1>
            <p class="text-center text-muted">Upcoming activities this month</p>
            <ul class="list-group list-group-flush mt-3">
              <li class="list-group-item d-flex justify-content-between align-items-center">
                Local Park Clean-up
                <span class="badge bg-secondary rounded-pill">Oct 15</span>
              </li>
              <li class="list-group-item d-flex justify-content-between align-items-center">
                Youth Climate Summit
                <span class="badge bg-secondary rounded-pill">Oct 22</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      
      <!-- My Impact -->
      <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6 mb-4">
        <div class="card shadow-sm h-100 border-success">
          <div class="card-header bg-success text-white">
            <h5 class="mb-0"><i class="bi bi-tree"></i> My Impact</h5>
          </div>
          <div class="card-body text-center d-flex flex-column justify-content-center">
            <h1 class="display-1 text-success mb-3">15</h1>
            <h4>Hours of Community Service</h4>
            <p class="text-muted mt-2">You are in the top 20% of contributors in your local area. Keep turning anxiety into action!</p>
            <button class="btn btn-outline-success mt-3">View Full Impact Report</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style>
