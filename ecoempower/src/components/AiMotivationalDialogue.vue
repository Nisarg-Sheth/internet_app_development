<template>
  <!-- Toast modal: displays when isVisible is true -->
  <aside
    v-if="isVisible"
    class="eco-nudge-toast position-fixed start-0 bottom-0 m-3 z-3 bg-white border shadow-sm rounded-3 p-3 animate-slide-up"
    style="max-width: 320px; width: calc(100vw - 32px);"
    role="region"
    aria-label="Eco-anxiety support message"
  >
    <!-- Top row: title & actions -->
    <div class="d-flex justify-content-between align-items-center mb-2">
      <span class="small fw-bold text-success d-flex align-items-center gap-1">
        🌱 Eco Motivation ✨ AI
      </span>
      <div class="d-flex align-items-center gap-2">
        <button
          type="button"
          class="btn btn-sm btn-link text-muted p-0 text-decoration-none"
          @click="fetchUrge"
          :disabled="isLoading || cooldown > 0"
          :title="cooldown > 0 ? `Wait ${cooldown}s` : 'New message'"
          aria-label="Get another message"
        >
          <i class="bi bi-arrow-clockwise" :class="{ 'spin-icon': isLoading }"></i>
        </button>
        <button
          type="button"
          class="btn-close"
          style="font-size: 0.65rem;"
          @click="isVisible = false"
          aria-label="Close message"
        ></button>
      </div>
    </div>

    <!-- Message text or Loading state -->
    <div v-if="isLoading && !currentUrge" class="small text-muted d-flex align-items-center gap-2 py-1">
      <span class="spinner-border spinner-border-sm text-success" role="status" aria-hidden="true"></span>
      <span>Generating mindful reminder...</span>
    </div>
    <div v-else-if="errorMessage" class="small text-danger fw-semibold">
      {{ errorMessage }}
      <div class="mt-2">
        <button
          type="button"
          class="btn btn-sm btn-outline-success py-0 px-2 rounded-pill"
          style="font-size: 0.75rem;"
          @click="fetchUrge"
        >
          Retry
        </button>
      </div>
    </div>
    <div v-else class="small text-dark lh-sm">
      {{ currentUrge }}
    </div>
  </aside>

  <!-- Discreet trigger button when closed -->
  <button
    v-else
    type="button"
    class="btn btn-sm btn-light border shadow-sm rounded-pill position-fixed start-0 bottom-0 m-3 z-3 py-1 px-3 d-flex align-items-center gap-1 text-success-emphasis fw-semibold"
    style="color: #0f5132 !important;"
    @click="openDialogue"
    aria-label="Open Eco Motivation message"
    title="Open Eco Motivation message"
  >
    🌱 <span class="small" style="color: #0f5132 !important;">Eco Motivation</span>
  </button>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { fetchMotivationalQuote } from '../services/geminiService'

const route = useRoute()
const isVisible = ref(false)
const isLoading = ref(false)
const currentUrge = ref('')
const errorMessage = ref('')
const cooldown = ref(0)
let cooldownTimer = null

const startCooldown = (seconds = 3) => {
  cooldown.value = seconds
  clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    cooldown.value--
    if (cooldown.value <= 0) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

const fetchUrge = async () => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    errorMessage.value = 'Could not connect, check your internet connection'
    isVisible.value = true
    return
  }

  if (cooldown.value > 0 || isLoading.value) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    const context = route.path.includes('profile')
      ? 'profile'
      : (route.path.includes('dashboard') ? 'dashboard' : 'general')
    const res = await fetchMotivationalQuote(context)
    currentUrge.value = res.urge
    errorMessage.value = ''
    isVisible.value = true
    startCooldown(3)
  } catch (err) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      errorMessage.value = 'Could not connect, check your internet connection'
    } else if (err.message && err.message.includes('internet')) {
      errorMessage.value = 'Could not connect, check your internet connection'
    } else {
      errorMessage.value = 'Could not connect, try again later'
    }
  } finally {
    isLoading.value = false
  }
}

const openDialogue = () => {
  isVisible.value = true
  if (!currentUrge.value && !isLoading.value) {
    fetchUrge()
  }
}

const onOnline = () => {
  if (errorMessage.value) {
    fetchUrge()
  }
}

const onOffline = () => {
  errorMessage.value = 'Could not connect, check your internet connection'
}

onMounted(() => {
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
  // Fetch silently in the background; only pops up when ready
  fetchUrge()
})

onUnmounted(() => {
  window.removeEventListener('online', onOnline)
  window.removeEventListener('offline', onOffline)
  if (cooldownTimer) clearInterval(cooldownTimer)
})

watch(() => route.path, (newPath) => {
  if (newPath === '/profile' || newPath === '/dashboard') {
    fetchUrge()
  }
})
</script>

<style scoped>
.eco-nudge-toast {
  transition: all 0.2s ease;
}

.spin-icon {
  animation: spin 0.75s linear infinite;
  display: inline-block;
}

@keyframes spin {
  100% {
    transform: rotate(360deg);
  }
}

.animate-slide-up {
  animation: slideUp 0.25s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
