<template>
  <div class="fullcalendar-schedule-container bg-white rounded-4 shadow-sm p-3 border">
    <!-- Calendar Legend -->
    <div class="d-flex justify-content-end align-items-center mb-3 flex-wrap gap-3 small text-muted">
      <template v-if="filterType !== 'user'">
        <div class="d-flex align-items-center gap-1">
          <span class="legend-dot bg-primary"></span>
          <span>Events</span>
        </div>
        <div class="d-flex align-items-center gap-1">
          <span class="legend-dot bg-success"></span>
          <span>Circles</span>
        </div>
      </template>
      <div class="d-flex align-items-center gap-1" v-if="store.state.user">
        <span class="legend-dot bg-warning"></span>
        <span class="text-dark fw-medium">{{ filterType === 'user' ? 'My Scheduled Commitments' : 'My Bookings' }}</span>
      </div>
    </div>

    <!-- FullCalendar Vue3 Component -->
    <div class="fullcalendar-wrapper" ref="calendarWrapper">
      <FullCalendar ref="fullCalendarRef" :options="calendarOptions" />
    </div>

    <!-- Event Quick Detail Modal -->
    <div
      v-if="selectedCalendarEvent"
      class="modal fade show d-block"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      style="background: rgba(0, 0, 0, 0.45); z-index: 1060;"
    >
      <div class="modal-dialog modal-dialog-centered modal-sm">
        <div class="modal-content border-0 shadow rounded-4">
          <div
            class="modal-header text-white rounded-top-4 py-2"
            :class="selectedCalendarEvent.type === 'circle' ? 'bg-success' : (selectedCalendarEvent.type === 'signup' ? 'bg-warning text-dark' : 'bg-primary')"
          >
            <h6 class="modal-title fw-bold mb-0">
              <i class="bi bi-info-circle me-1"></i> Session Details
            </h6>
            <button
              type="button"
              class="btn-close"
              :class="selectedCalendarEvent.type === 'signup' ? '' : 'btn-close-white'"
              @click="selectedCalendarEvent = null"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body p-3">
            <h6 class="fw-bold mb-1">{{ selectedCalendarEvent.title }}</h6>
            <div class="text-muted small mb-2">
              <i class="bi bi-calendar3 me-1"></i>{{ selectedCalendarEvent.start }}
            </div>
            <div class="small mb-2" v-if="selectedCalendarEvent.location">
              <i class="bi bi-geo-alt-fill text-danger me-1"></i>{{ selectedCalendarEvent.location }}
            </div>
            <div class="small text-muted" v-if="selectedCalendarEvent.category">
              <span class="badge bg-light text-dark border">{{ selectedCalendarEvent.category }}</span>
            </div>
          </div>
          <div class="modal-footer p-2 border-0 justify-content-between">
            <button
              v-if="selectedCalendarEvent.id && selectedCalendarEvent.type !== 'signup'"
              class="btn btn-sm btn-outline-primary rounded-pill px-3"
              @click="navigateToActivity(selectedCalendarEvent)"
            >
              View Activity
            </button>
            <button
              type="button"
              class="btn btn-sm btn-secondary rounded-pill px-3 ms-auto"
              @click="selectedCalendarEvent = null"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from '../services/store'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

const props = defineProps({
  initialDate: {
    type: String,
    default: null
  },
  selectedDate: {
    type: String,
    default: null
  },
  filterType: {
    type: String,
    default: 'all' // 'all', 'event', 'circle', 'user'
  },
  height: {
    type: String,
    default: 'auto'
  }
})

const emit = defineEmits(['dateSelect', 'eventClick'])

const router = useRouter()
const store = useStore()
const fullCalendarRef = ref(null)
const calendarWrapper = ref(null)
const selectedCalendarEvent = ref(null)

// Compute FullCalendar events from store
const calendarEvents = computed(() => {
  const list = []

  // 1. Youth Climate Events
  if (props.filterType === 'all' || props.filterType === 'event') {
    store.state.youthEvents.forEach((ev) => {
      if (ev.date) {
        list.push({
          id: `event-${ev.id}`,
          title: `🌱 ${ev.title}`,
          start: ev.date,
          backgroundColor: '#0d6efd',
          borderColor: '#0b5ed7',
          textColor: '#ffffff',
          allDay: true,
          extendedProps: {
            activityId: ev.id,
            type: 'event',
            title: ev.title,
            location: ev.location,
            category: ev.category
          }
        })
      }
    })
  }

  // 2. Wellness Peer Circles
  if (props.filterType === 'all' || props.filterType === 'circle') {
    store.state.wellnessCircles.forEach((c) => {
      const baseDate = c.date || '2026-10-25'
      list.push({
        id: `circle-${c.id}`,
        title: `💚 ${c.name}`,
        start: baseDate,
        backgroundColor: '#198754',
        borderColor: '#157347',
        textColor: '#ffffff',
        allDay: true,
        extendedProps: {
          activityId: c.id,
          type: 'circle',
          title: c.name,
          location: c.location,
          focusArea: c.focusArea,
          facilitator: c.facilitator
        }
      })
    })
  }

  // 3. User Confirmed Registrations (highlighted)
  if (store.state.user) {
    const userEmail = store.state.user.email
    const seenSignupEvents = new Set()
    store.state.signups
      .filter((s) => s.userEmail === userEmail && s.status !== 'cancelled')
      .forEach((s) => {
        const dedupKey = `${s.userEmail}_${s.activityId}_${s.eventDate}`
        if (s.eventDate && !seenSignupEvents.has(dedupKey)) {
          seenSignupEvents.add(dedupKey)
          list.push({
            id: `signup-${s.id}`,
            title: `⭐ Confirmed: ${s.activityTitle}`,
            start: s.eventDate,
            backgroundColor: '#ffc107',
            borderColor: '#e0a800',
            textColor: '#000000',
            allDay: true,
            classNames: ['border-2', 'fw-bold'],
            extendedProps: {
              signupId: s.id,
              type: 'signup',
              title: s.activityTitle,
              hours: s.hours,
              status: s.status
            }
          })
        }
      })
  }

  return JSON.parse(JSON.stringify(list))
})

const handleDateClick = (info) => {
  if (info && info.dateStr) {
    emit('dateSelect', info.dateStr)
  }
}

const handleEventClick = (info) => {
  if (!info || !info.event) return
  const extProps = info.event.extendedProps || {}
  selectedCalendarEvent.value = {
    id: extProps.activityId || extProps.signupId,
    type: extProps.type,
    title: info.event.title,
    start: info.event.startStr,
    location: extProps.location,
    category: extProps.category,
    focusArea: extProps.focusArea,
    facilitator: extProps.facilitator
  }
  emit('eventClick', selectedCalendarEvent.value)
}

const navigateToActivity = (ev) => {
  if (!ev) return
  if (ev.type === 'event') {
    router.push(`/event/${ev.id}`)
  } else if (ev.type === 'circle') {
    router.push(`/circle/${ev.id}`)
  }
  selectedCalendarEvent.value = null
}

// Stable FullCalendar options object using events function provider
const calendarOptions = {
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'dayGridMonth',
  initialDate: props.initialDate || undefined,
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek'
  },
  buttonText: {
    today: 'Today',
    month: 'Month',
    week: 'Week',
    prev: 'Prev',
    next: 'Next'
  },
  buttonHints: {
    prev: 'Previous page',
    next: 'Next page',
    today: 'Current date'
  },
  events: (fetchInfo, successCallback) => {
    successCallback(calendarEvents.value)
  },
  dateClick: handleDateClick,
  eventClick: handleEventClick,
  height: props.height,
  selectable: true,
  displayEventTime: false,
  dayMaxEvents: 3,
  eventTimeFormat: {
    hour: 'numeric',
    minute: '2-digit',
    meridiem: 'short'
  }
}

// WCAG Accessibility Helper for FullCalendar internal DOM elements
const fixCalendarAccessibility = () => {
  if (!calendarWrapper.value) return

  // 1. Fix .fc-more-link (role="button" so aria-expanded is valid, remove empty aria-controls)
  calendarWrapper.value.querySelectorAll('.fc-more-link, .fc-daygrid-more-link').forEach((link) => {
    link.setAttribute('role', 'button')
    if (link.getAttribute('aria-controls') === '') {
      link.removeAttribute('aria-controls')
    }
  })

  // 2. Fix .fc-icon elements with role="img" missing accessible text
  calendarWrapper.value.querySelectorAll('.fc-icon').forEach((icon) => {
    if (icon.getAttribute('role') === 'img' || icon.tagName.toLowerCase() === 'span') {
      if (!icon.getAttribute('aria-label') && !icon.getAttribute('alt')) {
        if (icon.classList.contains('fc-icon-chevron-left')) {
          icon.setAttribute('aria-label', 'Previous month')
        } else if (icon.classList.contains('fc-icon-chevron-right')) {
          icon.setAttribute('aria-label', 'Next month')
        } else {
          icon.setAttribute('aria-hidden', 'true')
        }
      }
    }
  })
}

let accessibilityObserver = null

onMounted(() => {
  fixCalendarAccessibility()
  if (calendarWrapper.value) {
    accessibilityObserver = new MutationObserver(() => {
      fixCalendarAccessibility()
    })
    accessibilityObserver.observe(calendarWrapper.value, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded', 'aria-controls', 'class']
    })
  }
})

onUnmounted(() => {
  if (accessibilityObserver) {
    accessibilityObserver.disconnect()
  }
})

watch(
  calendarEvents,
  () => {
    if (fullCalendarRef.value) {
      const api = fullCalendarRef.value.getApi()
      if (api && typeof api.refetchEvents === 'function') {
        api.refetchEvents()
      }
    }
    setTimeout(fixCalendarAccessibility, 50)
  },
  { deep: true }
)

watch(
  () => props.initialDate,
  (newDate) => {
    if (newDate && fullCalendarRef.value) {
      const api = fullCalendarRef.value.getApi()
      if (api && typeof api.gotoDate === 'function') {
        api.gotoDate(newDate)
      }
    }
    setTimeout(fixCalendarAccessibility, 50)
  }
)
</script>

<style scoped>
.fullcalendar-schedule-container {
  overflow: hidden;
}

.legend-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.fullcalendar-wrapper :deep(.fc) {
  font-family: inherit;
  font-size: 0.88rem;
}

.fullcalendar-wrapper :deep(.fc-header-toolbar) {
  margin-bottom: 1rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.fullcalendar-wrapper :deep(.fc-toolbar-title) {
  font-size: 1.15rem;
  font-weight: 700;
  color: #1e293b;
}

.fullcalendar-wrapper :deep(.fc-button) {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
  color: #334155;
  font-weight: 600;
  border-radius: 9999px !important;
  padding: 0.25rem 0.75rem;
  text-transform: capitalize;
  box-shadow: none;
}

.fullcalendar-wrapper :deep(.fc-button:hover) {
  background-color: #e2e8f0;
  border-color: #94a3b8;
  color: #0f172a;
}

.fullcalendar-wrapper :deep(.fc-button-active),
.fullcalendar-wrapper :deep(.fc-button-primary:not(:disabled).fc-button-active) {
  background-color: #0d6efd !important;
  border-color: #0d6efd !important;
  color: #ffffff !important;
}

.fullcalendar-wrapper :deep(.fc-daygrid-day) {
  cursor: pointer;
  transition: background-color 0.15s ease-in-out;
}

.fullcalendar-wrapper :deep(.fc-daygrid-day:hover) {
  background-color: #f8fafc;
}

.fullcalendar-wrapper :deep(.fc-daygrid-event) {
  border-radius: 6px;
  padding: 2px 5px;
  font-size: 0.78rem;
  margin: 1px 2px;
  cursor: pointer;
}

/* Day Numbers & Inactive Month Day Numbers: WCAG 2.1 AA 4.5:1 Contrast */
.fullcalendar-wrapper :deep(.fc-daygrid-day-number) {
  color: #1e293b !important;
  font-weight: 600;
}

.fullcalendar-wrapper :deep(.fc-day-other .fc-daygrid-day-number),
.fullcalendar-wrapper :deep(.fc-day-other .fc-daygrid-day-top) {
  color: #475569 !important;
  opacity: 1 !important;
}

.fullcalendar-wrapper :deep(.fc-daygrid-more-link) {
  color: #0b5ed7 !important;
  font-weight: 600;
}
</style>
