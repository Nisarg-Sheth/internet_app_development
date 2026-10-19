<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView, useRouter, useRoute } from 'vue-router'
import { useStore } from './services/store'
import { auth } from './services/firebase'
import { signOut } from 'firebase/auth'
import AiMotivationalDialogue from './components/AiMotivationalDialogue.vue'

const store = useStore()
const router = useRouter()
const route = useRoute()
const isSyncing = ref(false)
const syncErrorMessage = ref('')

// Method to control header visibility (e.g. hide header on API data endpoints or CountAPI)
const showHeader = () => {
  if (route.name === 'CountAPI' || route.name === 'ApiEvents' || route.name === 'ApiEvent' || route.name === 'ApiImpact') {
    return false
  }
  if (route.path === '/api/events' || route.path === '/api/event' || route.path === '/api/impact' || route.path === '/count') {
    return false
  }
  if (route.meta?.hideHeader) {
    return false
  }
  return true
}

// Offline Status Indicator (Automatic real-time network connectivity detection)
const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true)
const effectiveOnline = computed(() => isOnline.value)
const offlineQueueCount = computed(() => store.state.offlineQueue?.length || 0)

const updateOnlineStatus = async () => {
  isOnline.value = typeof navigator !== 'undefined' ? navigator.onLine : true
  store.setOnlineStatus(isOnline.value)
  if (isOnline.value && store.state.offlineQueue?.length > 0) {
    isSyncing.value = true
    syncErrorMessage.value = ''
    try {
      await store.syncOfflineQueue()
    } catch (err) {
      syncErrorMessage.value = err.message || 'Offline queue synchronization failed.'
    } finally {
      isSyncing.value = false
    }
  }
}

const handleRetrySync = async () => {
  isSyncing.value = true
  syncErrorMessage.value = ''
  try {
    await store.syncOfflineQueue()
  } catch (err) {
    syncErrorMessage.value = err.message || 'Offline queue synchronization failed.'
  } finally {
    isSyncing.value = false
  }
}

// Active Network Probe (Auto-detects when network connection is connected or disconnected)
let probeIntervalId = null

const probeInternet = async () => {
  // 1. Browser OS check
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    if (isOnline.value) {
      isOnline.value = false
      store.setOnlineStatus(false)
    }
    return
  }

  // 2. Active network probe to the internet (Google 204 endpoint)
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 2000)
    await fetch('https://www.gstatic.com/generate_204?_t=' + Date.now(), {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
      signal: controller.signal
    })
    clearTimeout(timeoutId)

    if (!isOnline.value) {
      isOnline.value = true
      store.setOnlineStatus(true)
      updateOnlineStatus()
    }
  } catch (err) {
    // Turning off network connection causes this external fetch to immediately fail
    if (isOnline.value) {
      isOnline.value = false
      store.setOnlineStatus(false)
    }
  }
}

onMounted(() => {
  window.addEventListener('online', probeInternet)
  window.addEventListener('offline', probeInternet)
  window.addEventListener('focus', probeInternet)
  // Probe every 2.5 seconds to auto-detect Wi-Fi status changes
  probeIntervalId = setInterval(probeInternet, 2500)
  probeInternet()
})

onUnmounted(() => {
  window.removeEventListener('online', probeInternet)
  window.removeEventListener('offline', probeInternet)
  window.removeEventListener('focus', probeInternet)
  if (probeIntervalId) clearInterval(probeIntervalId)
})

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
  <!-- WCAG 2.1 AA Skip Link -->
  <a href="#main-content" class="skip-to-content">Skip to main content</a>

  <!-- Real-time Offline Warning Banner -->
  <div
    v-if="!effectiveOnline"
    class="alert alert-warning py-2 mb-0 text-center rounded-0 border-bottom border-warning d-flex align-items-center justify-content-center gap-2 small flex-wrap"
    role="status"
    aria-live="polite"
  >
    <i class="bi bi-wifi-off fs-6" aria-hidden="true"></i>
    <span>
      <strong>Offline Mode Active:</strong>
      You are currently working offline. Cached activities remain accessible, and new bookings will be saved locally in Local Storage.
    </span>
    <span v-if="offlineQueueCount > 0" class="badge bg-danger text-white">
      {{ offlineQueueCount }} offline booking(s) queued
    </span>
    <button
      v-if="offlineQueueCount > 0"
      class="btn btn-sm btn-dark py-0 px-2 rounded-pill ms-1"
      @click="handleRetrySync"
      :disabled="isSyncing"
    >
      {{ isSyncing ? 'Syncing...' : 'Sync Cloud' }}
    </button>
  </div>

  <!-- Sync Failure Notification Banner -->
  <div
    v-if="syncErrorMessage"
    class="alert alert-danger py-2 mb-0 text-center rounded-0 border-bottom border-danger d-flex align-items-center justify-content-center gap-2 small flex-wrap"
    role="alert"
  >
    <i class="bi bi-exclamation-octagon-fill fs-6 text-danger" aria-hidden="true"></i>
    <span><strong>Sync Error:</strong> {{ syncErrorMessage }}</span>
    <button
      class="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill ms-2"
      @click="handleRetrySync"
      :disabled="isSyncing"
    >
      {{ isSyncing ? 'Retrying...' : 'Retry Cloud Sync' }}
    </button>
    <button
      type="button"
      class="btn-close ms-2"
      style="font-size: 0.65rem;"
      @click="syncErrorMessage = ''"
      aria-label="Dismiss error"
    ></button>
  </div>

  <div class="container" v-if="showHeader()">
    <header
      class="d-flex flex-wrap align-items-center justify-content-center justify-content-md-between py-3 mb-4 border-bottom"
      role="banner"
    >
      <router-link
        to="/"
        class="d-flex align-items-center col-md-3 mb-2 mb-md-0 text-dark text-decoration-none"
        aria-label="EcoEmpower Home"
      >
        <img
          src="./assets/EcoEmpowerIcon.svg"
          alt="EcoEmpower Logo"
          width="40"
          height="40"
          class="me-2"
        />
        <span class="fs-4 fw-bold text-success">EcoEmpower</span>
      </router-link>

      <nav aria-label="Main Navigation">
        <ul class="nav nav-pills col-12 col-md-auto mb-2 justify-content-center mb-md-0">
          <li class="nav-item">
            <router-link to="/" class="nav-link" active-class="active" aria-current="page">Home</router-link>
          </li>
          <li class="nav-item">
            <router-link to="/event" class="nav-link" active-class="active">Find Activities</router-link>
          </li>
          <li class="nav-item" v-if="store.state.user">
            <router-link to="/map" class="nav-link" active-class="active">
              <i class="bi bi-geo-alt-fill me-1" aria-hidden="true"></i>Map
            </router-link>
          </li>
          <li class="nav-item" v-if="store.state.user && store.state.userRole === 'user'">
            <router-link to="/dashboard" class="nav-link" active-class="active">Dashboard</router-link>
          </li>
          <li class="nav-item" v-if="store.state.user && store.state.userRole === 'admin'">
            <router-link to="/admin" class="nav-link" active-class="active">Admin</router-link>
          </li>
          <li class="nav-item">
            <router-link to="/api" class="nav-link" active-class="active">API</router-link>
          </li>
        </ul>
      </nav>

      <div class="col-md-3 text-end d-flex align-items-center justify-content-end gap-2">
        <!-- Online / Offline Status Badge (Auto-detected) -->
        <div
          class="badge d-flex align-items-center gap-1 text-nowrap rounded-pill py-1 px-2 border"
          :class="effectiveOnline ? 'bg-success-subtle text-success-emphasis border-success-subtle' : 'bg-warning-subtle text-dark border-warning'"
          :title="effectiveOnline ? 'Network status: Online' : 'Network status: Offline (Auto-detected)'"
          role="status"
          aria-live="polite"
        >
          <span class="status-indicator-dot" :class="effectiveOnline ? 'bg-success' : 'bg-danger'"></span>
          <span class="small fw-semibold" :style="effectiveOnline ? 'color: #0f5132 !important;' : 'color: #212529 !important;'">
            {{ effectiveOnline ? 'Online' : 'Offline' }}
          </span>
          <span v-if="offlineQueueCount > 0" class="badge bg-danger rounded-pill" style="font-size: 0.65rem;" title="Pending offline bookings">
            {{ offlineQueueCount }} queued
          </span>
        </div>

        <template v-if="!store.state.user">
          <router-link to="/login" class="btn btn-outline-primary btn-sm">Login</router-link>
          <router-link to="/register" class="btn btn-primary btn-sm">Register</router-link>
        </template>
        <template v-else>
          <div class="d-none d-lg-block text-center me-1">
            <div class="small fw-bold text-truncate" style="max-width: 140px;">
              {{ store.state.user.displayName || store.state.user.email }}
            </div>
            <span class="badge bg-secondary-subtle text-secondary border small">
              {{ store.state.userRole || 'user' }}
            </span>
          </div>
          <button @click="logout" class="btn btn-outline-danger btn-sm" aria-label="Sign out of account">
            Logout
          </button>
        </template>
      </div>
    </header>
  </div>

  <main id="main-content" tabindex="-1" role="main">
    <RouterView :key="$route.fullPath" />
  </main>

  <!-- Accessible Footer -->
  <footer v-if="showHeader()" class="bg-white border-top py-4 mt-5" role="contentinfo">
    <div class="container text-center text-muted small">
      <div class="d-flex justify-content-center align-items-center gap-3 mb-2 flex-wrap">
        <router-link to="/" class="text-decoration-none text-muted">Home</router-link>
        <span>•</span>
        <router-link to="/event" class="text-decoration-none text-muted">Activities</router-link>
        <span>•</span>
        <router-link to="/map" class="text-decoration-none text-muted">Map</router-link>
        <span>•</span>
        <router-link to="/api" class="text-decoration-none text-muted">API</router-link>
        <span>•</span>
        <router-link to="/login" class="text-decoration-none text-muted">Log In</router-link>
      </div>
      <p class="mb-1">
        🌿 <strong>EcoEmpower</strong> — Empowering youth climate action through localized peer circles and community volunteering.
      </p>
      <p class="text-secondary mb-0" style="font-size: 0.8rem;">
        © 2026 EcoEmpower. All rights reserved.
      </p>
    </div>
  </footer>

  <!-- Floating AI Motivational Quote Dialogue (Global for Logged-In Users) -->
  <AiMotivationalDialogue v-if="store.state.user && showHeader()" />
</template>

<style scoped>
.nav-link {
  color: #495057;
  font-weight: 500;
}
.nav-link.active {
  background-color: #198754 !important;
  color: #fff !important;
}
.status-indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
</style>
