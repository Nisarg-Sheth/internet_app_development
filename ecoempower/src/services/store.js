import { reactive, watch } from 'vue'
import { mockYouthEvents, mockWellnessCircles } from './mockData'

const STORAGE_KEY_EVENTS = 'ecoempower_events_v2'
const STORAGE_KEY_CIRCLES = 'ecoempower_circles_v2'
const STORAGE_KEY_REVIEWS = 'ecoempower_reviews'

const safeParse = (key, fallback) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch (e) {
    console.error(`Error parsing ${key} from localStorage`, e)
    return fallback
  }
}

// Initialize state from localStorage or fallback to rich mock data
const state = reactive({
  youthEvents: safeParse(STORAGE_KEY_EVENTS, mockYouthEvents),
  wellnessCircles: safeParse(STORAGE_KEY_CIRCLES, mockWellnessCircles),
  user: null,
  userRole: null,
  reviews: safeParse(STORAGE_KEY_REVIEWS, [
    // Youth Events
    { id: 'def_1', activityId: 1, userEmail: 'sarah@example.com', rating: 5, text: 'Fantastic event! Really helped my anxiety.', date: '2026-08-10' },
    { id: 'def_2', activityId: 1, userEmail: 'mike@example.com', rating: 4, text: 'Great initiative, well organized.', date: '2026-08-12' },
    { id: 'def_3', activityId: 2, userEmail: 'jess@example.com', rating: 5, text: 'Learned so much about climate action.', date: '2026-08-15' },
    { id: 'def_4', activityId: 3, userEmail: 'tom@example.com', rating: 4, text: 'Loved planting trees today!', date: '2026-08-18' },
    
    // Wellness Circles
    { id: 'def_5', activityId: 'circle_1', userEmail: 'anna@example.com', rating: 5, text: 'Very peaceful and calming.', date: '2026-08-01' },
    { id: 'def_6', activityId: 'circle_1', userEmail: 'ben@example.com', rating: 5, text: 'Exactly the support group I needed.', date: '2026-08-05' },
    { id: 'def_7', activityId: 'circle_2', userEmail: 'clara@example.com', rating: 4, text: 'Good discussion, felt heard.', date: '2026-08-08' }
  ])
})

// Watch for changes and persist to localStorage
watch(
  () => state.youthEvents,
  (newVal) => {
    localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(newVal))
  },
  { deep: true },
)

watch(
  () => state.wellnessCircles,
  (newVal) => {
    localStorage.setItem(STORAGE_KEY_CIRCLES, JSON.stringify(newVal))
  },
  { deep: true },
)

watch(
  () => state.reviews,
  (newVal) => {
    localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(newVal))
  },
  { deep: true },
)

// Store API Actions
export const useStore = () => {
  return {
    state,

    setUser: (user) => {
      state.user = user
    },

    setRole: (role) => {
      state.userRole = role
    },

    // Youth Events Actions
    addYouthEvent: (event) => {
      state.youthEvents.push(event)
    },
    removeYouthEvent: (id) => {
      state.youthEvents = state.youthEvents.filter((e) => e.id !== id)
    },

    // Wellness Circles Actions
    addWellnessCircle: (circle) => {
      state.wellnessCircles.push(circle)
    },
    removeWellnessCircle: (id) => {
      state.wellnessCircles = state.wellnessCircles.filter((c) => c.id !== id)
    },

    // Reviews Actions
    addReview: (review) => {
      state.reviews.push(review)
    },
    updateReview: (review) => {
      const index = state.reviews.findIndex(r => r.id === review.id)
      if (index !== -1) {
        state.reviews[index] = review
      }
    },
  }
}
