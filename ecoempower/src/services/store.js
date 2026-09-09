import { reactive, watch } from 'vue'

const STORAGE_KEY_EVENTS = 'ecoempower_events'
const STORAGE_KEY_CIRCLES = 'ecoempower_circles'

// Dummy Data exactly as it looks in the Design Report pictures
const defaultYouthEvents = [
  {
    id: 1,
    title: 'Local Park Clean-up',
    date: '2026-10-15',
    location: 'Sunshine West',
    capacity: 50,
    description:
      'Join us to clean up the local park and reduce eco-anxiety through community action.',
  },
  {
    id: 2,
    title: 'Climate Action Workshop',
    date: '2026-11-02',
    location: 'Community Center',
    capacity: 100,
    description:
      'Learn effective ways to advocate for climate action and connect with like-minded youth.',
  },
  {
    id: 3,
    title: 'Tree Planting Drive',
    date: '2026-12-05',
    location: 'National Park',
    capacity: 200,
    description: 'Help us restore native flora and combat deforestation in our local area.',
  },
]

const defaultWellnessCircles = [
  {
    id: 1,
    name: 'Mindful Nature Walk',
    location: 'Botanical Gardens',
    description: 'A guided walk focusing on mindfulness and connecting with nature.',
  },
  {
    id: 2,
    name: 'Eco-Anxiety Support Group',
    location: 'Online via Zoom',
    description: 'A safe space to discuss and manage feelings related to climate change.',
  },
]

// Initialize state from localStorage or fallback to defaults
const state = reactive({
  youthEvents: JSON.parse(localStorage.getItem(STORAGE_KEY_EVENTS)) || defaultYouthEvents,
  wellnessCircles: JSON.parse(localStorage.getItem(STORAGE_KEY_CIRCLES)) || defaultWellnessCircles,
  user: null,
  userRole: null,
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
  }
}
