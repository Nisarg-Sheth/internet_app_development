<template>
  <div class="user-profile container mt-4">
    <h1 class="h2 mb-4">User Profile</h1>
    <div class="row">
      <!-- Profile Form -->
      <div class="col-12 col-sm-12 col-md-8 col-lg-8 col-xl-8 col-xxl-8 mb-4">
        <div class="card shadow-sm">
          <div class="card-header bg-white">
            <h5 class="mb-0">Personal Information</h5>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="name" class="form-label">Full Name</label>
                <input type="text" class="form-control" id="name" v-model="profileForm.name" @blur="() => validateName(true)" @input="() => validateName(false)" placeholder="John Doe">
                <div v-if="errors.name" class="text-danger mt-1 small">{{ errors.name }}</div>
              </div>
              <div class="mb-3">
                <label for="email" class="form-label">Email address</label>
                <input type="email" class="form-control" id="email" v-model="profileForm.email" @blur="() => validateEmail(true)" @input="() => validateEmail(false)" placeholder="john@example.com">
                <div v-if="errors.email" class="text-danger mt-1 small">{{ errors.email }}</div>
              </div>
              <div class="mb-3">
                <label for="bio" class="form-label">Bio</label>
                <textarea class="form-control" id="bio" rows="3" v-model="profileForm.bio" @blur="() => validateBio(true)" @input="() => validateBio(false)" placeholder="Tell us about your eco-journey..."></textarea>
                <div v-if="errors.bio" class="text-danger mt-1 small">{{ errors.bio }}</div>
              </div>
              <button type="submit" class="btn btn-primary">Save Changes</button>
            </form>
          </div>
        </div>
      </div>

      <!-- Quick Links Sidebar -->
      <div class="col-12 col-sm-12 col-md-4 col-lg-4 col-xl-4 col-xxl-4">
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
import { ref } from 'vue'

const profileForm = ref({
  name: '',
  email: '',
  bio: ''
})

const errors = ref({})

const validateName = (blur) => {
  if (blur || profileForm.value.name !== '') {
    if (profileForm.value.name.trim() === '') {
      errors.value.name = 'Name is required.'
    } else if (profileForm.value.name.length < 2) {
      errors.value.name = 'Name must be at least 2 characters long.'
    } else if (!/^[a-zA-Z\s]+$/.test(profileForm.value.name)) {
      errors.value.name = 'Name can only contain letters and spaces.'
    } else {
      errors.value.name = ''
    }
  }
}

const validateEmail = (blur) => {
  if (blur || profileForm.value.email !== '') {
    if (profileForm.value.email.trim() === '') {
      errors.value.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.value.email)) {
      errors.value.email = 'Please enter a valid email address.'
    } else {
      errors.value.email = ''
    }
  }
}

const validateBio = (blur) => {
  if (blur || profileForm.value.bio !== '') {
    if (profileForm.value.bio.length > 500) {
      errors.value.bio = 'Bio cannot exceed 500 characters.'
    } else {
      errors.value.bio = ''
    }
  }
}

const submitForm = () => {
  validateName(true)
  validateEmail(true)
  validateBio(true)
  
  if (!errors.value.name && !errors.value.email && !errors.value.bio) {
    console.log('Profile saved:', profileForm.value)
    alert('Profile saved successfully!')
  }
}
</script>

<style scoped>
</style>
