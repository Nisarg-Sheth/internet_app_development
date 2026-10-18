<template>
  <div
    class="ai-motivational-widget position-fixed start-0 bottom-0 m-3 z-3"
    style="max-width: 380px; width: calc(100vw - 32px);"
    role="region"
    aria-label="AI Motivational Dialogue"
  >
    <!-- Collapsed Floating Trigger Bubble -->
    <button
      v-if="isCollapsed"
      type="button"
      class="btn btn-success rounded-pill shadow-lg py-2 px-3 d-flex align-items-center gap-2 border-2 border-white hover-scale"
      @click="isCollapsed = false"
      aria-expanded="false"
      aria-label="Open AI Motivational Coach"
      title="Click for an AI motivational quote"
    >
      <span class="ai-sparkle-icon">
        <i class="bi bi-stars fs-5 text-warning"></i>
      </span>
      <span class="fw-bold small text-white">AI Inspiration</span>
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
            <i class="bi bi-stars"></i>
          </div>
          <div>
            <span class="fw-bold small d-block mb-0 lh-1">EcoEmpower AI</span>
            <small class="text-white-50" style="font-size: 0.72rem;">Powered by Google Gemini</small>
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
            aria-label="Dismiss motivational dialogue"
            title="Close"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      <!-- Dialogue Body -->
      <div class="card-body p-3 bg-light">
        <!-- Quote or Error Display Area -->
        <div class="speech-bubble bg-white p-3 rounded-3 shadow-sm border position-relative">
          <!-- Loading State -->
          <div v-if="isLoading" class="text-center py-3 text-muted">
            <div class="spinner-grow spinner-grow-sm text-success me-2" role="status"></div>
            <span class="small fst-italic">Consulting Gemini AI...</span>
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

          <!-- Live AI Quote State -->
          <div v-else aria-live="polite">
            <p class="mb-2 text-dark small fw-medium quote-text">
              <i class="bi bi-quote text-success fs-5 me-1"></i>
              {{ quoteData.quote }}
            </p>
            <div class="d-flex justify-content-between align-items-center flex-wrap pt-2 border-top">
              <span class="text-muted small fst-italic" style="font-size: 0.78rem;">
                — {{ quoteData.author }}
              </span>
              <span
                class="badge rounded-pill bg-success-subtle text-success-emphasis border border-success-subtle"
                style="font-size: 0.65rem;"
              >
                <i class="bi bi-lightning-charge-fill me-1"></i>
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
            @click="generateQuote"
            :disabled="isLoading"
            :aria-label="errorMessage ? 'Retry connecting to Gemini' : 'Generate new quote'"
          >
            <i class="bi bi-arrow-clockwise" :class="{ 'spin-animation': isLoading }"></i>
            <span class="small fw-semibold">{{ errorMessage ? 'Try Again' : 'New Quote' }}</span>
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

const quoteData = ref({
  quote: '',
  author: 'EcoEmpower Gemini AI',
  isAi: true
})

const isNetworkOffline = computed(() => {
  return typeof navigator !== 'undefined' && !navigator.onLine
})

const generateQuote = async () => {
  // If user is offline, immediately show connection error without falling back to pre-written quotes
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    errorMessage.value = 'Could not connect, check your internet connection'
    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const context = route.path.includes('profile')
      ? 'personal growth and youth eco-identity'
      : (route.path.includes('dashboard') ? 'volunteer achievements and dedication' : 'climate action')
    const result = await fetchMotivationalQuote(context)
    quoteData.value = result
    errorMessage.value = ''
  } catch (err) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      errorMessage.value = 'Could not connect, check your internet connection'
    } else if (err.message && err.message.includes('internet')) {
      errorMessage.value = 'Could not connect, check your internet connection'
    } else {
      errorMessage.value = 'Error: could not connect, try again later'
    }
    console.warn('AI quote generation notice:', err.message)
  } finally {
    isLoading.value = false
  }
}

const handleOnlineEvent = () => {
  if (errorMessage.value) {
    generateQuote()
  }
}

const handleOfflineEvent = () => {
  errorMessage.value = 'could not connect, check your internet connection'
}

onMounted(() => {
  window.addEventListener('online', handleOnlineEvent)
  window.addEventListener('offline', handleOfflineEvent)
  generateQuote()
})

onUnmounted(() => {
  window.removeEventListener('online', handleOnlineEvent)
  window.removeEventListener('offline', handleOfflineEvent)
})

// Update quote context when navigating between profile and dashboard
watch(() => route.path, (newPath) => {
  if (newPath === '/profile' || newPath === '/dashboard') {
    generateQuote()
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

.quote-text {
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
