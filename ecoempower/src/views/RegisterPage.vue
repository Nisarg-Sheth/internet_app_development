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
            <input id="email" type="email" placeholder="name@example.com" v-model="email" @blur="() => validateEmail(true)" @input="() => validateEmail(false)" class="form-control" />
            <label for="email">Email address</label>
            <div v-if="errors.email" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.email }}</div>
          </div>
          
          <div class="mb-3 form-floating">
            <input id="password" type="password" placeholder="Password" v-model="password" @blur="() => validatePassword(true)" @input="() => validatePassword(false)" class="form-control" />
            <label for="password">Password</label>
            <div v-if="errors.password" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.password }}</div>
          </div>
          
          <div class="mb-3 form-floating">
            <input id="confirmPassword" type="password" placeholder="Confirm Password" v-model="confirmPassword" @blur="() => validateConfirmPassword(true)" @input="() => validateConfirmPassword(false)" class="form-control" />
            <label for="confirmPassword">Confirm Password</label>
            <div v-if="errors.confirmPassword" class="text-danger mt-1 small animate-slide-down"><i class="bi bi-exclamation-circle me-1"></i>{{ errors.confirmPassword }}</div>
          </div>
          
          <div class="mb-4 form-floating">
            <select id="role" v-model="role" class="form-select">
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <label for="role">Account Role</label>
          </div>

          <button type="submit" class="btn btn-primary w-100 py-3 rounded-pill fw-bold hover-scale transition-all">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
            <span v-else>Register</span>
          </button>
          
          <div v-if="registerError" class="text-center text-danger mt-3 fw-medium animate-slide-down" role="alert" aria-live="polite">
            {{ registerError }}
          </div>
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
import { getAuth, createUserWithEmailAndPassword, signOut, setPersistence, inMemoryPersistence } from "firebase/auth"
import { useRouter } from "vue-router"
import { doc, setDoc } from "firebase/firestore"
import { db } from "../services/firebase"
import { useStore } from "../services/store"

const email = ref("")
const password = ref("")
const confirmPassword = ref("")
const role = ref("user")

const loading = ref(false)
const registerError = ref('')
const errors = ref({})

const router = useRouter()
const auth = getAuth()
const store = useStore()

const validateEmail = (blur) => {
  if (blur || email.value !== '') {
    if (!email.value || email.value.trim() === '') {
      errors.value.email = "Email is required."
    } else {
      errors.value.email = ''
    }
  }
}

const validatePassword = (blur) => {
  if (blur || password.value !== '') {
    const pwd = password.value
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

const validateConfirmPassword = (blur) => {
  if (blur || confirmPassword.value !== '') {
    if (password.value !== confirmPassword.value) {
      errors.value.confirmPassword = "Passwords do not match."
    } else {
      errors.value.confirmPassword = ''
    }
  }
}

const validateForm = () => {
  validateEmail(true)
  validatePassword(true)
  validateConfirmPassword(true)

  return !errors.value.email && !errors.value.password && !errors.value.confirmPassword
}

const register = () => {
  if (loading.value) return
  
  registerError.value = ''
  
  if (!validateForm()) {
    registerError.value = 'Please fix the errors before submitting.'
    return
  }
  
  loading.value = true

  setPersistence(auth, inMemoryPersistence)
    .then(() => createUserWithEmailAndPassword(auth, email.value, password.value))
    .then((data) => {
      const user = data.user
      
      setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: role.value
      }).catch(err => {
        console.error("Firestore write failed:", err)
      })

      signOut(auth).then(() => {
        store.setUser(null)
        store.setRole(null)
        router.push("/login")
      })
    })
    .catch((error) => {
      console.log(error.code)
      registerError.value = 'Registration Failed: ' + error.message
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

/* Fix browser autofill turning inputs grey */
input:-webkit-autofill,
input:-webkit-autofill:hover, 
input:-webkit-autofill:focus, 
input:-webkit-autofill:active{
  -webkit-box-shadow: 0 0 0 30px white inset !important;
  -webkit-text-fill-color: #212529 !important;
}
</style>
