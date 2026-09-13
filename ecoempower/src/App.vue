<script setup>
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useStore } from './services/store'
import { auth } from './services/firebase'
import { signOut } from 'firebase/auth'
import Toast from 'primevue/toast'

const store = useStore()
const router = useRouter()

const logout = async () => {
  try {
    await signOut(auth)
    store.setUser(null)
    store.setRole(null)
    router.push('/login')
  } catch (error) {
    console.error('Logout error:', error)
  }
}
</script>

<template>
  <Toast />
  <div class="container">
    <header
      class="d-flex flex-wrap align-items-center justify-content-center justify-content-md-between py-3 mb-4 border-bottom"
    >
      <router-link
        to="/"
        class="d-flex align-items-center col-md-3 mb-2 mb-md-0 text-dark text-decoration-none"
      >
        <img
          src="./assets/EcoEmpowerIcon.svg"
          alt="EcoEmpower Logo"
          width="40"
          height="40"
          class="me-2"
        />
        <span class="fs-4 fw-bold text-primary">EcoEmpower</span>
      </router-link>

      <ul class="nav nav-pills col-12 col-md-auto mb-2 justify-content-center mb-md-0">
        <li class="nav-item">
          <router-link to="/" class="nav-link" active-class="active" aria-current="page"
            >Home</router-link
          >
        </li>
        <li class="nav-item" v-if="store.state.user && store.state.userRole === 'user'">
          <router-link to="/dashboard" class="nav-link" active-class="active"
            >Dashboard</router-link
          >
        </li>
        <li class="nav-item" v-if="store.state.user">
          <router-link to="/profile" class="nav-link" active-class="active">Profile</router-link>
        </li>
        <li class="nav-item">
          <router-link to="/event" class="nav-link" active-class="active"
            >Find Activities</router-link
          >
        </li>
        <li class="nav-item" v-if="store.state.user && store.state.userRole === 'admin'">
          <router-link to="/admin" class="nav-link" active-class="active">Admin</router-link>
        </li>
      </ul>

      <div class="col-md-3 text-end">
        <template v-if="!store.state.user">
          <router-link to="/login" class="btn btn-outline-primary me-2">Login</router-link>
          <router-link to="/register" class="btn btn-primary me-2">Register</router-link>
        </template>
        <button v-else @click="logout" class="btn btn-outline-danger me-2">Logout</button>
      </div>
    </header>
  </div>

  <main>
    <RouterView />
  </main>
</template>

<style scoped></style>
