<template>
  <div class="container mt-5">
    <div class="row">
      <div class="col-12 col-md-8 col-lg-6 mx-auto">
        <h1 class="text-center mb-4">Firebase Sign In</h1>

        <form class="card card-body shadow-sm" @submit.prevent="signIn">
          <div class="mb-3">
            <label for="role" class="form-label">Sign in as</label>
            <select id="role" v-model="role" class="form-select" required>
              <option value="librarian">Librarian</option>
              <option value="member">Library member</option>
            </select>
          </div>

          <div class="mb-3">
            <label for="sign-in-email" class="form-label">Email</label>
            <input
              id="sign-in-email"
              v-model.trim="email"
              class="form-control"
              type="email"
              autocomplete="email"
              required
            />
          </div>

          <div class="mb-3">
            <label for="sign-in-password" class="form-label">Password</label>
            <input
              id="sign-in-password"
              v-model="password"
              class="form-control"
              type="password"
              autocomplete="current-password"
              required
            />
          </div>

          <div v-if="errorMessage" class="alert alert-danger" role="alert">
            {{ errorMessage }}
          </div>
          <div v-if="successMessage" class="alert alert-success" role="status">
            {{ successMessage }}
          </div>

          <button class="btn btn-primary" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../services/firebase'

const email = ref('')
const password = ref('')
const role = ref('librarian')
const errorMessage = ref('')
const successMessage = ref('')
const isSubmitting = ref(false)

const signIn = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  isSubmitting.value = true

  try {
    const credential = await signInWithEmailAndPassword(auth, email.value, password.value)
    console.log('Current user:', auth.currentUser)
    localStorage.setItem('library-role', role.value)
    successMessage.value = `Signed in as a ${role.value} (${credential.user.email}).`
    password.value = ''
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSubmitting.value = false
  }
}
</script>
