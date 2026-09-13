<template>
  <div class="circle-details-page container mt-4">
    <div class="mb-3">
      <router-link to="/event" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left"></i> Back to Activities
      </router-link>
    </div>
    <div class="row">
      <!-- Circle Info -->
      <div class="col-12 col-sm-12 col-md-8 col-lg-8 col-xl-8 col-xxl-8 mb-4">
        <div class="card shadow-sm h-100" v-if="circle">
          <div class="card-body">
            <h1 class="card-title text-success">{{ circle.name }}</h1>
            
            <div class="mb-2 text-warning fs-5">
              <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(n)"></i>
              <span class="text-muted ms-2 small text-dark">{{ averageRating.toFixed(1) }} ({{ reviews.length }} reviews)</span>
            </div>

            <h6 class="card-subtitle mb-3 text-muted"><i class="bi bi-geo-alt"></i> {{ circle.location }}</h6>
            <p class="card-text mt-4">{{ circle.description }}</p>
          </div>
        </div>
        <div class="card shadow-sm h-100" v-else>
          <div class="card-body d-flex justify-content-center align-items-center">
            <h4 class="text-muted">Wellness Circle not found.</h4>
          </div>
        </div>
      </div>
      
      <!-- Mailing List Form -->
      <div class="col-12 col-sm-12 col-md-4 col-lg-4 col-xl-4 col-xxl-4 mb-4">
        <div class="card shadow-sm h-100 bg-light">
          <div class="card-body">
            <h4 class="card-title">Join Mailing List</h4>
            <p class="small text-muted">Get updates on similar circles</p>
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
              <button type="submit" class="btn btn-success w-100">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Reviews Section -->
    <div class="row mt-2 mb-4" v-if="circle">
      <div class="col-12">
        <div class="card shadow-sm">
          <div class="card-header bg-white d-flex justify-content-between align-items-center">
            <h4 class="mb-0">Reviews</h4>
            <button class="btn btn-sm btn-outline-success" @click="showReviewForm = !showReviewForm" v-if="store.state.user">
              {{ showReviewForm ? 'Cancel' : 'Write a Review' }}
            </button>
            <span v-else class="text-muted small">Log in to write a review.</span>
          </div>
          
          <div class="card-body bg-light border-bottom" v-if="showReviewForm && store.state.user">
            <h5>Submit your rating</h5>
            <form @submit.prevent="submitReview">
              <div class="mb-3">
                <label class="form-label">Rating</label>
                <div class="text-warning fs-4" style="cursor: pointer;">
                  <i v-for="n in 5" :key="n" class="bi" :class="n <= newReview.rating ? 'bi-star-fill' : 'bi-star'" @click="newReview.rating = n"></i>
                </div>
                <div v-if="reviewErrors.rating" class="text-danger small">{{ reviewErrors.rating }}</div>
              </div>
              <div class="mb-3">
                <label for="reviewText" class="form-label">Review</label>
                <textarea id="reviewText" v-model="newReview.text" rows="3" class="form-control" placeholder="Share your experience..."></textarea>
                <div v-if="reviewErrors.text" class="text-danger mt-1 small">{{ reviewErrors.text }}</div>
              </div>
              <button type="submit" class="btn btn-success" :disabled="reviewSubmitting">
                 <span v-if="reviewSubmitting" class="spinner-border spinner-border-sm me-2"></span>Submit Review
              </button>
            </form>
          </div>

          <ul class="list-group list-group-flush">
            <li class="list-group-item" v-for="review in reviews" :key="review.id">
              <div class="d-flex w-100 justify-content-between">
                <h6 class="mb-1 text-success">{{ review.userEmail }}</h6>
                <small class="text-muted">{{ review.date }}</small>
              </div>
              <div class="mb-1 text-warning">
                <i v-for="n in 5" :key="n" class="bi" :class="n <= review.rating ? 'bi-star-fill' : 'bi-star'"></i>
              </div>
              <p class="mb-1">{{ review.text }}</p>
            </li>
            <li class="list-group-item text-muted text-center py-4" v-if="reviews.length === 0">
              No reviews yet. Be the first to review this wellness circle!
            </li>
          </ul>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../services/store'
import { useRoute } from 'vue-router'
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useToast } from 'primevue/usetoast'

const store = useStore()
const route = useRoute()
const toast = useToast()

const circleId = parseInt(route.params.id)
const circle = computed(() => {
  return store.state.wellnessCircles.find(c => c.id === circleId)
})

// Reviews Logic
const reviews = ref([])
const showReviewForm = ref(false)
const reviewSubmitting = ref(false)

const newReview = ref({ rating: 0, text: '' })
const reviewErrors = ref({})

const fetchReviews = async () => {
  try {
    // Note: We're prefixing with 'circle_' to avoid collision with event reviews if they share the same ID numbers
    const q = query(collection(db, 'reviews'), where("activityId", "==", `circle_${circleId}`))
    const querySnapshot = await getDocs(q)
    const fetched = []
    querySnapshot.forEach((doc) => {
      fetched.push({ id: doc.id, ...doc.data() })
    })
    // Sort by newest first
    fetched.sort((a, b) => new Date(b.date) - new Date(a.date))
    reviews.value = fetched
  } catch (error) {
    console.error("Error fetching reviews", error)
  }
}

onMounted(() => {
  if (circle.value) {
    fetchReviews()
  }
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

const submitReview = async () => {
  reviewErrors.value = {}
  if (newReview.value.rating === 0) {
    reviewErrors.value.rating = "Please select a rating."
  }
  if (!newReview.value.text || newReview.value.text.trim() === '') {
    reviewErrors.value.text = "Please write a review."
  }
  
  if (Object.keys(reviewErrors.value).length === 0) {
    reviewSubmitting.value = true
    try {
      const reviewDoc = {
        activityId: `circle_${circleId}`,
        rating: newReview.value.rating,
        text: newReview.value.text,
        userEmail: store.state.user.email,
        date: new Date().toISOString().split('T')[0]
      }
      await addDoc(collection(db, 'reviews'), reviewDoc)
      
      // Update UI
      reviews.value.unshift(reviewDoc)
      newReview.value = { rating: 0, text: '' }
      showReviewForm.value = false
      toast.add({ severity: 'success', summary: 'Success', detail: 'Review submitted successfully!', life: 3000 })
      
    } catch (e) {
      console.error("Error submitting review", e)
      toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit review.', life: 5000 })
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
    toast.add({ severity: 'success', summary: 'Subscribed', detail: 'Successfully subscribed to updates!', life: 3000 })
    emailForm.value.email = ''
    emailForm.value.notify = false
  }
}
</script>

<style scoped>
</style>
