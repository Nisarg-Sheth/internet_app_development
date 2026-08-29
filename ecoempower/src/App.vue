<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="container">
    <header class="d-flex flex-wrap align-items-center justify-content-center justify-content-md-between py-3 mb-4 border-bottom">
      <router-link to="/" class="d-flex align-items-center col-md-3 mb-2 mb-md-0 text-dark text-decoration-none">
        <img src="./assets/EcoEmpowerIcon.svg" alt="EcoEmpower Logo" width="40" height="40" class="me-2">
        <span class="fs-4 fw-bold text-primary">EcoEmpower</span>
      </router-link>

      <ul class="nav nav-pills col-12 col-md-auto mb-2 justify-content-center mb-md-0">
        <li class="nav-item">
          <router-link to="/" class="nav-link" active-class="active" aria-current="page">Home</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/dashboard" class="nav-link" active-class="active">Dashboard</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/profile" class="nav-link" active-class="active">Profile</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/event" class="nav-link" active-class="active">Find Activities</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/admin" class="nav-link" active-class="active">Admin</router-link>
        </li>
      </ul>
      
      <div class="col-md-3 text-end">
        <router-link to="/login" class="btn btn-outline-primary me-2">Login</router-link>
      </div>
    </header>
  </div>

  <main>
    <RouterView />
  </main>
</template>

<style scoped>
</style>
