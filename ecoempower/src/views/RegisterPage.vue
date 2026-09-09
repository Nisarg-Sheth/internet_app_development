<template>
  <div class="register-page d-flex justify-content-center align-items-center" style="min-height: 70vh;">
    <div class="card shadow" style="width: 100%; max-width: 400px;">
      <div class="card-body p-4">
        <h2 class="card-title text-center mb-4">Create an Account</h2>
        
        <div v-if="authError" class="alert alert-danger mb-3">{{ authError }}</div>

        <form @submit.prevent="register">
          <div class="mb-3">
            <label class="form-label">Email</label>
            <input type="text" placeholder="Email" v-model="email" class="form-control" />
            <div v-if="errors.email" class="text-danger mt-1 small">{{ errors.email }}</div>
          </div>
          
          <div class="mb-3">
            <label class="form-label">Password</label>
            <div class="input-group">
              <input :type="showPassword ? 'text' : 'password'" placeholder="Password" v-model="password" class="form-control" />
              <button class="btn btn-outline-secondary" type="button" @click="showPassword = !showPassword">
                <i class="bi" :class="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
            <div v-if="errors.password" class="text-danger mt-1 small">{{ errors.password }}</div>
          </div>
          
          <div class="mb-3">
            <label class="form-label">Confirm Password</label>
            <div class="input-group">
              <input :type="showPassword ? 'text' : 'password'" placeholder="Confirm Password" v-model="confirmPassword" class="form-control" />
            </div>
            <div v-if="errors.confirmPassword" class="text-danger mt-1 small">{{ errors.confirmPassword }}</div>
          </div>
          
          <div class="mb-4">
            <label class="form-label">Role</label>
            <select v-model="role" class="form-select">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button type="submit" class="btn btn-primary w-100" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            Save to Firebase
          </button>
        </form>
        
        <div class="text-center mt-3">
          <small class="text-muted">Already have an account? <router-link to="/login">Login here</router-link></small>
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

const email = ref("")
const password = ref("")
const confirmPassword = ref("")
const role = ref("user")

const showPassword = ref(false)
const loading = ref(false)
const authError = ref("")
const errors = ref({})

const router = useRouter()
const auth = getAuth()
const store = useStore()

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
  if (!validateForm()) return
  
  loading.value = true
  authError.value = ""

  createUserWithEmailAndPassword(auth, email.value, password.value)
    .then((data) => {
      console.log("Firebase Register Successful!")
      
      const user = data.user
      // Save role to firestore asynchronously
      setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: role.value
      }).catch(err => {
        console.error("Firestore write failed:", err)
      })

      // The image shows routing to FireLogin after register.
      // Firebase automatically signs in the user upon registration, so we sign them out to force login,
      // or we can just route them to login. 
      signOut(auth).then(() => {
        store.setUser(null)
        store.setRole(null)
        router.push("/login")
      })
    })
    .catch((error) => {
      console.log(error.code)
      authError.value = error.message
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<style scoped>
</style>
