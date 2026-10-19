import { reactive, watch } from 'vue'
import { db } from './firebase'
import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore'
import { mockYouthEvents, mockWellnessCircles } from './mockData'

const STORAGE_KEY_EVENTS = 'ecoempower_events_v3'
const STORAGE_KEY_CIRCLES = 'ecoempower_circles_v3'
const STORAGE_KEY_REVIEWS = 'ecoempower_reviews_v3'
const STORAGE_KEY_SIGNUPS = 'ecoempower_signups_v3'
const STORAGE_KEY_OFFLINE_QUEUE = 'ecoempower_offline_queue_v1'

// Security: clean up any legacy user role key in localStorage
try {
  localStorage.removeItem('ecoempower_user_role')
} catch (e) {}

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
    eventDate: '2026-10-22',
    hours: 4,
    status: 'confirmed',
    bookedAt: '2026-10-01T10:00:00.000Z'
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
    eventDate: '2026-11-12',
    hours: 3.5,
    status: 'confirmed',
    bookedAt: '2026-10-03T14:30:00.000Z'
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
    eventDate: '2026-10-22',
    hours: 4,
    status: 'confirmed',
    bookedAt: '2026-10-04T09:15:00.000Z'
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
    eventDate: '2026-10-28',
    hours: 2.5,
    status: 'confirmed',
    bookedAt: '2026-10-05T11:00:00.000Z'
  }
]

const defaultFocusAreas = {
  1: 'Eco-Mindfulness',
  2: 'Climate Grief',
  3: 'Youth Empowerment',
  4: 'Deep Ecology',
  5: 'Creative Healing'
}
const defaultFacilitators = {
  1: 'Dr. Sarah Lin',
  2: 'Marcus Vance, MPsych',
  3: 'Elena Gomez',
  4: 'Kai Tanaka',
  5: 'Maya Patel'
}

const hydrateCircles = (rawList) => {
  if (!Array.isArray(rawList)) return mockWellnessCircles
  return rawList.map((c) => {
    const fallbackMatch = mockWellnessCircles.find((m) => String(m.id) === String(c.id))
    return {
      ...c,
      focusArea: c.focusArea || fallbackMatch?.focusArea || defaultFocusAreas[c.id] || 'Eco-Mindfulness',
      facilitator: c.facilitator || fallbackMatch?.facilitator || defaultFacilitators[c.id] || 'Community Guide'
    }
  })
}

// Reactive Global State
const state = reactive({
  youthEvents: safeParse(STORAGE_KEY_EVENTS, mockYouthEvents),
  wellnessCircles: hydrateCircles(safeParse(STORAGE_KEY_CIRCLES, mockWellnessCircles)),
  signups: safeParse(STORAGE_KEY_SIGNUPS, defaultSignups),
  offlineQueue: safeParse(STORAGE_KEY_OFFLINE_QUEUE, []),
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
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
watch(() => state.offlineQueue, (val) => localStorage.setItem(STORAGE_KEY_OFFLINE_QUEUE, JSON.stringify(val)), { deep: true })

// Firestore Sync Initializer
let isInitialized = false
export const initFirestoreData = async () => {
  if (isInitialized) return
  isInitialized = true

  // 1. Setup real-time listener for Signups
  try {
    const signupsCol = collection(db, 'signups')
    onSnapshot(signupsCol, (snapshot) => {
      if (!snapshot.empty) {
        const remoteSignups = []
        const seenSignups = new Set()
        snapshot.forEach((docSnap) => {
          const data = docSnap.data()
          // Only deduplicate if status is confirmed
          const dedupKey = `${data.userEmail || ''}_${data.activityId || ''}_${data.eventDate || ''}_${data.status || 'confirmed'}`
          if (seenSignups.has(dedupKey)) {
            // Purge duplicate document from Firestore database in background
            deleteDoc(doc(db, 'signups', docSnap.id)).catch(() => {})
          } else {
            seenSignups.add(dedupKey)
            remoteSignups.push({ id: docSnap.id, ...data })
          }
        })
        state.signups = remoteSignups
      } else {
        state.signups = []
      }
    }, (err) => {
      console.warn('Firestore signups listener notice:', err.message)
    })
  } catch (err) {
    console.warn('Firestore signups init error:', err.message)
  }

  // 2. Setup real-time listener for Events
  try {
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
      console.warn('Firestore events listener notice:', err.message)
    })
  } catch (err) {
    console.warn('Firestore events init error:', err.message)
  }

  // 3. Setup real-time listener for Circles
  try {
    const circlesCol = collection(db, 'circles')
    onSnapshot(circlesCol, (snapshot) => {
      if (!snapshot.empty) {
        const remoteCircles = []
        snapshot.forEach((docSnap) => {
          remoteCircles.push({ id: docSnap.id, ...docSnap.data() })
        })
        state.wellnessCircles = hydrateCircles(remoteCircles)
      }
    }, (err) => {
      console.warn('Firestore circles listener notice:', err.message)
    })
  } catch (err) {
    console.warn('Firestore circles init error:', err.message)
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

    setOnlineStatus: (status) => {
      state.isOnline = !!status
    },

    /**
     * Appointment Booking
     * Allows booking events and wellness circles at any date and time with conflict management.
     */
    signUpForActivity: async ({ activity, user, bookingDate, bookingTime = '09:00', hours = 3, notes = '' }) => {
      if (!activity) {
        throw new Error('Activity data is missing.')
      }
      const email = user?.email || state.user?.email || 'volunteer@ecoempower.org'
      const uid = user?.uid || state.user?.uid || 'guest-uid'
      const userName = user?.displayName || state.user?.displayName || email.split('@')[0]
      const targetDate = bookingDate || activity.date || activity.schedule || new Date().toISOString().split('T')[0]
      const targetTime = bookingTime || '09:00'
      const actId = String(activity.id)

      // 1. Idempotency Check: Prevent duplicate bookings for the same activity and date
      const existingBooking = state.signups.find(
        (s) => s.userEmail === email &&
               String(s.activityId) === actId &&
               s.eventDate === targetDate &&
               s.status === 'confirmed'
      )
      if (existingBooking) {
        return {
          success: true,
          alreadyBooked: true,
          conflict: false,
          signupId: existingBooking.id,
          message: `You are already confirmed for "${activity.title || activity.name}" on ${targetDate}.`
        }
      }

      // 2. Conflict Management: Prevent overlapping commitments with other activities on the same date
      const conflictingBooking = state.signups.find(
        (s) => s.userEmail === email &&
               String(s.activityId) !== actId &&
               s.eventDate === targetDate &&
               s.status === 'confirmed'
      )
      if (conflictingBooking) {
        return {
          success: false,
          conflict: true,
          message: `Schedule Conflict: You already have a session booked for "${conflictingBooking.activityTitle}" on ${targetDate}.`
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
        eventTime: targetTime,
        hours: Number(hours) || 3,
        notes,
        status: 'confirmed',
        bookedAt: new Date().toISOString()
      }

      // Check if network is offline
      const isOfflineMode = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline

      if (isOfflineMode) {
        newSignup.id = 'offline-sgn-' + Date.now()
        newSignup.syncStatus = 'pending_sync'
        if (!state.signups.some((s) => s.id === newSignup.id)) {
          state.signups.unshift(newSignup)
        }
        state.offlineQueue.push({
          type: 'signup',
          data: { ...newSignup },
          timestamp: new Date().toISOString()
        })
        return {
          success: true,
          offline: true,
          conflict: false,
          signupId: newSignup.id,
          message: `Booked in Offline Mode! Saved locally to Local Storage and queued for cloud synchronization.`
        }
      }

      // Online: write to Firestore
      try {
        const docRef = await addDoc(collection(db, 'signups'), newSignup)
        newSignup.id = docRef.id
      } catch (err) {
        console.warn('Firestore write warning (falling back to Local Storage queue):', err.message)
        newSignup.id = 'offline-sgn-' + Date.now()
        newSignup.syncStatus = 'pending_sync'
        state.offlineQueue.push({
          type: 'signup',
          data: { ...newSignup },
          timestamp: new Date().toISOString()
        })
      }

      // Update reactive store & Local Storage immediately (guaranteeing no duplicate entry)
      const alreadyInList = state.signups.some(
        (s) => s.id === newSignup.id ||
               (s.userEmail === newSignup.userEmail &&
                String(s.activityId) === String(newSignup.activityId) &&
                s.eventDate === newSignup.eventDate &&
                s.status === 'confirmed')
      )
      if (!alreadyInList) {
        state.signups.unshift(newSignup)
      }

      const isQueuedOffline = newSignup.syncStatus === 'pending_sync'
      return {
        success: true,
        offline: isQueuedOffline,
        conflict: false,
        signupId: newSignup.id,
        message: isQueuedOffline
          ? `Booked in Offline Mode! Saved locally to Local Storage and queued for cloud synchronization.`
          : `Successfully booked "${newSignup.activityTitle}" for ${targetDate}! (${newSignup.hours} hours logged)`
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
    // Seeding Helper: Populates Firestore events and circles collections if empty (Admin only)
    seedActivitiesIfEmpty: async () => {
      try {
        const eventsCol = collection(db, 'events')
        const existingEvents = await getDocs(eventsCol)
        if (existingEvents.empty) {
          console.log('Seeding initial events into Firestore...')
          for (const ev of mockYouthEvents) {
            await setDoc(doc(db, 'events', String(ev.id)), ev)
          }
        }
      } catch (err) {
        console.warn('Events seeding notice:', err.message)
      }

      try {
        const circlesCol = collection(db, 'circles')
        const existingCircles = await getDocs(circlesCol)
        if (existingCircles.empty) {
          console.log('Seeding initial circles into Firestore...')
          for (const c of mockWellnessCircles) {
            await setDoc(doc(db, 'circles', String(c.id)), c)
          }
        }
      } catch (err) {
        console.warn('Circles seeding notice:', err.message)
      }
    },

    // Youth Events Actions (Online-only for Admins)
    addYouthEvent: async (event) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline modification rejected: Admin actions (creating/updating/deleting events and circles) require an active internet connection to avoid data conflicts. Offline queuing is restricted to user bookings.')
      }
      state.youthEvents.push(event)
      try {
        await setDoc(doc(db, 'events', String(event.id)), event)
      } catch (err) {
        state.youthEvents = state.youthEvents.filter((e) => e.id !== event.id)
        console.error('Firestore event write error:', err)
        throw new Error(`Failed to save event to cloud database: ${err.message}`)
      }
    },

    updateYouthEvent: async (updatedEvent) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline modification rejected: Admin actions (creating/updating/deleting events and circles) require an active internet connection to avoid data conflicts.')
      }
      const prevIdx = state.youthEvents.findIndex((e) => String(e.id) === String(updatedEvent.id))
      const prevCopy = prevIdx !== -1 ? { ...state.youthEvents[prevIdx] } : null
      if (prevIdx !== -1) {
        state.youthEvents[prevIdx] = { ...state.youthEvents[prevIdx], ...updatedEvent }
      }
      try {
        await setDoc(doc(db, 'events', String(updatedEvent.id)), updatedEvent, { merge: true })
      } catch (err) {
        if (prevIdx !== -1 && prevCopy) {
          state.youthEvents[prevIdx] = prevCopy
        }
        console.error('Firestore updateYouthEvent error:', err)
        throw new Error(`Failed to update event in cloud database: ${err.message}`)
      }
    },

    removeYouthEvent: async (id) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline deletion rejected: Deleting events while offline is prohibited to prevent data corruption and orphaned attendee signups.')
      }
      const prevIdx = state.youthEvents.findIndex((e) => e.id === id)
      const prevItem = prevIdx !== -1 ? state.youthEvents[prevIdx] : null
      state.youthEvents = state.youthEvents.filter((e) => e.id !== id)
      try {
        await deleteDoc(doc(db, 'events', String(id)))
      } catch (err) {
        if (prevItem) state.youthEvents.splice(prevIdx, 0, prevItem)
        console.error('Firestore deleteYouthEvent error:', err)
        throw new Error(`Failed to delete event from cloud database: ${err.message}`)
      }
    },

    // Wellness Circles Actions (Online-only for Admins)
    addWellnessCircle: async (circle) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline modification rejected: Admin actions require an active internet connection to avoid data conflicts.')
      }
      state.wellnessCircles.push(circle)
      try {
        await setDoc(doc(db, 'circles', String(circle.id)), circle)
      } catch (err) {
        state.wellnessCircles = state.wellnessCircles.filter((c) => c.id !== circle.id)
        console.error('Firestore circle write error:', err)
        throw new Error(`Failed to save circle to cloud database: ${err.message}`)
      }
    },

    updateWellnessCircle: async (updatedCircle) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline modification rejected: Admin actions require an active internet connection to avoid data conflicts.')
      }
      const prevIdx = state.wellnessCircles.findIndex((c) => String(c.id) === String(updatedCircle.id))
      const prevCopy = prevIdx !== -1 ? { ...state.wellnessCircles[prevIdx] } : null
      if (prevIdx !== -1) {
        state.wellnessCircles[prevIdx] = { ...state.wellnessCircles[prevIdx], ...updatedCircle }
      }
      try {
        await setDoc(doc(db, 'circles', String(updatedCircle.id)), updatedCircle, { merge: true })
      } catch (err) {
        if (prevIdx !== -1 && prevCopy) {
          state.wellnessCircles[prevIdx] = prevCopy
        }
        console.error('Firestore updateWellnessCircle error:', err)
        throw new Error(`Failed to update circle in cloud database: ${err.message}`)
      }
    },

    removeWellnessCircle: async (id) => {
      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Offline deletion rejected: Deleting peer circles while offline is prohibited to prevent data corruption.')
      }
      const prevIdx = state.wellnessCircles.findIndex((c) => c.id === id)
      const prevItem = prevIdx !== -1 ? state.wellnessCircles[prevIdx] : null
      state.wellnessCircles = state.wellnessCircles.filter((c) => c.id !== id)
      try {
        await deleteDoc(doc(db, 'circles', String(id)))
      } catch (err) {
        if (prevItem) state.wellnessCircles.splice(prevIdx, 0, prevItem)
        console.error('Firestore circle delete error:', err)
        throw new Error(`Failed to delete circle from cloud database: ${err.message}`)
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
    },

    syncOfflineQueue: async () => {
      if (state.offlineQueue.length === 0) {
        return { success: true, syncedCount: 0, message: 'Offline queue is empty. All records are synced.' }
      }

      const isOffline = (typeof navigator !== 'undefined' && !navigator.onLine) || !state.isOnline
      if (isOffline) {
        throw new Error('Sync aborted: Network connection is offline. Please reconnect to sync pending bookings.')
      }

      let syncedCount = 0
      const remaining = []
      let lastError = null

      for (const item of state.offlineQueue) {
        if (item.type === 'signup') {
          try {
            const { id: _tempId, syncStatus: _s, ...payload } = item.data
            const docRef = await addDoc(collection(db, 'signups'), payload)
            // Update local state item to reflect official Firestore document ID
            const localItem = state.signups.find(s => s.id === item.data.id)
            if (localItem) {
              localItem.id = docRef.id
              delete localItem.syncStatus
            }
            syncedCount++
          } catch (err) {
            console.error('Failed to sync offline item to Firestore:', err)
            lastError = err
            remaining.push(item)
          }
        }
      }

      state.offlineQueue = remaining
      if (remaining.length > 0) {
        throw new Error(`Sync conflict: ${remaining.length} queued booking(s) could not be synchronized to the cloud database (${lastError?.message || 'Connection failure'}). Records remain safely stored in Local Storage.`)
      }

      return {
        success: true,
        syncedCount,
        remainingCount: 0,
        message: `Successfully synchronized ${syncedCount} offline booking(s) to cloud database!`
      }
    },

    getLocalStorageStats: () => {
      const keys = [
        { label: 'Youth Events Catalog', key: STORAGE_KEY_EVENTS, count: state.youthEvents.length },
        { label: 'Wellness Circles', key: STORAGE_KEY_CIRCLES, count: state.wellnessCircles.length },
        { label: 'Bookings & Signups', key: STORAGE_KEY_SIGNUPS, count: state.signups.length },
        { label: 'Community Reviews', key: STORAGE_KEY_REVIEWS, count: state.reviews.length },
        { label: 'Offline Sync Queue', key: STORAGE_KEY_OFFLINE_QUEUE, count: state.offlineQueue.length }
      ]

      let totalBytes = 0
      const details = keys.map(k => {
        const raw = localStorage.getItem(k.key) || ''
        const bytes = new Blob([raw]).size
        totalBytes += bytes
        return {
          ...k,
          bytes,
          sizeKb: (bytes / 1024).toFixed(2),
          exists: Boolean(raw)
        }
      })

      return {
        totalBytes,
        totalKb: (totalBytes / 1024).toFixed(2),
        details,
        offlineQueueLength: state.offlineQueue.length
      }
    },

    resetLocalStorageToDefaults: () => {
      state.youthEvents = [...mockYouthEvents]
      state.wellnessCircles = [...mockWellnessCircles]
      state.signups = [...defaultSignups]
      state.offlineQueue = []
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(mockYouthEvents))
      localStorage.setItem(STORAGE_KEY_CIRCLES, JSON.stringify(mockWellnessCircles))
      localStorage.setItem(STORAGE_KEY_SIGNUPS, JSON.stringify(defaultSignups))
      localStorage.setItem(STORAGE_KEY_OFFLINE_QUEUE, JSON.stringify([]))
      return { success: true, message: 'Local Storage cache has been restored to default seeds.' }
    }
  }
}
