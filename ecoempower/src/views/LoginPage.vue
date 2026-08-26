<template>
  <div class="login-page d-flex justify-content-center align-items-center" style="min-height: 70vh;">
    <div class="card shadow" style="width: 100%; max-width: 400px;">
      <div class="card-body p-4">
        <h2 class="card-title text-center mb-4">Login</h2>
        <form @submit.prevent="handleLogin">
          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input id="username" v-model="formData.username" type="text" class="form-control" placeholder="Enter username" />
          </div>
          <div class="mb-4">
            <label for="password" class="form-label">Password</label>
            <input id="password" v-model="formData.password" type="password" class="form-control" placeholder="Enter password" />
          </div>
          <button type="submit" class="btn btn-primary w-100">Submit</button>
        </form>
        <div class="text-center mt-3">
          <small class="text-muted">Don't have an account? <a href="#">Register here</a></small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const formData = ref({
  username: '',
  password: ''
})

const handleLogin = () => {
  console.log('Login form submitted', formData.value)
}
</script>

<style scoped>
/* Styling will be added in Phase 2 */
</style>
