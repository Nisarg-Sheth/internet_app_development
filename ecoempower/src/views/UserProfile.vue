<template>
  <div class="user-profile container mt-5">
    <h1>User Profile</h1>
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">Personal Information</h5>
        <form>
          <div class="mb-3">
            <label for="name" class="form-label">Full Name</label>
            <input type="text" class="form-control" id="name" placeholder="John Doe">
          </div>
          <div class="mb-3">
            <label for="email" class="form-label">Email address</label>
            <input type="email" class="form-control" id="email" placeholder="john@example.com">
          </div>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </form>
      </div>
    </div>

    <div class="mt-4">
      <h3>Quick Links</h3>
      <ul class="list-group">
        <li class="list-group-item">
          <router-link to="/event">Find Activities</router-link>
        </li>
        <li class="list-group-item">
          <router-link to="/dashboard">My Impact</router-link>
        </li>
        <li class="list-group-item">
          <router-link to="/profile">Profile Page</router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style>
