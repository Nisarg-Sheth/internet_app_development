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
            <input
              id="email"
              v-model="formData.email"
              type="email"
              class="form-control"
              placeholder="name@example.com"
            />
            <label for="email">Email address</label>
          </div>

          <div class="mb-4 form-floating">
            <input
              id="password"
              v-model="formData.password"
              type="password"
              class="form-control"
              placeholder="Password"
            />
            <label for="password">Password</label>
          </div>

          <button
            type="submit"
            class="btn btn-primary w-100 py-3 rounded-pill fw-bold hover-scale transition-all"
          >
            <span
              v-if="loading"
              class="spinner-border spinner-border-sm me-2"
              role="status"
              aria-hidden="true"
            ></span>
            <span v-else>Login</span>
          </button>

          <div v-if="loginError" class="text-center text-danger mt-3 fw-medium animate-slide-down" role="alert" aria-live="polite">
            {{ loginError }}
          </div>
        </form>

        <div class="text-center mt-4">
          <small class="text-muted fs-6"
            >Don't have an account?
            <router-link
              to="/register"
              class="text-decoration-none fw-bold text-primary hover-underline"
              >Register here</router-link
            ></small
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  getAuth,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useStore } from '../services/store'

const router = useRouter()
const store = useStore()
const auth = getAuth()

const loading = ref(false)
const loginError = ref('')

const formData = ref({
  email: '',
  password: '',
})

const login = async () => {
  if (loading.value) return

  loginError.value = ''
  loading.value = true

  try {
    const userCredential = await signInWithEmailAndPassword(auth, formData.value.email, formData.value.password)
    const user = userCredential.user
    let role = 'user'

    try {
      const docSnap = await getDoc(doc(db, 'users', user.uid))
      if (docSnap.exists()) {
        role = docSnap.data().role || 'user'
      } else {
        // Self-heal: If this user document doesn't exist yet in Firestore, create it
        const inferredRole = (user.email === 'admin@ecoempower.com' || user.email.toLowerCase().includes('admin')) ? 'admin' : 'user'
        role = inferredRole
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          role: inferredRole,
          createdAt: new Date().toISOString()
        })
      }
    } catch (e) {
      console.warn('Role lookup warning:', e.message)
      if (user.email === 'admin@ecoempower.com' || user.email.toLowerCase().includes('admin')) {
        role = 'admin'
      }
    }

    store.setUser(user)
    store.setRole(role)

    if (role === 'admin') {
      if (store.seedActivitiesIfEmpty) {
        store.seedActivitiesIfEmpty().catch(err => console.warn('Admin seed notice:', err))
      }
      router.push('/admin')
    } else {
      router.push('/dashboard')
    }
  } catch (err) {
    console.error('Login error:', err)
    loginError.value = 'Incorrect password or username: ' + (err.message || '')
  } finally {
    loading.value = false
  }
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
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Fix browser autofill turning inputs grey */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 30px white inset !important;
  -webkit-text-fill-color: #212529 !important;
}
</style>
