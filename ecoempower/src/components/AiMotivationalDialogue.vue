<template>
  <div
    class="ai-motivational-widget position-fixed start-0 bottom-0 m-3 z-3"
    style="max-width: 380px; width: calc(100vw - 32px);"
    role="region"
    aria-label="AI Eco-Anxiety Support Dialogue"
  >
    <!-- Collapsed Floating Trigger Bubble -->
    <button
      v-if="isCollapsed"
      type="button"
      class="btn btn-success rounded-pill shadow-lg py-2 px-3 d-flex align-items-center gap-2 border-2 border-white hover-scale"
      @click="isCollapsed = false"
      aria-expanded="false"
      aria-label="Open AI Eco-Anxiety Nudge"
      title="Click for a mindful eco-anxiety nudge"
    >
      <span class="ai-sparkle-icon">
        <i class="bi bi-heart-pulse-fill fs-5 text-warning"></i>
      </span>
      <span class="fw-bold small text-white">Mindful Eco Nudge</span>
      <span class="badge bg-white text-success rounded-pill small py-1 px-2" style="font-size: 0.65rem;">
        Gemini
      </span>
    </button>

    <!-- Expanded Floating Dialogue Card -->
    <div
      v-else
      class="card shadow-lg border-0 rounded-4 overflow-hidden animate-slide-up bg-white"
    >
      <!-- Header -->
      <div class="card-header bg-gradient-success text-white py-2 px-3 d-flex justify-content-between align-items-center">
        <div class="d-flex align-items-center gap-2">
          <div class="ai-badge-circle bg-white text-success d-flex align-items-center justify-content-center shadow-sm">
            <i class="bi bi-heart-pulse-fill"></i>
          </div>
          <div>
            <span class="fw-bold small d-block mb-0 lh-1">Eco-Anxiety Support</span>
            <small class="text-white-50" style="font-size: 0.72rem;">Mindful Gemini AI Grounding</small>
          </div>
        </div>

        <div class="d-flex align-items-center gap-1">
          <button
            type="button"
            class="btn btn-sm btn-icon-round text-white py-0 px-1"
            @click="isCollapsed = true"
            aria-label="Minimize dialogue"
            title="Minimize"
          >
            <i class="bi bi-dash-lg"></i>
          </button>
          <button
            type="button"
            class="btn btn-sm btn-icon-round text-white py-0 px-1"
            @click="isDismissed = true"
            aria-label="Dismiss dialogue"
            title="Close"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      <!-- Dialogue Body -->
      <div class="card-body p-3 bg-light">
        <!-- Nudge or Error Display Area -->
        <div class="speech-bubble bg-white p-3 rounded-3 shadow-sm border position-relative">
          <!-- Loading State -->
          <div v-if="isLoading" class="text-center py-3 text-muted">
            <div class="spinner-grow spinner-grow-sm text-success me-2" role="status"></div>
            <span class="small fst-italic">Tuning into mindful eco-support...</span>
          </div>

          <!-- Error State (Connection / Offline) -->
          <div v-else-if="errorMessage" class="text-center py-2" role="alert">
            <div class="mb-2">
              <i v-if="isNetworkOffline" class="bi bi-wifi-off text-warning fs-3"></i>
              <i v-else class="bi bi-exclamation-triangle-fill text-danger fs-3"></i>
            </div>
            <p class="mb-0 text-danger small fw-semibold">
              {{ errorMessage }}
            </p>
          </div>

          <!-- Live AI Gentle Urge State -->
          <div v-else aria-live="polite">
            <div class="d-flex align-items-start gap-2 mb-2">
              <i class="bi bi-flower1 text-success fs-5 mt-1 flex-shrink-0"></i>
              <p class="mb-0 text-dark small fw-medium urge-text">
                {{ urgeData.urge }}
              </p>
            </div>

            <div class="d-flex justify-content-between align-items-center flex-wrap pt-2 border-top">
              <span class="text-muted small" style="font-size: 0.78rem;">
                <i class="bi bi-heart me-1 text-success"></i>Be gentle with yourself
              </span>
              <span
                class="badge rounded-pill bg-success-subtle text-success-emphasis border border-success-subtle"
                style="font-size: 0.65rem;"
              >
                <i class="bi bi-stars me-1"></i>
                Gemini Live
              </span>
            </div>
          </div>
        </div>

        <!-- Quick Interaction Bar -->
        <div class="d-flex justify-content-between align-items-center mt-3 pt-1">
          <span class="text-muted small" style="font-size: 0.75rem;">
            <i class="bi bi-person-heart text-danger me-1"></i>
            {{ store.state.user?.displayName || 'Eco Hero' }}
          </span>

          <button
            type="button"
            class="btn btn-outline-success btn-sm rounded-pill px-3 py-1 shadow-sm d-flex align-items-center gap-1"
            @click="generateNudge"
            :disabled="isLoading || cooldownSeconds > 0"
            :aria-label="errorMessage ? 'Retry connecting to Gemini' : 'Get another mindful urge'"
          >
            <i class="bi bi-arrow-clockwise" :class="{ 'spin-animation': isLoading }"></i>
            <span class="small fw-semibold">
              {{ cooldownSeconds > 0 ? `Wait (${cooldownSeconds}s)` : (errorMessage ? 'Try Again' : 'New Nudge') }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from '../services/store'
import { fetchMotivationalQuote } from '../services/geminiService'

const route = useRoute()
const store = useStore()

const isCollapsed = ref(false)
const isDismissed = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const cooldownSeconds = ref(0)
let cooldownTimer = null

const urgeData = ref({
  urge: '',
  model: 'gemini-flash-latest',
  isAi: true
})

const isNetworkOffline = computed(() => {
  return typeof navigator !== 'undefined' && navigator.onLine === false
})

const startCooldown = (seconds = 3) => {
  cooldownSeconds.value = seconds
  clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    cooldownSeconds.value--
    if (cooldownSeconds.value <= 0) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

const generateNudge = async () => {
  // If user is offline, immediately show connection error without falling back to pre-written quotes
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    errorMessage.value = 'could not connect, check your internet connection'
    return
  }

  if (cooldownSeconds.value > 0) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const context = route.path.includes('profile')
      ? 'profile'
      : (route.path.includes('dashboard') ? 'dashboard' : 'wellness')
    const result = await fetchMotivationalQuote(context)
    urgeData.value = result
    errorMessage.value = ''
    startCooldown(3)
  } catch (err) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      errorMessage.value = 'could not connect, check your internet connection'
    } else if (err.message && err.message.includes('internet')) {
      errorMessage.value = 'could not connect, check your internet connection'
    } else {
      errorMessage.value = 'Error: could not connect, try again later'
    }
    console.warn('AI eco-anxiety nudge notice:', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleOnlineEvent = () => {
  if (errorMessage.value) {
    generateNudge()
  }
}

const handleOfflineEvent = () => {
  errorMessage.value = 'could not connect, check your internet connection'
}

onMounted(() => {
  window.addEventListener('online', handleOnlineEvent)
  window.addEventListener('offline', handleOfflineEvent)
  generateNudge()
})

onUnmounted(() => {
  window.removeEventListener('online', handleOnlineEvent)
  window.removeEventListener('offline', handleOfflineEvent)
  if (cooldownTimer) clearInterval(cooldownTimer)
})

// Update quote context when navigating between profile and dashboard
watch(() => route.path, (newPath) => {
  if (newPath === '/profile' || newPath === '/dashboard') {
    generateNudge()
  }
})
</script>

<style scoped>
.ai-motivational-widget {
  max-width: 360px;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.bg-gradient-success {
  background: linear-gradient(135deg, #198754 0%, #0d6efd 100%) !important;
}

.ai-badge-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-size: 0.85rem;
}

.btn-icon-round {
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  transition: background 0.15s ease;
}

.btn-icon-round:hover {
  background: rgba(255, 255, 255, 0.35);
}

.urge-text {
  line-height: 1.5;
  font-size: 0.88rem;
}

.hover-scale {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.hover-scale:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15) !important;
}

.spin-animation {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.animate-slide-up {
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
