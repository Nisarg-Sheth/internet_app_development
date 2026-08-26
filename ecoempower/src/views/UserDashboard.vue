<template>
  <div class="user-dashboard container mt-5">
    <h1>User Dashboard</h1>
    <p>Welcome to your personal dashboard.</p>
    
    <div class="row mt-4">
      <div class="col-md-6">
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">My Registered Activities</h5>
            <p class="card-text">You have 2 upcoming activities.</p>
            <router-link to="/event" class="btn btn-primary">View Activities</router-link>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card mb-3">
          <div class="card-body">
            <h5 class="card-title">My Impact</h5>
            <p class="card-text">You have contributed 15 hours of community service.</p>
            <button class="btn btn-success">View Impact Details</button>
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
