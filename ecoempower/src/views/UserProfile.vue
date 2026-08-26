<template>
  <div class="user-profile container mt-4">
    <h1 class="h2 mb-4">User Profile</h1>
    <div class="row">
      <!-- Profile Form -->
      <div class="col-md-8 mb-4">
        <div class="card shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">Personal Information</h5>
          </div>
          <div class="card-body">
            <form>
              <div class="mb-3">
                <label for="name" class="form-label">Full Name</label>
                <input type="text" class="form-control" id="name" placeholder="John Doe">
              </div>
              <div class="mb-3">
                <label for="email" class="form-label">Email address</label>
                <input type="email" class="form-control" id="email" placeholder="john@example.com">
              </div>
              <div class="mb-3">
                <label for="bio" class="form-label">Bio</label>
                <textarea class="form-control" id="bio" rows="3" placeholder="Tell us about your eco-journey..."></textarea>
              </div>
              <button type="submit" class="btn btn-primary">Save Changes</button>
            </form>
          </div>
        </div>
      </div>

      <!-- Quick Links Sidebar -->
      <div class="col-md-4">
        <div class="card shadow-sm mb-4">
          <div class="card-header bg-light">
            <h5 class="mb-0">Quick Links</h5>
          </div>
          <div class="list-group list-group-flush">
            <router-link to="/event" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
              Find Activities
              <i class="bi bi-chevron-right"></i>
            </router-link>
            <router-link to="/dashboard" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center">
              My Impact
              <i class="bi bi-chevron-right"></i>
            </router-link>
            <router-link to="/profile" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center active">
              Profile Page
              <i class="bi bi-chevron-right"></i>
            </router-link>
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
