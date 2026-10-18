import { reactive, watch } from 'vue'
import { db } from './firebase'
import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy
} from 'firebase/firestore'
import { mockYouthEvents, mockWellnessCircles } from './mockData'

const STORAGE_KEY_EVENTS = 'ecoempower_events_v3'
const STORAGE_KEY_CIRCLES = 'ecoempower_circles_v3'
const STORAGE_KEY_REVIEWS = 'ecoempower_reviews_v3'
const STORAGE_KEY_SIGNUPS = 'ecoempower_signups_v3'

const safeParse = (key, fallback) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : fallback
  } catch (e) {
    console.error(`Error parsing ${key} from localStorage`, e)
    return fallback
  }
}

// Initial mock signups so user & admin see realistic sample data immediately
const defaultSignups = [
  {
    id: 'sgn-1',
    userId: 'mock-user-1',
    userEmail: 'volunteer@ecoempower.org',
    userName: 'Alex Chen',
    activityId: 1,
    activityType: 'event',
    activityTitle: 'Urban Micro-Forest Planting',
    location: 'Yarra Bend Park, Melbourne',
    eventDate: '2026-08-20',
    hours: 4,
    status: 'confirmed',
    bookedAt: '2026-08-01T10:00:00.000Z'
  },
  {
    id: 'sgn-2',
    userId: 'mock-user-1',
    userEmail: 'volunteer@ecoempower.org',
    userName: 'Alex Chen',
    activityId: 2,
    activityType: 'event',
    activityTitle: 'Coastal Dune Restoration & Clean-Up',
    location: 'St Kilda Foreshore, Melbourne',
    eventDate: '2026-08-24',
    hours: 3.5,
    status: 'confirmed',
    bookedAt: '2026-08-03T14:30:00.000Z'
  },
  {
    id: 'sgn-3',
    userId: 'mock-user-2',
    userEmail: 'sarah@example.com',
    userName: 'Sarah Jenkins',
    activityId: 1,
    activityType: 'event',
    activityTitle: 'Urban Micro-Forest Planting',
    location: 'Yarra Bend Park, Melbourne',
    eventDate: '2026-08-20',
    hours: 4,
    status: 'confirmed',
    bookedAt: '2026-08-04T09:15:00.000Z'
  },
  {
    id: 'sgn-4',
    userId: 'mock-user-3',
    userEmail: 'jess@example.com',
    userName: 'Jess Taylor',
    activityId: 3,
    activityType: 'event',
    activityTitle: 'Youth Climate Anxiety Circle',
    location: 'Brunswick Community Hub, Melbourne',
    eventDate: '2026-08-28',
    hours: 2.5,
    status: 'confirmed',
    bookedAt: '2026-08-05T11:00:00.000Z'
  }
]

// Reactive Global State
const state = reactive({
  youthEvents: safeParse(STORAGE_KEY_EVENTS, mockYouthEvents),
  wellnessCircles: safeParse(STORAGE_KEY_CIRCLES, mockWellnessCircles),
  signups: safeParse(STORAGE_KEY_SIGNUPS, defaultSignups),
  user: null,
  userRole: null,
  isFirestoreSyncing: false,
  reviews: safeParse(STORAGE_KEY_REVIEWS, [
    { id: 'def_1', activityId: 1, userEmail: 'sarah@example.com', rating: 5, text: 'Fantastic event! Really helped my anxiety.', date: '2026-08-10' },
    { id: 'def_2', activityId: 1, userEmail: 'mike@example.com', rating: 4, text: 'Great initiative, well organized.', date: '2026-08-12' },
    { id: 'def_3', activityId: 2, userEmail: 'jess@example.com', rating: 5, text: 'Learned so much about climate action.', date: '2026-08-15' },
    { id: 'def_4', activityId: 3, userEmail: 'tom@example.com', rating: 4, text: 'Loved planting trees today!', date: '2026-08-18' },
    { id: 'def_5', activityId: 'circle_1', userEmail: 'anna@example.com', rating: 5, text: 'Very peaceful and calming.', date: '2026-08-01' },
    { id: 'def_6', activityId: 'circle_1', userEmail: 'ben@example.com', rating: 5, text: 'Exactly the support group I needed.', date: '2026-08-05' },
    { id: 'def_7', activityId: 'circle_2', userEmail: 'clara@example.com', rating: 4, text: 'Good discussion, felt heard.', date: '2026-08-08' }
  ])
})

// Watchers for LocalStorage Persistence
watch(() => state.youthEvents, (val) => localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(val)), { deep: true })
watch(() => state.wellnessCircles, (val) => localStorage.setItem(STORAGE_KEY_CIRCLES, JSON.stringify(val)), { deep: true })
watch(() => state.signups, (val) => localStorage.setItem(STORAGE_KEY_SIGNUPS, JSON.stringify(val)), { deep: true })
watch(() => state.reviews, (val) => localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(val)), { deep: true })

// Firestore Sync Initializer
let isInitialized = false
export const initFirestoreData = async () => {
  if (isInitialized) return
  isInitialized = true

  try {
    // 1. Setup real-time listener for Signups
    const signupsCol = collection(db, 'signups')
    onSnapshot(signupsCol, (snapshot) => {
      if (!snapshot.empty) {
        const remoteSignups = []
        snapshot.forEach((docSnap) => {
          remoteSignups.push({ id: docSnap.id, ...docSnap.data() })
        })
        state.signups = remoteSignups
      }
    }, (err) => {
      console.warn('Firestore signups listener error (falling back to cache):', err)
    })

    // 2. Setup real-time listener for Events
    const eventsCol = collection(db, 'events')
    onSnapshot(eventsCol, (snapshot) => {
      if (!snapshot.empty) {
        const remoteEvents = []
        snapshot.forEach((docSnap) => {
          remoteEvents.push({ id: docSnap.id, ...docSnap.data() })
        })
        state.youthEvents = remoteEvents
      }
    }, (err) => {
      console.warn('Firestore events listener error:', err)
    })

    // Seed events to Firestore if collection is empty
    const existingEvents = await getDocs(eventsCol)
    if (existingEvents.empty) {
      console.log('Seeding initial events into Firestore...')
      for (const ev of mockYouthEvents) {
        await setDoc(doc(db, 'events', String(ev.id)), ev)
      }
    }

    // Seed initial signups to Firestore if empty
    const existingSignups = await getDocs(signupsCol)
    if (existingSignups.empty) {
      console.log('Seeding initial signups into Firestore...')
      for (const sgn of defaultSignups) {
        await setDoc(doc(db, 'signups', sgn.id), sgn)
      }
    }

    // 3. Setup real-time listener for Circles
    const circlesCol = collection(db, 'circles')
    onSnapshot(circlesCol, (snapshot) => {
      if (!snapshot.empty) {
        const remoteCircles = []
        snapshot.forEach((docSnap) => {
          remoteCircles.push({ id: docSnap.id, ...docSnap.data() })
        })
        state.wellnessCircles = remoteCircles
      }
    }, (err) => {
      console.warn('Firestore circles listener error:', err)
    })

    // Seed initial circles to Firestore if empty
    const existingCircles = await getDocs(circlesCol)
    if (existingCircles.empty) {
      console.log('Seeding initial circles into Firestore...')
      for (const c of mockWellnessCircles) {
        await setDoc(doc(db, 'circles', String(c.id)), c)
      }
    }
  } catch (err) {
    console.warn('Firestore initialization notice (operating with local cached data):', err.message)
  }
}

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

    /**
     * Appointment Booking with Conflict Management
     * Checks if user is already booked on the requested date.
     */
    signUpForActivity: async ({ activity, user, bookingDate, hours = 3, notes = '' }) => {
      const email = user?.email || state.user?.email || 'volunteer@ecoempower.org'
      const uid = user?.uid || state.user?.uid || 'guest-uid'
      const userName = user?.displayName || state.user?.displayName || email.split('@')[0]
      const targetDate = bookingDate || activity.date || activity.schedule || '2026-08-25'

      // Booking Constraint: Conflict Check
      const hasConflict = state.signups.some(
        (s) =>
          (s.userId === uid || s.userEmail === email) &&
          s.eventDate === targetDate &&
          s.status === 'confirmed' &&
          String(s.activityId) !== String(activity.id)
      )

      if (hasConflict) {
        const conflictingEvent = state.signups.find(
          (s) =>
            (s.userId === uid || s.userEmail === email) &&
            s.eventDate === targetDate &&
            s.status === 'confirmed'
        )
        return {
          success: false,
          conflict: true,
          message: `Booking Conflict: You are already registered for "${conflictingEvent?.activityTitle || 'another activity'}" on ${targetDate}. To ensure fair participation, overlapping bookings are restricted.`
        }
      }

      // Check duplicate booking for the same activity
      const alreadyBooked = state.signups.some(
        (s) =>
          (s.userId === uid || s.userEmail === email) &&
          String(s.activityId) === String(activity.id) &&
          s.status === 'confirmed'
      )

      if (alreadyBooked) {
        return {
          success: false,
          conflict: false,
          message: 'You are already signed up for this activity!'
        }
      }

      const newSignup = {
        userId: uid,
        userEmail: email,
        userName,
        activityId: activity.id,
        activityType: activity.type || 'event',
        activityTitle: activity.title || activity.name,
        location: activity.location || 'Melbourne, VIC',
        eventDate: targetDate,
        hours: Number(hours) || 3,
        notes,
        status: 'confirmed',
        bookedAt: new Date().toISOString()
      }

      // 1. Write to Firestore
      try {
        const docRef = await addDoc(collection(db, 'signups'), newSignup)
        newSignup.id = docRef.id
      } catch (err) {
        console.warn('Firestore write warning (saved to reactive store & local cache):', err.message)
        newSignup.id = 'sgn-' + Date.now()
      }

      // 2. Update reactive store immediately
      state.signups.unshift(newSignup)

      return {
        success: true,
        conflict: false,
        signupId: newSignup.id,
        message: `Successfully booked "${newSignup.activityTitle}" for ${targetDate}! (${newSignup.hours} hours logged)`
      }
    },

    cancelSignup: async (signupId) => {
      const idx = state.signups.findIndex((s) => s.id === signupId)
      if (idx !== -1) {
        state.signups.splice(idx, 1)
      }
      try {
        await deleteDoc(doc(db, 'signups', signupId))
      } catch (err) {
        console.warn('Firestore cancel signup notice:', err.message)
      }
    },

    updateSignup: async (updatedSignup) => {
      const idx = state.signups.findIndex((s) => String(s.id) === String(updatedSignup.id))
      if (idx !== -1) {
        state.signups[idx] = { ...state.signups[idx], ...updatedSignup }
      }
      try {
        await setDoc(doc(db, 'signups', String(updatedSignup.id)), updatedSignup, { merge: true })
      } catch (err) {
        console.warn('Firestore updateSignup error:', err.message)
      }
    },

    // Youth Events Actions
    addYouthEvent: async (event) => {
      state.youthEvents.push(event)
      try {
        await setDoc(doc(db, 'events', String(event.id)), event)
      } catch (_) {}
    },

    updateYouthEvent: async (updatedEvent) => {
      const idx = state.youthEvents.findIndex((e) => String(e.id) === String(updatedEvent.id))
      if (idx !== -1) {
        state.youthEvents[idx] = { ...state.youthEvents[idx], ...updatedEvent }
      }
      try {
        await setDoc(doc(db, 'events', String(updatedEvent.id)), updatedEvent, { merge: true })
      } catch (err) {
        console.warn('Firestore updateYouthEvent error:', err.message)
      }
    },

    removeYouthEvent: async (id) => {
      state.youthEvents = state.youthEvents.filter((e) => e.id !== id)
      try {
        await deleteDoc(doc(db, 'events', String(id)))
      } catch (_) {}
    },

    // Wellness Circles Actions
    addWellnessCircle: async (circle) => {
      state.wellnessCircles.push(circle)
      try {
        await setDoc(doc(db, 'circles', String(circle.id)), circle)
      } catch (err) {
        console.warn('Firestore circle write notice:', err.message)
      }
    },

    updateWellnessCircle: async (updatedCircle) => {
      const idx = state.wellnessCircles.findIndex((c) => String(c.id) === String(updatedCircle.id))
      if (idx !== -1) {
        state.wellnessCircles[idx] = { ...state.wellnessCircles[idx], ...updatedCircle }
      }
      try {
        await setDoc(doc(db, 'circles', String(updatedCircle.id)), updatedCircle, { merge: true })
      } catch (err) {
        console.warn('Firestore updateWellnessCircle error:', err.message)
      }
    },

    removeWellnessCircle: async (id) => {
      state.wellnessCircles = state.wellnessCircles.filter((c) => c.id !== id)
      try {
        await deleteDoc(doc(db, 'circles', String(id)))
      } catch (err) {
        console.warn('Firestore circle delete notice:', err.message)
      }
    },

    // Reviews Actions
    addReview: (review) => {
      state.reviews.push(review)
    },
    updateReview: (review) => {
      const index = state.reviews.findIndex((r) => r.id === review.id)
      if (index !== -1) {
        state.reviews[index] = review
      }
    }
  }
}
