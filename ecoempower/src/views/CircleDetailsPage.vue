<template>
  <div class="circle-details-page container mt-4">
    <div class="mb-3">
      <router-link to="/event" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left"></i> Back to Activities
      </router-link>
    </div>
    <!-- Circle Overview Card -->
    <div class="row mb-4">
      <div class="col-12">
        <div class="card shadow-sm border-0 rounded-4" v-if="circle">
          <div class="card-body p-4">
            <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
              <span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2 rounded-pill fw-semibold">
                {{ circle.focusArea || 'Eco-Anxiety Support' }}
              </span>
              <span class="text-muted small">
                <i class="bi bi-person-heart me-1"></i>Facilitator: {{ circle.facilitator || 'Community Guide' }}
              </span>
            </div>

            <h1 class="card-title text-success fw-bold mb-3">{{ circle.name }}</h1>
            
            <div class="mb-3 text-warning fs-5">
              <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(n)"></i>
              <span class="text-muted ms-2 small text-dark fw-semibold">{{ averageRating.toFixed(1) }} ({{ reviews.length }} reviews)</span>
            </div>

            <div class="d-flex gap-3 text-muted small mb-3 flex-wrap">
              <span><i class="bi bi-geo-alt-fill me-1 text-danger"></i><strong>Venue:</strong> {{ circle.location }}</span>
              <span><i class="bi bi-clock-history me-1 text-success"></i><strong>Duration:</strong> 2 Contributed Hours</span>
              <span><i class="bi bi-shield-check me-1 text-primary"></i><strong>Status:</strong> {{ circle.status || 'Active' }}</span>
            </div>

            <p class="card-text mt-3 text-secondary lh-lg">{{ circle.description }}</p>

            <!-- Registration Status Alert -->
            <div v-if="isUserRegistered" class="alert alert-success d-flex align-items-center justify-content-between flex-wrap gap-2 rounded-3 mt-4">
              <div>
                <i class="bi bi-check-circle-fill fs-5 me-2 text-success"></i>
                <strong>You are registered for this circle!</strong>
                <div class="small text-muted mt-1">Confirmed for {{ userRegistration?.eventDate || 'Upcoming Session' }} &bull; 2 volunteer hours</div>
              </div>
              <button class="btn btn-outline-danger btn-sm rounded-pill" @click="handleCancelRegistration">
                Cancel Booking
              </button>
            </div>

            <!-- Action buttons -->
            <div class="mt-4 pt-3 border-top d-flex gap-2 flex-wrap" v-if="store.state.user">
              <router-link :to="'/map?activityId=' + circle.id + '&type=circle'" class="btn btn-outline-success btn-sm rounded-pill px-3 shadow-sm">
                <i class="bi bi-geo-alt-fill me-1"></i> View Venue & Directions on Map
              </router-link>
            </div>
            <div class="mt-4 pt-3 border-top" v-else>
              <div class="alert alert-light border small text-muted d-flex align-items-center justify-content-between flex-wrap gap-2 mb-0 py-2 px-3">
                <span><i class="bi bi-lock me-1"></i> Sign in to book a session and view schedules.</span>
                <router-link to="/login" class="btn btn-outline-success btn-sm rounded-pill px-3">Log In</router-link>
              </div>
            </div>
          </div>
        </div>
        <div class="card shadow-sm h-100 border-0 rounded-4" v-else>
          <div class="card-body d-flex justify-content-center align-items-center p-5">
            <h4 class="text-muted">Wellness Circle not found.</h4>
          </div>
        </div>
      </div>
    </div>

    <!-- Booking Section -->
    <div class="mb-5" v-if="store.state.user && circle">
      <div class="mb-3">
        <h3 class="fw-bold text-dark mb-0">Choose a Date</h3>
      </div>

      <div class="row g-4">
        <!-- Calendar -->
        <div class="col-12 col-lg-7">
          <div class="card shadow-sm border-0 rounded-4 overflow-hidden h-100">
            <div class="card-body p-3">
              <FullCalendarSchedule
                :initialDate="selectedBookingDate"
                :selectedDate="selectedBookingDate"
                filterType="all"
                height="450px"
                @dateSelect="onCalendarDateSelect"
              />
            </div>
          </div>
        </div>

        <!-- Booking Details -->
        <div class="col-12 col-lg-5">
          <div class="card shadow-sm border-0 rounded-4 bg-light h-100">
            <div class="card-header bg-success text-white rounded-top-4 py-3">
              <h5 class="card-title mb-0 fw-bold">Booking Details</h5>
            </div>
            <div class="card-body p-4 d-flex flex-column justify-content-between">
              <div>
                <!-- Conflict warning -->
                <div v-if="conflictingBooking" class="alert alert-warning py-2 px-3 small rounded-3 mb-3 border-warning" role="alert">
                  <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle me-1"></i>Schedule Conflict</div>
                  <div>You already have a booking for <strong>"{{ conflictingBooking.activityTitle }}"</strong> on {{ selectedBookingDate }}. Please choose a different date.</div>
                </div>

                <!-- Already booked warning -->
                <div v-else-if="alreadyBookedThisCircleOnDate" class="alert alert-info py-2 px-3 small rounded-3 mb-3" role="alert">
                  <i class="bi bi-info-circle me-1"></i> You are already registered for this circle on {{ selectedBookingDate }}.
                </div>

                <!-- Past date warning -->
                <div v-else-if="isPastDate" class="alert alert-secondary py-2 px-3 small rounded-3 mb-3" role="alert">
                  <i class="bi bi-calendar-x me-1"></i> Please choose an upcoming date.
                </div>

                <!-- Available notice -->
                <div v-else class="text-success small mb-3 fw-medium">
                  <i class="bi bi-check-circle me-1"></i> Available on {{ selectedBookingDate }}
                </div>

                <!-- Date & Time Slot Selector -->
                <div class="row g-2 mb-3">
                  <div class="col-12 col-sm-6">
                    <label for="circleBookingDate" class="form-label fw-semibold small">Date</label>
                    <input
                      id="circleBookingDate"
                      type="date"
                      v-model="selectedBookingDate"
                      class="form-control form-control-sm"
                    />
                  </div>
                  <div class="col-12 col-sm-6">
                    <label for="circleBookingTime" class="form-label fw-semibold small">Time Slot</label>
                    <select id="circleBookingTime" v-model="selectedBookingTime" class="form-select form-select-sm">
                      <option value="10:00">10:00 AM (Morning Circle)</option>
                      <option value="14:00">02:00 PM (Afternoon Support)</option>
                      <option value="18:00">06:00 PM (Evening Session)</option>
                    </select>
                  </div>
                </div>

                <!-- Summary Panel -->
                <div class="p-3 bg-white rounded-3 border mb-3 small">
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">Circle:</span>
                    <span class="fw-semibold text-truncate ms-2">{{ circle.name }}</span>
                  </div>
                  <div class="d-flex justify-content-between py-1 border-bottom">
                    <span class="text-muted">Time:</span>
                    <span class="fw-semibold">{{ selectedBookingDate }} at {{ selectedBookingTime }}</span>
                  </div>
                  <div class="d-flex justify-content-between py-1">
                    <span class="text-muted">Status:</span>
                    <span v-if="conflictingBooking" class="badge bg-warning text-dark">Conflict</span>
                    <span v-else-if="alreadyBookedThisCircleOnDate" class="badge bg-info text-dark">Booked</span>
                    <span v-else-if="isPastDate" class="badge bg-secondary">Past Date</span>
                    <span v-else class="badge bg-success">Available</span>
                  </div>
                </div>

                <div v-if="bookingError" class="alert alert-danger py-2 px-3 small rounded-3 mb-3">
                  {{ bookingError }}
                </div>

                <div v-if="bookingSuccess" class="alert alert-success py-2 px-3 small rounded-3 mb-3">
                  {{ bookingSuccess }}
                </div>
              </div>

              <div class="d-grid gap-2 mt-3">
                <button
                  type="button"
                  class="btn btn-success rounded-pill fw-bold py-2 shadow-sm"
                  @click="handleBookSlot"
                  :disabled="isBooking || !!conflictingBooking || !!alreadyBookedThisCircleOnDate || isPastDate"
                >
                  <span v-if="isBooking" class="spinner-border spinner-border-sm me-2"></span>
                  <i v-else class="bi bi-calendar-plus me-1"></i>
                  <span v-if="conflictingBooking">Unavailable (Date Conflict)</span>
                  <span v-else-if="alreadyBookedThisCircleOnDate">Already Booked</span>
                  <span v-else-if="isPastDate">Choose Upcoming Date</span>
                  <span v-else>Confirm Booking</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Reviews Section -->
    <div class="row mt-5 mb-5" v-if="circle">
      <div class="col-12">
        <div class="glass-card shadow-premium border-2">
          <div class="card-header bg-transparent border-0 p-4 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <h4 class="mb-0 fw-bold"><i class="bi bi-star me-2"></i> Reviews ({{ reviews.length }})</h4>
            <div class="d-flex gap-2">
              <select class="form-select form-select-sm rounded-pill" style="width: auto;" v-model="sortOrder">
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rating</option>
              </select>
              <button class="btn btn-sm btn-outline-success rounded-pill px-3 fw-medium hover-scale" @click="showReviewForm ? (showReviewForm = false) : openReviewForm()" v-if="store.state.user">
                {{ showReviewForm ? 'Cancel' : (userReview ? 'Edit Review' : 'Write a Review') }}
              </button>
              <span v-else class="text-muted small align-self-center">Log in to write a review.</span>
            </div>
          </div>
          
          <!-- Rating Summary -->
          <div class="card-body border-bottom align-items-center gap-4 bg-transparent p-4">
            <div class="text-center">
              <h1 class="display-3 fw-bold text-success mb-0">{{ averageRating.toFixed(1) }}</h1>
              <div class="text-warning fs-5">
                <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(n)"></i>
              </div>
              <small class="text-muted">Based on {{ reviews.length }} reviews</small>
            </div>
            
            <div class="flex-grow-1" style="max-width: 300px;">
              <div class="d-flex align-items-center text-muted small mb-1" v-for="n in 5" :key="'bar-'+n">
                <span class="me-2" style="width: 15px;">{{ 6-n }}</span>
                <i class="bi bi-star-fill text-warning me-2"></i>
                <div class="progress flex-grow-1 bg-light" style="height: 8px;">
                  <div class="progress-bar bg-success" role="progressbar" :style="{ width: getRatingPercentage(6-n) + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card-body p-4 bg-transparent border-bottom" v-if="showReviewForm && store.state.user">
            <h5 class="fw-bold mb-3">{{ userReview ? 'Update Rating' : 'Submit Rating' }}</h5>
            <form @submit.prevent="submitReview" class="p-3 bg-white rounded-3 shadow-sm mb-3 border">
              <div class="mb-3">
                <label class="form-label d-block text-muted fw-medium">Rating</label>
                <Rating v-model="newReview.rating" :cancel="false" />
                <div v-if="reviewErrors.rating" class="text-danger small mt-1">{{ reviewErrors.rating }}</div>
              </div>
              <div class="mb-3">
                <label for="reviewText" class="form-label text-muted fw-medium">Review</label>
                <textarea id="reviewText" v-model="newReview.text" rows="3" class="form-control" placeholder="Share experience..."></textarea>
                <div v-if="reviewErrors.text" class="text-danger mt-1 small">{{ reviewErrors.text }}</div>
              </div>
              <button type="submit" class="btn btn-primary rounded-pill px-4 fw-medium hover-scale" :disabled="reviewSubmitting">
                 <span v-if="reviewSubmitting" class="spinner-border spinner-border-sm me-2"></span>{{ userReview ? 'Update Review' : 'Submit Review' }}
              </button>

            </form>
          </div>

          <ul class="list-group list-group-flush bg-transparent">
            <li class="list-group-item bg-transparent border-bottom-0 py-3" v-for="review in sortedReviews" :key="review.id">
              <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1 text-success">{{ review.userEmail }}</h6>
                <small class="text-muted">{{ review.date }}</small>
              </div>
              <div class="mb-1 text-warning">
                <i v-for="n in 5" :key="n" class="bi" :class="n <= review.rating ? 'bi-star-fill' : 'bi-star'"></i>
              </div>
              <p class="mb-1">{{ review.text }}</p>
            </li>
            <li class="list-group-item text-muted text-center py-4 bg-transparent" v-if="reviews.length === 0">
              No reviews recorded yet. Be the first to review this wellness circle.
            </li>
          </ul>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../services/store'
import { useRoute } from 'vue-router'
import Rating from 'primevue/rating'
import FullCalendarSchedule from '../components/FullCalendarSchedule.vue'

const store = useStore()
const route = useRoute()

const circleId = parseInt(route.params.id)
const circle = computed(() => {
  return store.state.wellnessCircles.find(c => c.id === circleId)
})

// Appointment Booking & Constraint Management
const selectedBookingDate = ref(new Date().toISOString().split('T')[0])
const selectedBookingTime = ref('10:00')
const isBooking = ref(false)
const bookingError = ref('')
const bookingSuccess = ref('')

const onCalendarDateSelect = (dateStr) => {
  selectedBookingDate.value = dateStr
}

const userRegistration = computed(() => {
  if (!store.state.user) return null
  return store.state.signups.find(
    s => s.userEmail === store.state.user.email &&
         s.activityId === circleId &&
         s.status === 'confirmed'
  )
})

const isUserRegistered = computed(() => !!userRegistration.value)

const conflictingBooking = computed(() => {
  if (!store.state.user || !selectedBookingDate.value) return null
  return store.state.signups.find(
    s => s.userEmail === store.state.user.email &&
         s.eventDate === selectedBookingDate.value &&
         s.activityId !== circleId &&
         s.status === 'confirmed'
  )
})

const alreadyBookedThisCircleOnDate = computed(() => {
  if (!store.state.user || !selectedBookingDate.value) return null
  return store.state.signups.find(
    s => s.userEmail === store.state.user.email &&
         s.eventDate === selectedBookingDate.value &&
         s.activityId === circleId &&
         s.status === 'confirmed'
  )
})

const isPastDate = computed(() => {
  if (!selectedBookingDate.value) return false
  const today = new Date().toISOString().split('T')[0]
  return selectedBookingDate.value < today
})

const handleBookSlot = async () => {
  if (!store.state.user) return
  bookingError.value = ''
  bookingSuccess.value = ''
  isBooking.value = true

  try {
    const res = await store.signUpForActivity({
      activity: circle.value,
      user: store.state.user,
      bookingDate: selectedBookingDate.value,
      bookingTime: selectedBookingTime.value,
      hours: 2
    })

    if (res.conflict) {
      bookingError.value = res.message
    } else {
      bookingSuccess.value = 'Your wellness circle session has been successfully booked!'
    }
  } catch (err) {
    bookingError.value = err.message || 'Failed to book slot.'
  } finally {
    isBooking.value = false
  }
}

const handleCancelRegistration = async () => {
  if (!userRegistration.value) return
  if (confirm('Confirm cancellation of this booking?')) {
    await store.cancelSignup(userRegistration.value.id)
    bookingSuccess.value = 'Registration cancelled.'
  }
}

// Reviews Logic
const reviews = computed(() => {
  return store.state.reviews.filter(r => r.activityId == `circle_${circleId}`)
})

const showReviewForm = ref(false)
const reviewSubmitting = ref(false)
const newReview = ref({ rating: 0, text: '' })
const reviewErrors = ref({})
const sortOrder = ref('newest')

const userReview = computed(() => {
  if (!store.state.user) return null
  return reviews.value.find(r => r.userEmail === store.state.user.email)
})

const openReviewForm = () => {
  if (userReview.value) {
    newReview.value = { ...userReview.value }
  } else {
    newReview.value = { rating: 0, text: '' }
  }
  showReviewForm.value = true
}

const sortedReviews = computed(() => {
  let sorted = [...reviews.value]
  if (sortOrder.value === 'highest') {
    sorted.sort((a, b) => b.rating - a.rating)
  } else {
    sorted.sort((a, b) => new Date(b.date) - new Date(a.date))
  }
  return sorted
})

const averageRating = computed(() => {
  if (reviews.value.length === 0) return 0
  const sum = reviews.value.reduce((acc, r) => acc + Number(r.rating), 0)
  return sum / reviews.value.length
})

const getStarClass = (starIndex) => {
  const avg = averageRating.value
  if (avg >= starIndex) return 'bi-star-fill'
  if (avg >= starIndex - 0.5) return 'bi-star-half'
  return 'bi-star'
}

const getRatingPercentage = (starLevel) => {
  if (reviews.value.length === 0) return 0
  const count = reviews.value.filter(r => Math.round(r.rating) === starLevel).length
  return (count / reviews.value.length) * 100
}

const submitReview = async () => {
  reviewErrors.value = {}
  if (newReview.value.rating === 0) {
    reviewErrors.value.rating = "Please select a rating."
  }
  if (!newReview.value.text || newReview.value.text.trim() === '') {
    reviewErrors.value.text = "Please write a review."
  }
  
  const sanitizeHTML = (str) => {
    return str.replace(/[&<>'"]/g, 
      tag => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          "'": '&#39;',
          '"': '&quot;'
        }[tag] || tag)
    )
  }
  
  if (Object.keys(reviewErrors.value).length === 0) {
    reviewSubmitting.value = true
    try {
      const reviewDoc = {
        id: newReview.value.id || ('rev_' + Date.now()),
        activityId: `circle_${circleId}`,
        rating: newReview.value.rating,
        text: sanitizeHTML(newReview.value.text),
        userEmail: store.state.user.email,
        date: newReview.value.date || new Date().toISOString().split('T')[0]
      }
      
      if (newReview.value.id) {
        store.updateReview(reviewDoc)
      } else {
        store.addReview(reviewDoc)
      }
      
      newReview.value = { rating: 0, text: '' }
      showReviewForm.value = false
      alert('Review submitted successfully!')
      
    } catch (e) {
      console.error("Error submitting review", e)
      alert('Failed to submit review.')
    } finally {
      reviewSubmitting.value = false
    }
  }
}
</script>

<style scoped>
</style>
