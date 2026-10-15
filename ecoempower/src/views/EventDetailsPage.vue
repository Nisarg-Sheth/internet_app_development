<template>
  <div class="event-details-page container mt-4">
    <div class="mb-3">
      <router-link to="/event" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left"></i> Back to Activities
      </router-link>
    </div>
    <div class="row">
      <!-- Event Info -->
      <div class="col-12 col-sm-12 col-md-8 col-lg-8 col-xl-8 col-xxl-8 mb-4">
        <div class="card shadow-sm h-100" v-if="event">
          <div class="card-body">
            <h1 class="card-title text-primary">{{ event.title }}</h1>
            
            <div class="mb-2 text-warning fs-5">
              <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(n)"></i>
              <span class="text-muted ms-2 small text-dark">{{ averageRating.toFixed(1) }} ({{ reviews.length }} reviews)</span>
            </div>

            <p class="card-text mt-3">{{ event.description }}</p>

            <div class="mt-4 pt-3 border-top d-flex gap-2 flex-wrap">
              <router-link to="/map" class="btn btn-outline-success btn-sm rounded-pill px-3">
                <i class="bi bi-geo-alt-fill me-1"></i> View Venue & Directions on Map
              </router-link>
              <button class="btn btn-outline-primary btn-sm rounded-pill px-3" @click="downloadEventTicket">
                <i class="bi bi-file-earmark-pdf me-1"></i> Download Ticket (PDF)
              </button>
              <button class="btn btn-primary btn-sm rounded-pill px-3" @click="isEmailModalOpen = true">
                <i class="bi bi-envelope-paper-fill me-1"></i> Email Pass with Attachment
              </button>
            </div>
          </div>
        </div>
        <div class="card shadow-sm h-100" v-else>
          <div class="card-body d-flex justify-content-center align-items-center">
            <h4 class="text-muted">Activity not found.</h4>
          </div>
        </div>
      </div>
      
      <!-- Mailing List Form -->
      <div class="col-12 col-sm-12 col-md-4 col-lg-4 col-xl-4 col-xxl-4 mb-4">
        <div class="card shadow-sm h-100 bg-light">
          <div class="card-body">
            <h4 class="card-title">Join Mailing List</h4>
            <p class="small text-muted">Get updates on similar events</p>
            <form @submit.prevent="submitEmailForm">
              <div class="mb-3">
                <label for="email" class="form-label">Email Address</label>
                <input id="email" v-model="emailForm.email" type="email" class="form-control" @blur="() => validateListEmail(true)" @input="() => validateListEmail(false)" placeholder="name@example.com" />
                <div v-if="emailErrors.email" class="text-danger mt-1 small">{{ emailErrors.email }}</div>
              </div>
              <div class="form-check mb-3">
                <input id="notify" v-model="emailForm.notify" type="checkbox" class="form-check-input" />
                <label for="notify" class="form-check-label">Receive alerts</label>
              </div>
              <button type="submit" class="btn btn-primary w-100">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Reviews Section -->
    <div class="row mt-5 mb-5" v-if="event">
      <div class="col-12">
        <div class="glass-card shadow-premium border-0">
          <div class="card-header bg-transparent border-0 pt-4 pb-0 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <h4 class="mb-0 fw-bold"><i class="bi bi-star me-2"></i> Reviews ({{ reviews.length }})</h4>
            <div class="d-flex gap-2">
              <select class="form-select form-select-sm rounded-pill" style="width: auto;" v-model="sortOrder">
                <option value="newest">Newest First</option>
                <option value="highest">Highest Rating</option>
              </select>
              <button class="btn btn-sm btn-outline-primary rounded-pill px-3 fw-medium hover-scale" @click="showReviewForm ? (showReviewForm = false) : openReviewForm()" v-if="store.state.user">
                {{ showReviewForm ? 'Cancel' : (userReview ? 'Edit your Review' : 'Write a Review') }}
              </button>
              <span v-else class="text-muted small align-self-center">Log in to write a review.</span>
            </div>
          </div>
          
          <!-- Rating Summary -->
          <div class="card-body border-bottom d-flex align-items-center gap-4 bg-transparent pt-4 pb-4">
            <div class="text-center">
              <h1 class="display-3 fw-bold text-primary mb-0">{{ averageRating.toFixed(1) }}</h1>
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
                  <div class="progress-bar bg-warning" role="progressbar" :style="{ width: getRatingPercentage(6-n) + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
          
          <div class="card-body bg-transparent border-bottom" v-if="showReviewForm && store.state.user">
            <h5 class="fw-bold mb-3">{{ userReview ? 'Update your rating' : 'Submit your rating' }}</h5>
            <form @submit.prevent="submitReview" class="p-3 bg-white rounded-3 shadow-sm mb-3 border">
              <div class="mb-3">
                <label class="form-label d-block text-muted fw-medium">Rating</label>
                <Rating v-model="newReview.rating" :cancel="false" />
                <div v-if="reviewErrors.rating" class="text-danger small mt-1">{{ reviewErrors.rating }}</div>
              </div>
              <div class="mb-3">
                <label for="reviewText" class="form-label text-muted fw-medium">Review</label>
                <textarea id="reviewText" v-model="newReview.text" rows="3" class="form-control" placeholder="Share your experience..."></textarea>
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
                <h6 class="mb-1 text-primary">{{ review.userEmail }}</h6>
                <small class="text-muted">{{ review.date }}</small>
              </div>
              <div class="mb-1 text-warning">
                <i v-for="n in 5" :key="n" class="bi" :class="n <= review.rating ? 'bi-star-fill' : 'bi-star'"></i>
              </div>
              <p class="mb-1">{{ review.text }}</p>
            </li>
            <li class="list-group-item text-muted text-center py-4" v-if="reviews.length === 0">
              No reviews yet. Be the first to review this activity!
            </li>
          </ul>
        </div>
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
import { ref, computed } from 'vue'
import { useStore } from '../services/store'
import { useRoute } from 'vue-router'
import Rating from 'primevue/rating'
import SendEmailModal from '../components/SendEmailModal.vue'
import { exportToPDF } from '../services/exportService'

const store = useStore()
const route = useRoute()
const isEmailModalOpen = ref(false)

const downloadEventTicket = () => {
  if (!event.value) return
  const headers = {
    title: 'Event Name',
    date: 'Event Date',
    location: 'Venue Location',
    capacity: 'Capacity Limit',
    description: 'Overview'
  }
  exportToPDF(`Official Ticket Pass - ${event.value.title}`, [event.value], headers)
}

const eventId = parseInt(route.params.id)
const event = computed(() => {
  return store.state.youthEvents.find(e => e.id === eventId)
})

// Reviews Logic
const reviews = computed(() => {
  return store.state.reviews.filter(r => r.activityId == eventId)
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
        activityId: eventId,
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
      
    } catch (e) {
      console.error("Error submitting review", e)
      alert("Failed to submit review.")
    } finally {
      reviewSubmitting.value = false
    }
  }
}

// Email Form Logic
const emailForm = ref({ email: '', notify: false })
const emailErrors = ref({})

const validateListEmail = (blur) => {
  if (blur || emailForm.value.email !== '') {
    if (emailForm.value.email.trim() === '') {
      emailErrors.value.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.value.email)) {
      emailErrors.value.email = 'Please enter a valid email address.'
    } else {
      emailErrors.value.email = ''
    }
  }
}

const submitEmailForm = () => {
  validateListEmail(true)
  if (!emailErrors.value.email) {
    console.log('Subscribed with:', emailForm.value)
    alert('Successfully subscribed!')
    emailForm.value.email = ''
    emailForm.value.notify = false
  }
}
</script>

<style scoped>
</style>
