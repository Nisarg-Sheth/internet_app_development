<template>
  <div class="events-list-page container mt-4 mb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <div>
        <h1 class="h2 text-primary fw-bold mb-1">
          <i class="bi bi-compass me-2" aria-hidden="true"></i>Find Activities
        </h1>
        <p class="text-muted mb-0">
          Browse upcoming climate action events and wellness circles.
        </p>
      </div>

      <router-link
        v-if="store.state.user"
        to="/map"
        class="btn btn-outline-success btn-sm rounded-pill px-3 shadow-sm"
      >
        <i class="bi bi-geo-alt-fill me-1"></i> View on Map
      </router-link>
    </div>

    <!-- Quick Filters & Search -->
    <div class="card border-0 shadow-sm rounded-4 mb-4 p-3 bg-light">
      <div class="row g-2 align-items-center">
        <!-- Search Input -->
        <div class="col-12 col-md-6 col-lg-7">
          <div class="input-group">
            <span class="input-group-text bg-white border-end-0">
              <i class="bi bi-search text-muted"></i>
            </span>
            <input
              type="text"
              class="form-control border-start-0"
              placeholder="Search activities by title or location..."
              v-model="searchQuery"
              @input="currentPage = 1"
              aria-label="Search activities"
            />
            <button
              v-if="searchQuery"
              class="btn btn-outline-secondary"
              type="button"
              @click="searchQuery = ''; currentPage = 1"
              aria-label="Clear search"
            >
              <i class="bi bi-x"></i>
            </button>
          </div>
        </div>

        <!-- Filter Pill Tabs -->
        <div class="col-12 col-md-6 col-lg-5">
          <div class="btn-group w-100" role="group" aria-label="Activity filter">
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'all' ? 'btn-primary text-white fw-semibold' : 'btn-white bg-white text-dark border'"
              @click="activeFilter = 'all'; currentPage = 1"
            >
              All ({{ allActivities.length }})
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'events' ? 'btn-primary text-white fw-semibold' : 'btn-white bg-white text-dark border'"
              @click="activeFilter = 'events'; currentPage = 1"
            >
              Events ({{ eventCount }})
            </button>
            <button
              type="button"
              class="btn btn-sm"
              :class="activeFilter === 'circles' ? 'btn-primary text-white fw-semibold' : 'btn-white bg-white text-dark border'"
              @click="activeFilter = 'circles'; currentPage = 1"
            >
              Circles ({{ circleCount }})
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Activities Grid -->
    <div v-if="paginatedActivities.length > 0">
      <div class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
        <div class="col" v-for="item in paginatedActivities" :key="item.type + '-' + item.id">
          <div class="card h-100 shadow-sm border-0 rounded-4">
            <div class="card-body d-flex flex-column">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span
                  class="badge rounded-pill small"
                  :class="item.type === 'event' ? 'bg-primary-subtle text-primary-emphasis border border-primary-subtle' : 'bg-success-subtle text-success-emphasis border border-success-subtle'"
                >
                  <i :class="item.type === 'event' ? 'bi bi-calendar-event me-1' : 'bi bi-heart-pulse me-1'"></i>
                  {{ item.type === 'event' ? 'Youth Event' : 'Wellness Circle' }}
                </span>
                <span class="badge bg-light text-muted border small">{{ item.category || 'General' }}</span>
              </div>

              <h5 class="card-title fw-bold text-dark mb-2">{{ item.title }}</h5>

              <div class="small text-muted mb-2 d-flex flex-column gap-1">
                <span><i class="bi bi-clock me-1"></i> {{ item.schedule || item.date || 'Daily sessions' }}</span>
                <span><i class="bi bi-geo-alt me-1 text-danger"></i> {{ item.location }}</span>
              </div>

              <!-- Rating display -->
              <div class="mb-2 text-warning small d-flex align-items-center gap-1">
                <i v-for="n in 5" :key="n" class="bi" :class="getStarClass(item.reviewKey, n)"></i>
                <span class="text-muted ms-1">({{ getReviewCount(item.reviewKey) }} reviews)</span>
              </div>

              <p class="card-text text-secondary small flex-grow-1 text-truncate">{{ item.description }}</p>

              <div class="mt-3 pt-2 border-top d-flex justify-content-between align-items-center">
                <router-link
                  :to="'/map?activityId=' + item.id + '&type=' + item.type"
                  class="btn btn-sm btn-outline-success rounded-pill px-2"
                  title="View venue on map"
                  aria-label="View on Map"
                >
                  <i class="bi bi-geo-alt me-1"></i>Map
                </router-link>
                <router-link
                  :to="item.type === 'event' ? `/event/${item.id}` : `/circle/${item.id}`"
                  class="btn btn-sm btn-outline-primary rounded-pill px-3"
                >
                  View Details
                </router-link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination Controls -->
      <nav class="mt-4" aria-label="Activities pagination" v-if="totalPages > 1">
        <ul class="pagination justify-content-center">
          <li class="page-item" :class="{ disabled: currentPage === 1 }">
            <button class="page-link" @click="currentPage--" aria-label="Previous page">Previous</button>
          </li>
          <li
            class="page-item"
            v-for="page in totalPages"
            :key="page"
            :class="{ active: currentPage === page }"
          >
            <button class="page-link" @click="currentPage = page">{{ page }}</button>
          </li>
          <li class="page-item" :class="{ disabled: currentPage === totalPages }">
            <button class="page-link" @click="currentPage++" aria-label="Next page">Next</button>
          </li>
        </ul>
      </nav>
    </div>

    <div class="alert alert-info py-4 text-center rounded-4 border-0 shadow-sm" v-else>
      <i class="bi bi-info-circle fs-3 d-block mb-2"></i>
      <h5 class="fw-bold">No activities found</h5>
      <p class="mb-0 text-muted">Try adjusting your search query or switching filters.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../services/store'

const store = useStore()
const searchQuery = ref('')
const activeFilter = ref('all') // 'all' | 'events' | 'circles'
const currentPage = ref(1)
const itemsPerPage = 6

const allActivities = computed(() => {
  const events = (store.state.youthEvents || []).map(e => ({
    ...e,
    type: 'event',
    title: e.title,
    reviewKey: e.id,
  }))
  const circles = (store.state.wellnessCircles || []).map(c => ({
    ...c,
    type: 'circle',
    title: c.name,
    reviewKey: `circle_${c.id}`,
  }))
  return [...events, ...circles]
})

const eventCount = computed(() => (store.state.youthEvents || []).length)
const circleCount = computed(() => (store.state.wellnessCircles || []).length)

const filteredActivities = computed(() => {
  let list = allActivities.value

  if (activeFilter.value === 'events') {
    list = list.filter(i => i.type === 'event')
  } else if (activeFilter.value === 'circles') {
    list = list.filter(i => i.type === 'circle')
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(i =>
      (i.title && i.title.toLowerCase().includes(q)) ||
      (i.location && i.location.toLowerCase().includes(q)) ||
      (i.category && i.category.toLowerCase().includes(q)) ||
      (i.focusArea && i.focusArea.toLowerCase().includes(q)) ||
      (i.facilitator && i.facilitator.toLowerCase().includes(q))
    )
  }

  return list
})

const totalPages = computed(() => Math.ceil(filteredActivities.value.length / itemsPerPage) || 1)

const paginatedActivities = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredActivities.value.slice(start, start + itemsPerPage)
})

const getActivityReviews = (reviewKey) => {
  return (store.state.reviews || []).filter(r => String(r.activityId) === String(reviewKey))
}

const getReviewCount = (reviewKey) => {
  return getActivityReviews(reviewKey).length
}

const getAverageRating = (reviewKey) => {
  const reviews = getActivityReviews(reviewKey)
  if (reviews.length === 0) return 5
  const sum = reviews.reduce((acc, r) => acc + Number(r.rating), 0)
  return sum / reviews.length
}

const getStarClass = (reviewKey, starIndex) => {
  const avg = getAverageRating(reviewKey)
  if (avg >= starIndex) return 'bi-star-fill'
  if (avg >= starIndex - 0.5) return 'bi-star-half'
  return 'bi-star'
}
</script>

<style scoped>
.card {
  transition: transform 0.2s;
}
.card:hover {
  transform: translateY(-4px);
}
</style>
