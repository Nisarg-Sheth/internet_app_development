<template>
  <div class="login-page d-flex justify-content-center align-items-center" style="min-height: 70vh;">
    <div class="card shadow" style="width: 100%; max-width: 400px;">
      <div class="card-body p-4">
        <h2 class="card-title text-center mb-4">Login</h2>
        <form @submit.prevent="submitForm">
          <div class="mb-3">
            <label for="username" class="form-label">Username</label>
            <input id="username" v-model="formData.username" type="text" class="form-control" @blur="() => validateUsername(true)" @input="() => validateUsername(false)" placeholder="Enter username" />
            <div v-if="errors.username" class="text-danger mt-1 small">{{ errors.username }}</div>
          </div>
          <div class="mb-4">
            <label for="password" class="form-label">Password</label>
            <input id="password" v-model="formData.password" type="password" class="form-control" @blur="() => validatePassword(true)" @input="() => validatePassword(false)" placeholder="Enter password" />
            <div v-if="errors.password" class="text-danger mt-1 small">{{ errors.password }}</div>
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

const errors = ref({})

const validateUsername = (blur) => {
  if (blur || formData.value.username !== '') {
    if (formData.value.username.trim() === '') {
      errors.value.username = 'Username is required.'
    } else if (formData.value.username.length < 4) {
      errors.value.username = 'Username must be at least 4 characters long.'
    } else if (!/^[a-zA-Z0-9]+$/.test(formData.value.username)) {
      errors.value.username = 'Username must contain only alphanumeric characters.'
    } else {
      errors.value.username = ''
    }
  }
}

const validatePassword = (blur) => {
  if (blur || formData.value.password !== '') {
    const pwd = formData.value.password
    if (!pwd) {
      errors.value.password = 'Password is required.'
    } else {
      const minLength = 8
      const hasUppercase = /[A-Z]/.test(pwd)
      const hasLowercase = /[a-z]/.test(pwd)
      const hasNumber = /\d/.test(pwd)
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(pwd)
      
      if (pwd.length < minLength) {
        errors.value.password = 'Password must be at least 8 characters long.'
      } else if (!hasUppercase) {
        errors.value.password = 'Password must contain at least one uppercase letter.'
      } else if (!hasLowercase) {
        errors.value.password = 'Password must contain at least one lowercase letter.'
      } else if (!hasNumber) {
        errors.value.password = 'Password must contain at least one number.'
      } else if (!hasSpecialChar) {
        errors.value.password = 'Password must contain at least one special character.'
      } else {
        errors.value.password = ''
      }
    }
  }
}

const submitForm = () => {
  validateUsername(true)
  validatePassword(true)
  
  if (!errors.value.username && !errors.value.password) {
    console.log('Login form submitted', formData.value)
    alert('Login successful!')
  }
}
</script>

<style scoped>
</style>
