<template>
  <div class="login-page d-flex justify-content-center align-items-center" style="min-height: 70vh;">
    <div class="card shadow" style="width: 100%; max-width: 400px;">
      <div class="card-body p-4">
        <h2 class="card-title text-center mb-4">Login</h2>
        
        <div v-if="authError" class="alert alert-danger mb-3">{{ authError }}</div>

        <form @submit.prevent="login">
          <div class="mb-3">
            <label for="email" class="form-label">Email</label>
            <input id="email" v-model="formData.email" type="email" class="form-control" placeholder="Enter email" />
            <div v-if="errors.email" class="text-danger mt-1 small">{{ errors.email }}</div>
          </div>
          
          <div class="mb-4">
            <label for="password" class="form-label">Password</label>
            <div class="input-group">
              <input id="password" v-model="formData.password" :type="showPassword ? 'text' : 'password'" class="form-control" placeholder="Enter password" />
              <button class="btn btn-outline-secondary" type="button" @click="showPassword = !showPassword">
                <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
            <div v-if="errors.password" class="text-danger mt-1 small">{{ errors.password }}</div>
          </div>
          
          <button type="submit" class="btn btn-primary w-100" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Login
          </button>
        </form>
        <div class="text-center mt-3">
          <small class="text-muted">Don't have an account? <router-link to="/register">Register here</router-link></small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useStore } from '../services/store'

const router = useRouter()
const store = useStore()
const auth = getAuth()

const loading = ref(false)
const authError = ref('')
const showPassword = ref(false)

const formData = ref({
  email: '',
  password: ''
})

const errors = ref({})

const validateForm = () => {
  errors.value = {}
  let isValid = true

  if (formData.value.email.trim() === '') {
    errors.value.email = 'Email is required.'
    isValid = false
  }

  if (!formData.value.password) {
    errors.value.password = 'Password is required.'
    isValid = false
  }

  return isValid
}

const login = () => {
  if (!validateForm()) return
  
  loading.value = true
  authError.value = ''
  
  signInWithEmailAndPassword(auth, formData.value.email, formData.value.password)
    .then(async (userCredential) => {
      const user = userCredential.user
      let role = 'user'
      
      try {
        const getDocPromise = getDoc(doc(db, 'users', user.uid))
        const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
        const docSnap = await Promise.race([getDocPromise, timeoutPromise])
        
        if (docSnap.exists()) {
          role = docSnap.data().role
        }
      } catch (e) {
        console.error("Could not fetch role from Firestore, defaulting to user:", e)
      }
      
      store.setUser(user)
      store.setRole(role)
      
      if (role === 'admin') router.push('/admin')
      else router.push('/dashboard')
    })
    .catch((err) => {
      console.error(err)
      authError.value = err.message
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
</style>
