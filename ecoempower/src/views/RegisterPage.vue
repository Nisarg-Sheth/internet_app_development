<template>
  <div class="register-page d-flex justify-content-center align-items-center">
    <div class="register-card shadow-lg animate-fade-in">
      <div class="card-body p-5">
        <div class="text-center mb-4">
          <h2 class="fw-bold mb-2 text-primary">Create an Account</h2>
          <p class="text-muted">Join EcoEmpower today</p>
        </div>

        <form @submit.prevent="register">
          <div class="mb-3 form-floating">
            <input id="email" type="email" placeholder="name@example.com" v-model="email" class="form-control" />
            <label for="email">Email address</label>
            <div v-if="errors.email" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.email }}</div>
          </div>
          
          <div class="mb-3">
            <div class="input-group">
              <div class="form-floating flex-grow-1">
                <input id="password" :type="showPassword ? 'text' : 'password'" placeholder="Password" v-model="password" class="form-control rounded-end-0" />
                <label for="password">Password</label>
              </div>
              <button class="btn btn-outline-secondary border rounded-start-0 px-3 d-flex align-items-center" type="button" @click="showPassword = !showPassword">
                <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
            <div v-if="errors.password" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.password }}</div>
          </div>
          
          <div class="mb-3">
            <div class="input-group">
              <div class="form-floating flex-grow-1">
                <input id="confirmPassword" :type="showPassword ? 'text' : 'password'" placeholder="Confirm Password" v-model="confirmPassword" class="form-control rounded-end-0" />
                <label for="confirmPassword">Confirm Password</label>
              </div>
            </div>
            <div v-if="errors.confirmPassword" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.confirmPassword }}</div>
          </div>
          
          <div class="mb-4 form-floating">
            <select id="role" v-model="role" class="form-select">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <label for="role">Account Role</label>
          </div>

          <button type="submit" class="btn btn-primary w-100 py-3 rounded-pill fw-bold hover-scale transition-all" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-else>Register</span>
          </button>
        </form>
        
        <div class="text-center mt-4">
          <small class="text-muted fs-6">Already have an account? <router-link to="/login" class="text-decoration-none fw-bold text-primary hover-underline">Login here</router-link></small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue"
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth"
import { useRouter } from "vue-router"
import { doc, setDoc } from "firebase/firestore"
import { db } from "../services/firebase"
import { useStore } from "../services/store"
import { useToast } from "primevue/usetoast"

const email = ref("")
const password = ref("")
const confirmPassword = ref("")
const role = ref("user")

const showPassword = ref(false)
const loading = ref(false)
const errors = ref({})

const router = useRouter()
const auth = getAuth()
const store = useStore()
const toast = useToast()

const validateForm = () => {
  errors.value = {}
  let isValid = true

  if (!email.value || email.value.trim() === '') {
    errors.value.email = "Email is required."
    isValid = false
  }
  
  if (!password.value || password.value.length < 6) {
    errors.value.password = "Password must be at least 6 characters long."
    isValid = false
  }

  if (password.value !== confirmPassword.value) {
    errors.value.confirmPassword = "Passwords do not match."
    isValid = false
  }

  return isValid
}

const register = () => {
  if (!validateForm()) {
    toast.add({ severity: 'warn', summary: 'Validation Error', detail: 'Please fix the errors before submitting.', life: 3000 })
    return
  }
  
  loading.value = true

  createUserWithEmailAndPassword(auth, email.value, password.value)
    .then((data) => {
      const user = data.user
      // Save role to firestore asynchronously
      setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: role.value
      }).catch(err => {
        console.error("Firestore write failed:", err)
      })
      
      toast.add({ severity: 'success', summary: 'Registration Successful', detail: 'Your account has been created. Please log in.', life: 4000 })

      signOut(auth).then(() => {
        store.setUser(null)
        store.setRole(null)
        router.push("/login")
      })
    })
    .catch((error) => {
      console.log(error.code)
      toast.add({ severity: 'error', summary: 'Registration Failed', detail: error.message, life: 5000 })
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
.register-page {
  min-height: 80vh;
  background: radial-gradient(circle at 90% 80%, rgb(239, 246, 249) 0%, rgb(206, 239, 253) 90%);
  border-radius: 20px;
  margin-top: 20px;
  padding: 20px;
}

.register-card {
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
