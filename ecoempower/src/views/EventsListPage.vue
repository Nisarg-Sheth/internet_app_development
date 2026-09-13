<template>
  <div class="events-list-page container mt-4">
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap">
      <h1 class="h2 text-primary">Find Activities</h1>
      <div class="mt-2 mt-md-0 d-flex gap-2 align-items-center">
        <div class="input-group" style="max-width: 300px;">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input type="text" class="form-control" placeholder="Search activities..." v-model="searchQuery">
        </div>
      </div>
    </div>

    <!-- Youth Events Section -->
    <div class="mb-5">
      <h3 class="mb-3 text-secondary"><i class="bi bi-calendar2-heart"></i> Youth Events</h3>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" v-if="paginatedYouthEvents.length > 0">
        <div class="col" v-for="event in paginatedYouthEvents" :key="'event-' + event.id">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-primary">{{ event.title }}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                <i class="bi bi-calendar-event"></i> {{ event.date }}
              </h6>
              
              <!-- Star Rating Display -->
              <div class="mb-2 text-warning">
                <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(event.id, n)"></i>
                <span class="text-muted ms-2 small">({{ getReviewCount(event.id) }} reviews)</span>
              </div>
              
              <p class="card-text text-truncate">{{ event.description }}</p>
            </div>
            <div class="card-footer bg-white border-0 text-end">
              <router-link :to="`/event/${event.id}`" class="btn btn-outline-primary btn-sm">
                View Details
              </router-link>
            </div>
          </div>
        </div>
      </div>
      <div class="alert alert-info" v-else>
        No youth events found matching your criteria.
      </div>
      
      <!-- Pagination for Youth Events -->
      <nav class="mt-4" v-if="filteredYouthEvents.length > itemsPerPage">
        <ul class="pagination justify-content-center">
          <li class="page-item" :class="{ disabled: currentPageEvents === 1 }">
            <button class="page-link" @click="currentPageEvents--">Previous</button>
          </li>
          <li class="page-item" v-for="page in totalEventPages" :key="page" :class="{ active: currentPageEvents === page }">
            <button class="page-link" @click="currentPageEvents = page">{{ page }}</button>
          </li>
          <li class="page-item" :class="{ disabled: currentPageEvents === totalEventPages }">
            <button class="page-link" @click="currentPageEvents++">Next</button>
          </li>
        </ul>
      </nav>
    </div>

    <!-- Wellness Circles Section -->
    <div class="mb-5">
      <h3 class="mb-3 text-secondary"><i class="bi bi-people"></i> Wellness Circles</h3>
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4" v-if="paginatedCircles.length > 0">
        <div class="col" v-for="circle in paginatedCircles" :key="'circle-' + circle.id">
          <div class="card h-100 shadow-sm border-0">
            <div class="card-body">
              <h5 class="card-title text-success">{{ circle.name }}</h5>
              <h6 class="card-subtitle mb-2 text-muted">
                <i class="bi bi-geo-alt"></i> {{ circle.location }}
              </h6>
              
              <!-- Star Rating Display -->
              <div class="mb-2 text-warning">
                <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(`circle_${circle.id}`, n)"></i>
                <span class="text-muted ms-2 small">({{ getReviewCount(`circle_${circle.id}`) }} reviews)</span>
              </div>
              
              <p class="card-text text-truncate">{{ circle.description }}</p>
            </div>
            <div class="card-footer bg-white border-0 text-end">
              <router-link :to="`/circle/${circle.id}`" class="btn btn-outline-success btn-sm">
                View Details
              </router-link>
            </div>
          </div>
        </div>
      </div>
      <div class="alert alert-info" v-else>
        No wellness circles found matching your criteria.
      </div>
      
      <!-- Pagination for Wellness Circles -->
      <nav class="mt-4" v-if="filteredWellnessCircles.length > itemsPerPage">
        <ul class="pagination justify-content-center">
          <li class="page-item" :class="{ disabled: currentPageCircles === 1 }">
            <button class="page-link" @click="currentPageCircles--">Previous</button>
          </li>
          <li class="page-item" v-for="page in totalCirclePages" :key="page" :class="{ active: currentPageCircles === page }">
            <button class="page-link" @click="currentPageCircles = page">{{ page }}</button>
          </li>
          <li class="page-item" :class="{ disabled: currentPageCircles === totalCirclePages }">
            <button class="page-link" @click="currentPageCircles++">Next</button>
          </li>
        </ul>
      </nav>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../services/store'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../services/firebase'

const store = useStore()
const searchQuery = ref('')
const itemsPerPage = 3 // Limited to 3 per page as requested

const currentPageEvents = ref(1)
const currentPageCircles = ref(1)

const reviewsData = ref([])

// Fetch all reviews to calculate aggregates
onMounted(async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'reviews'))
    const reviews = []
    querySnapshot.forEach((doc) => {
      reviews.push(doc.data())
    })
    reviewsData.value = reviews
  } catch (error) {
    console.error("Error fetching reviews:", error)
  }
})

const getActivityReviews = (activityId) => {
  return reviewsData.value.filter(r => r.activityId === activityId)
}

const getReviewCount = (activityId) => {
  return getActivityReviews(activityId).length
}

const getAverageRating = (activityId) => {
  const reviews = getActivityReviews(activityId)
  if (reviews.length === 0) return 0
  const sum = reviews.reduce((acc, r) => acc + Number(r.rating), 0)
  return sum / reviews.length
}

const getStarClass = (activityId, starIndex) => {
  const avg = getAverageRating(activityId)
  if (avg >= starIndex) {
    return 'bi-star-fill'
  } else if (avg >= starIndex - 0.5) {
    return 'bi-star-half'
  }
  return 'bi-star'
}

// Filters
const filteredYouthEvents = computed(() => {
  if (!searchQuery.value) return store.state.youthEvents
  const sq = searchQuery.value.toLowerCase()
  return store.state.youthEvents.filter(e => 
    (e.title && e.title.toLowerCase().includes(sq)) || 
    (e.location && e.location.toLowerCase().includes(sq))
  )
})

const filteredWellnessCircles = computed(() => {
  if (!searchQuery.value) return store.state.wellnessCircles
  const sq = searchQuery.value.toLowerCase()
  return store.state.wellnessCircles.filter(c => 
    (c.name && c.name.toLowerCase().includes(sq)) || 
    (c.location && c.location.toLowerCase().includes(sq))
  )
})

// Pagination Calculations
const totalEventPages = computed(() => Math.ceil(filteredYouthEvents.value.length / itemsPerPage))
const totalCirclePages = computed(() => Math.ceil(filteredWellnessCircles.value.length / itemsPerPage))

const paginatedYouthEvents = computed(() => {
  const start = (currentPageEvents.value - 1) * itemsPerPage
  return filteredYouthEvents.value.slice(start, start + itemsPerPage)
})

const paginatedCircles = computed(() => {
  const start = (currentPageCircles.value - 1) * itemsPerPage
  return filteredWellnessCircles.value.slice(start, start + itemsPerPage)
})
</script>

<style scoped>
.card {
  transition: transform 0.2s;
}
.card:hover {
  transform: translateY(-5px);
}
</style>
