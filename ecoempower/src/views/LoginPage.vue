<template>
  <div class="login-page d-flex justify-content-center align-items-center">
    <div class="login-card shadow-lg animate-fade-in">
      <div class="card-body p-5">
        <div class="text-center mb-4">
          <h2 class="fw-bold mb-2 text-primary">Welcome Back</h2>
          <p class="text-muted">Please login to your account</p>
        </div>

        <form @submit.prevent="login">
          <div class="mb-4 form-floating">
            <input id="email" v-model="formData.email" type="email" class="form-control" placeholder="name@example.com" />
            <label for="email">Email address</label>
            <div v-if="errors.email" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.email }}</div>
          </div>
          
          <div class="mb-4">
            <div class="input-group">
              <div class="form-floating flex-grow-1">
                <input id="password" v-model="formData.password" :type="showPassword ? 'text' : 'password'" class="form-control rounded-end-0" placeholder="Password" />
                <label for="password">Password</label>
              </div>
              <button class="btn btn-outline-secondary border rounded-start-0 px-3 d-flex align-items-center" type="button" @click="showPassword = !showPassword">
                <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
            <div v-if="errors.password" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.password }}</div>
          </div>
          
          <button type="submit" class="btn btn-primary w-100 py-3 rounded-pill fw-bold hover-scale transition-all">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-else>Login</span>
          </button>
        </form>
        <div class="text-center mt-4">
          <small class="text-muted fs-6">Don't have an account? <router-link to="/register" class="text-decoration-none fw-bold text-primary hover-underline">Register here</router-link></small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signInWithEmailAndPassword, setPersistence, inMemoryPersistence } from 'firebase/auth'
import { db } from '../services/firebase'
import { useStore } from '../services/store'

const router = useRouter()
const store = useStore()
const auth = getAuth()

const loading = ref(false)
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
  if (loading.value) return
  if (!validateForm()) {
    alert('Please fill in all required fields correctly.')
    return
  }
  
  loading.value = true
  
  setPersistence(auth, inMemoryPersistence)
    .then(() => signInWithEmailAndPassword(auth, formData.value.email, formData.value.password))
    .then(async (userCredential) => {
      const user = userCredential.user
      
      // Since Firestore is hanging, use a hardcoded admin check or default to user
      let role = user.email === 'admin@ecoempower.com' ? 'admin' : 'user'
      
      store.setUser(user)
      store.setRole(role)
      
      if (role === 'admin') router.push('/admin')
      else router.push('/dashboard')
    })
    .catch((err) => {
      console.error(err)
      alert('Login Failed: ' + err.message)
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
.login-page {
  min-height: 80vh;
  background: radial-gradient(circle at 10% 20%, rgb(239, 246, 249) 0%, rgb(206, 239, 253) 90%);
  border-radius: 20px;
  margin-top: 20px;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 450px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hover-scale:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(13, 110, 253, 0.3);
}

.hover-underline:hover {
  text-decoration: underline !important;
}

.transition-all {
  transition: all 0.3s ease;
}

.animate-fade-in {
  animation: fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}

.animate-slide-down {
  animation: slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
