<template>
  <div class="user-dashboard container mt-4 mb-5">
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <div>
        <h1 class="h2 text-success fw-bold mb-1">
          <i class="bi bi-person-badge me-2" aria-hidden="true"></i>Dashboard
        </h1>
        <p class="text-muted mb-0">Your volunteer hours, activities, and schedule.</p>
      </div>

      <div class="d-flex gap-2">
        <router-link to="/map" class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill px-3">
          <i class="bi bi-geo-alt"></i> Map
        </router-link>
        <router-link to="/event" class="btn btn-primary btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill px-3">
          <i class="bi bi-search"></i> Activities
        </router-link>
      </div>
    </div>
    
    <div class="row g-4">
      <!-- Registered Activities -->
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm h-100 border-0 rounded-4 overflow-hidden">
          <div class="card-header bg-primary text-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="mb-0 fw-bold"><i class="bi bi-calendar-check me-2"></i> My Bookings</h5>
            <span class="badge bg-light text-primary fw-bold" style="color: #084298 !important;">{{ userActivities.length }} Active</span>
          </div>
          <div class="card-body p-4">
            <div class="d-flex align-items-center justify-content-center gap-3 mb-3">
              <h1 class="display-4 fw-bold text-primary mb-0">{{ userActivities.length }}</h1>
              <div class="text-muted small">Registered activities</div>
            </div>

            <ul class="list-group list-group-flush mt-3 border rounded-3 overflow-hidden" v-if="userActivities.length > 0">
              <li
                v-for="act in userActivities"
                :key="act.id"
                class="list-group-item d-flex justify-content-between align-items-center py-3 flex-wrap gap-2"
              >
                <div>
                  <div class="fw-bold text-dark">{{ act.title }}</div>
                  <small class="text-muted d-block"><i class="bi bi-geo-alt me-1 text-danger"></i>{{ act.location }}</small>
                  <small class="text-primary fw-semibold"><i class="bi bi-clock-history me-1"></i>{{ act.hours }} hours</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle rounded-pill">{{ act.date }}</span>
                  <router-link
                    :to="'/map?activityId=' + act.activityId + '&type=' + act.activityType"
                    class="btn btn-outline-success btn-sm rounded-pill py-0 px-2 small"
                    title="View on map"
                  >
                    <i class="bi bi-geo-alt-fill me-1"></i>Map
                  </router-link>
                  <button
                    v-if="!String(act.id).startsWith('seed_')"
                    class="btn btn-outline-danger btn-sm rounded-pill py-0 px-2 small"
                    @click="handleCancelSignup(act.id)"
                    title="Cancel booking"
                  >
                    <i class="bi bi-x-circle"></i>
                  </button>
                </div>
              </li>
            </ul>

            <div v-else class="text-center py-4 text-muted">
              <p>No activity registrations recorded yet.</p>
              <router-link to="/event" class="btn btn-primary btn-sm rounded-pill px-3">
                Explore Activities
              </router-link>
            </div>

            <div class="mt-4 pt-2 text-center">
              <router-link to="/map" class="btn btn-outline-primary btn-sm rounded-pill px-3">
                <i class="bi bi-geo-alt me-1"></i> View on Map
              </router-link>
            </div>
          </div>
        </div>
      </div>
      
      <!-- My Impact & Certificate -->
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm h-100 border-0 rounded-4 overflow-hidden">
          <div class="card-header bg-success text-white py-3 d-flex justify-content-between align-items-center">
            <h5 class="mb-0 fw-bold"><i class="bi bi-tree me-2"></i> Volunteer Impact</h5>
          </div>
          <div class="card-body text-center p-4 d-flex flex-column justify-content-center">
            <h1 class="display-2 fw-bold text-success mb-0">{{ totalHours }}</h1>
            <h4 class="fw-semibold">Volunteer Hours</h4>
            <p class="text-muted mt-2 small">
              Equivalent to diverting {{ totalHours * 3 }}kg of waste and planting {{ Math.round(totalHours * 0.8) }} trees.
            </p>

            <div class="d-flex justify-content-center gap-2 mt-3 flex-wrap">
              <button class="btn btn-outline-success btn-sm rounded-pill px-3 fw-semibold" @click="downloadCertificatePDF">
                <i class="bi bi-award me-1"></i> Download Certificate
              </button>
              <button class="btn btn-success btn-sm rounded-pill px-3 fw-semibold" @click="isEmailModalOpen = true">
                <i class="bi bi-envelope-paper me-1"></i> Email Certificate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Impact Calculator Panel -->
    <div class="card shadow-sm border-0 rounded-4 overflow-hidden mt-4">
      <div class="card-header bg-dark text-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 class="mb-0 fw-bold">
          <i class="bi bi-tree-fill text-success me-2"></i>
          Impact Calculator
        </h5>
        <button
          class="btn btn-success btn-sm rounded-pill px-3 fw-bold shadow-sm"
          @click="runServerlessCalculation"
          :disabled="isCalculatingServerless"
        >
          <span v-if="isCalculatingServerless" class="spinner-border spinner-border-sm me-1" role="status"></span>
          <i v-else class="bi bi-arrow-repeat me-1"></i>
          Calculate Impact
        </button>
      </div>

      <div class="card-body p-4 bg-light">
        <!-- Error Alert -->
        <div
          v-if="calculationError"
          class="alert alert-danger py-2 px-3 small d-flex align-items-center mb-3 rounded-3"
          role="alert"
        >
          <i class="bi bi-exclamation-octagon-fill text-danger fs-5 me-2" aria-hidden="true"></i>
          <div><strong>Error:</strong> {{ calculationError }}</div>
        </div>

        <!-- Warning Alert when Cloud Function is unavailable/offline -->
        <div
          v-if="serverlessResult?.warningMessage"
          class="alert alert-warning py-2 px-3 small d-flex align-items-center mb-3 rounded-3 border-warning"
          role="alert"
        >
          <i class="bi bi-exclamation-triangle-fill text-warning fs-5 me-2" aria-hidden="true"></i>
          <div>
            {{ serverlessResult.warningMessage }}
          </div>
        </div>

        <div v-if="serverlessResult" class="p-3 bg-white rounded-3 border animate-fade-in shadow-sm">
          <div class="row g-3 text-center">
            <div class="col-6 col-md-4">
              <div class="p-3 border rounded-2 bg-light">
                <div class="small text-muted mb-1">Carbon Offset</div>
                <div class="fw-bold text-success fs-4">{{ serverlessResult.data?.carbonOffsetKg || serverlessResult.carbonOffsetKg }} kg</div>
              </div>
            </div>
            <div class="col-6 col-md-4">
              <div class="p-3 border rounded-2 bg-light">
                <div class="small text-muted mb-1">Trees Equivalent</div>
                <div class="fw-bold text-success fs-4">{{ serverlessResult.data?.treesPlantedEquivalent || serverlessResult.treesPlantedEquivalent }} 🌲</div>
              </div>
            </div>
            <div class="col-12 col-md-4">
              <div class="p-3 border rounded-2 bg-light">
                <div class="small text-muted mb-1">Badge Level</div>
                <div class="fw-bold text-warning-emphasis fs-5">{{ serverlessResult.data?.badgeLevel || serverlessResult.badgeLevel }}</div>
              </div>
            </div>
          </div>
        </div>
        <p v-else class="text-muted small mb-0">
          Click "Calculate Impact" to calculate your estimated carbon offset and tree planting equivalents.
        </p>
      </div>
    </div>

    <!-- Calendar -->
    <div class="card shadow-sm border-0 rounded-4 overflow-hidden mt-4">
      <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h5 class="mb-0 fw-bold text-primary">
          <i class="bi bi-calendar-week me-2"></i> Calendar
        </h5>
      </div>
      <div class="card-body p-4 bg-light">
        <FullCalendarSchedule height="520px" filterType="all" />
      </div>
    </div>

    <!-- Send Email Modal -->
    <SendEmailModal
      :isOpen="isEmailModalOpen"
      :defaultEmail="store.state.user?.email || ''"
      @close="isEmailModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from '../services/store'
import { exportToPDF } from '../services/exportService'
import { calculateServerlessImpact } from '../services/cloudFunctionsService'
import SendEmailModal from '../components/SendEmailModal.vue'
import FullCalendarSchedule from '../components/FullCalendarSchedule.vue'

const store = useStore()
const router = useRouter()
const isEmailModalOpen = ref(false)
const isCalculatingServerless = ref(false)
const serverlessResult = ref(null)
const calculationError = ref('')

onMounted(() => {
  if (!store.state.user || store.state.userRole !== 'user') {
    router.replace('/login')
  }
})

const userActivities = computed(() => {
  if (!store.state.user) return []
  const userSignups = store.state.signups.filter(
    s => s.userEmail === store.state.user.email && s.status !== 'cancelled'
  )
  if (userSignups.length > 0) {
    return userSignups.map(s => ({
      id: s.id,
      activityId: s.activityId,
      activityType: s.activityType || 'event',
      title: s.activityTitle || 'Environmental Initiative',
      date: s.eventDate || s.createdAt?.split('T')[0] || 'Upcoming',
      location: s.location || 'Melbourne, VIC',
      hours: s.hours || 4
    }))
  }
  return [
    { id: 'seed_1', activityId: 1, activityType: 'event', title: 'Local Park Clean-up', date: '2026-10-24', location: 'Sunshine West Reserve', hours: 4 },
    { id: 'seed_2', activityId: 2, activityType: 'event', title: 'Climate Action Workshop', date: '2026-11-02', location: 'Footscray Arts Center', hours: 3 },
    { id: 'seed_3', activityId: 3, activityType: 'event', title: 'Tree Planting Drive', date: '2026-12-05', location: 'Brimbank Park', hours: 8 },
  ]
})

const totalHours = computed(() => {
  return userActivities.value.reduce((acc, a) => acc + (Number(a.hours) || 0), 0)
})

const handleCancelSignup = async (id) => {
  if (confirm('Confirm cancellation of this booking?')) {
    await store.cancelSignup(id)
  }
}

const runServerlessCalculation = async () => {
  isCalculatingServerless.value = true
  calculationError.value = ''
  try {
    const res = await calculateServerlessImpact({
      hoursContributed: totalHours.value,
      activitiesCount: userActivities.value.length,
      userEmail: store.state.user?.email || 'volunteer@ecoempower.org'
    })
    serverlessResult.value = res
  } catch (err) {
    calculationError.value = `Backend connection error: ${err.message || 'Cloud function is unreachable.'}`
  } finally {
    isCalculatingServerless.value = false
  }
}

const downloadCertificatePDF = () => {
  const headers = {
    title: 'Activity Name',
    date: 'Completion Date',
    location: 'Venue Location',
    hours: 'Contributed Hours'
  }
  exportToPDF('Volunteer Service Record & Certificate', userActivities.value, headers)
}
</script>
