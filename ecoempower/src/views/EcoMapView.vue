<template>
  <div class="eco-map-view container mt-4 mb-5">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
      <div>
        <h1 class="h2 text-success fw-bold mb-1">
          <i class="bi bi-geo-alt-fill me-2" aria-hidden="true"></i>Interactive Map & Navigation (Mapbox)
        </h1>
        <p class="text-muted mb-0">
          Find local climate action venues, search places of interest, and plan eco-friendly routes.
        </p>
      </div>

      <div class="d-flex gap-2">
        <button
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill"
          @click="locateUser"
          :disabled="isLocating"
          aria-label="Use current GPS location"
        >
          <span v-if="isLocating" class="spinner-border spinner-border-sm me-1" role="status"></span>
          <i v-else class="bi bi-crosshair"></i>
          <span>My Location</span>
        </button>
        <button
          class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 shadow-sm rounded-pill"
          @click="resetMapView"
          aria-label="Reset map view"
        >
          <i class="bi bi-arrows-fullscreen"></i>
          <span>Reset View</span>
        </button>
      </div>
    </div>

    <!-- Targeted Activity Venue Notice (linked from Find Activities) -->
    <div
      v-if="selectedTargetVenue"
      class="alert alert-success border-0 shadow-sm rounded-4 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-2 py-3 px-4 animate-fade-in"
      role="status"
    >
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-geo-alt-fill fs-4 text-success" aria-hidden="true"></i>
        <div>
          <span class="small text-muted d-block">Selected Destination Venue:</span>
          <strong class="text-dark">{{ selectedTargetVenue.title || selectedTargetVenue.name }}</strong>
          <span class="text-muted ms-2 small">({{ selectedTargetVenue.location }})</span>
        </div>
      </div>
      <button class="btn btn-success btn-sm rounded-pill px-3 fw-bold" @click="calculateMapboxRoute">
        <i class="bi bi-signpost-split me-1"></i> Get Directions Here
      </button>
    </div>
    <div class="row g-3 mb-4">
      <!-- Feature 1: Mapbox Geocoding Search -->
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm border-0 h-100 rounded-4">
          <div class="card-header bg-white border-0 pt-3 pb-2">
            <h6 class="fw-bold mb-0 text-primary d-flex align-items-center gap-2">
              <i class="bi bi-search" aria-hidden="true"></i>
              Feature 1: Search Places of Interest (Mapbox Geocoding)
            </h6>
          </div>
          <div class="card-body pt-1">
            <form @submit.prevent="searchPlace" class="input-group">
              <label for="mapboxSearchInput" class="visually-hidden">Search place of interest</label>
              <input
                id="mapboxSearchInput"
                type="text"
                v-model="searchQuery"
                class="form-control"
                placeholder="Search venue or address (e.g. Royal Botanic Gardens)..."
                aria-label="Search places with Mapbox Geocoding"
              />
              <button class="btn btn-primary px-3" type="submit" :disabled="isSearching">
                <span v-if="isSearching" class="spinner-border spinner-border-sm" role="status"></span>
                <span v-else><i class="bi bi-search"></i> Find</span>
              </button>
            </form>

            <!-- Quick Suggestions -->
            <div class="mt-2 d-flex gap-2 flex-wrap">
              <span class="small text-muted align-self-center">Popular:</span>
              <button
                v-for="quick in quickPlaces"
                :key="quick.name"
                type="button"
                class="btn btn-sm btn-light border py-0 px-2 rounded-pill small"
                @click="jumpToLocation(quick.lng, quick.lat, quick.name)"
              >
                {{ quick.name }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Feature 2: Mapbox Route Planning & Trip Info -->
      <div class="col-12 col-lg-6">
        <div class="card shadow-sm border-0 h-100 rounded-4">
          <div class="card-header bg-white border-0 pt-3 pb-2">
            <h6 class="fw-bold mb-0 text-success d-flex align-items-center gap-2">
              <i class="bi bi-signpost-split-fill" aria-hidden="true"></i>
              Feature 2: Route Navigation & Trip Info (Mapbox Directions)
            </h6>
          </div>
          <div class="card-body pt-1">
            <div class="row g-2 align-items-center">
              <div class="col-12 col-sm-6">
                <label for="routeStartSelect" class="form-label small mb-1 fw-semibold">Start Location</label>
                <select id="routeStartSelect" v-model="routeStart" class="form-select form-select-sm">
                  <option :value="userCoords ? 'user' : 'melbourne_cbd'">
                    {{ userCoords ? '📍 My Current Location' : '📍 Melbourne Central (CBD)' }}
                  </option>
                  <option value="footscray">Footscray Arts Centre</option>
                  <option value="brunswick">Brunswick Community Hub</option>
                  <option value="st_kilda">St Kilda Beach</option>
                </select>
              </div>

              <div class="col-12 col-sm-6">
                <label for="routeDestSelect" class="form-label small mb-1 fw-semibold">Destination Venue</label>
                <select id="routeDestSelect" v-model="selectedDestId" class="form-select form-select-sm">
                  <option v-for="dest in activityVenues" :key="dest.id" :value="dest.id">
                    {{ dest.title || dest.name }} ({{ dest.location }})
                  </option>
                </select>
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
              <div class="d-flex gap-3">
                <div class="form-check form-check-inline small mb-0">
                  <input class="form-check-input" type="radio" id="modeDriving" value="driving" v-model="travelMode">
                  <label class="form-check-label" for="modeDriving"><i class="bi bi-car-front"></i> Driving</label>
                </div>
                <div class="form-check form-check-inline small mb-0">
                  <input class="form-check-input" type="radio" id="modeWalking" value="walking" v-model="travelMode">
                  <label class="form-check-label" for="modeWalking"><i class="bi bi-person-walking"></i> Walking</label>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-success btn-sm px-3 fw-bold rounded-pill"
                @click="calculateMapboxRoute"
                :disabled="isRouting"
              >
                <span v-if="isRouting" class="spinner-border spinner-border-sm me-1" role="status"></span>
                <i v-else class="bi bi-arrow-right-circle me-1"></i>
                Get Route
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Map & Trip Info Container -->
    <div class="row g-4">
      <div :class="[tripInfo ? 'col-12 col-lg-8' : 'col-12']">
        <div class="card shadow-sm border-0 rounded-4 overflow-hidden">
          <div class="card-header bg-white py-2 px-3 d-flex justify-content-between align-items-center border-0">
            <span class="small fw-semibold text-muted">
              Mapbox GL Map • Showing <strong>{{ activityVenues.length }}</strong> local activity venues
            </span>
            <div class="d-flex gap-2">
              <span class="badge bg-primary text-white"><i class="bi bi-calendar-event me-1"></i>Events</span>
              <span class="badge bg-success text-white"><i class="bi bi-heart-pulse me-1"></i>Circles</span>
            </div>
          </div>
          <!-- Mapbox Map Canvas -->
          <div
            id="mapboxContainer"
            role="region"
            aria-label="Interactive Map showing eco venues and planned navigation routes"
            tabindex="0"
            style="height: 540px; width: 100%;"
          ></div>
        </div>
      </div>

      <!-- Trip Information Panel -->
      <div v-if="tripInfo" class="col-12 col-lg-4 animate-fade-in" role="region" aria-label="Trip summary and carbon offset" aria-live="polite">
        <div class="card shadow-sm border-0 rounded-4 h-100">
          <div class="card-header bg-success text-white rounded-top-4 py-3">
            <h6 class="mb-0 fw-bold d-flex align-items-center">
              <i class="bi bi-speedometer2 me-2 fs-5"></i> Trip Information & Eco Impact
            </h6>
          </div>

          <div class="card-body p-3">
            <div class="row g-2 text-center mb-3">
              <div class="col-6">
                <div class="p-2 bg-light rounded-3 border">
                  <div class="small text-muted fw-semibold">Distance</div>
                  <div class="fs-4 fw-bold text-success">{{ tripInfo.distanceKm }} <small class="fs-6">km</small></div>
                </div>
              </div>
              <div class="col-6">
                <div class="p-2 bg-light rounded-3 border">
                  <div class="small text-muted fw-semibold">Est. Time</div>
                  <div class="fs-4 fw-bold text-primary">{{ tripInfo.durationMins }} <small class="fs-6">mins</small></div>
                </div>
              </div>
            </div>

            <!-- Eco Impact -->
            <div class="alert alert-success py-2 px-3 small rounded-3 mb-3 d-flex align-items-center">
              <i class="bi bi-tree-fill text-success fs-4 me-2"></i>
              <div>
                <strong>Eco Benefit:</strong> Walking, cycling, or transit saves approx.
                <span class="fw-bold text-success">{{ tripInfo.carbonSavedKg }} kg CO₂</span> compared to driving alone!
              </div>
            </div>

            <!-- Turn by Turn directions -->
            <h6 class="fw-bold small text-muted mb-2 text-uppercase">
              <i class="bi bi-sign-turn-right me-1"></i> Directions Summary
            </h6>
            <ol class="list-group list-group-numbered list-group-flush small" style="max-height: 220px; overflow-y: auto;">
              <li
                v-for="(step, sIdx) in tripInfo.steps"
                :key="sIdx"
                class="list-group-item px-1 py-1 text-muted"
              >
                {{ step }}
              </li>
            </ol>
          </div>

          <div class="card-footer bg-white border-0 text-center pb-3">
            <button class="btn btn-outline-secondary btn-sm rounded-pill w-100" @click="clearRoute">
              <i class="bi bi-x-circle me-1"></i> Clear Route
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from '../services/store'

const store = useStore()
const route = useRoute()
const router = useRouter()

// Mapbox Token from .env
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_API_KEY || import.meta.env.VITE_MAPBOX_TOKEN || ''

let map = null
let currentMarkers = []

const searchQuery = ref('')
const isSearching = ref(false)
const isLocating = ref(false)
const isRouting = ref(false)
const userCoords = ref(null)

const routeStart = ref('melbourne_cbd')
const selectedDestId = ref(1)
const travelMode = ref('driving')
const tripInfo = ref(null)

// Default center: Melbourne CBD [lng, lat]
const defaultCenter = [144.9631, -37.8136]
const defaultZoom = 12

const quickPlaces = [
  { name: 'Royal Botanic Gardens', lng: 144.9796, lat: -37.8304 },
  { name: 'CERES Park', lng: 144.9791, lat: -37.7661 },
  { name: 'Brimbank Park', lng: 144.8364, lat: -37.7314 },
  { name: 'St Kilda Beach', lng: 144.9734, lat: -37.8676 }
]

const presetCoordinates = {
  melbourne_cbd: [144.9631, -37.8136],
  footscray: [144.9048, -37.8005],
  brunswick: [144.9602, -37.7712],
  st_kilda: [144.9734, -37.8676]
}

const activityVenues = computed(() => {
  const events = store.state.youthEvents || []
  const circles = store.state.wellnessCircles || []
  return [...events, ...circles]
})

// Specific venue passed via query param (e.g. /map?activityId=1)
const selectedTargetVenue = computed(() => {
  const targetId = route.query.activityId || route.query.eventId
  if (!targetId) return null
  return activityVenues.value.find((v) => String(v.id) === String(targetId)) || null
})

onMounted(() => {
  initMapbox()
})

const initMapbox = () => {
  if (typeof window === 'undefined' || !window.mapboxgl) {
    setTimeout(initMapbox, 300)
    return
  }

  const mapboxgl = window.mapboxgl
  mapboxgl.accessToken = MAPBOX_TOKEN

  map = new mapboxgl.Map({
    container: 'mapboxContainer',
    style: 'mapbox://styles/mapbox/streets-v12',
    center: defaultCenter,
    zoom: defaultZoom
  })

  map.addControl(new mapboxgl.NavigationControl(), 'top-right')

  map.on('load', () => {
    addVenueMarkers()
  })
}

// Render Venue Markers on Mapbox & handle direct linking
const addVenueMarkers = () => {
  if (!map || !window.mapboxgl) return
  const mapboxgl = window.mapboxgl

  // Clear existing markers
  currentMarkers.forEach(m => m.marker.remove())
  currentMarkers = []

  activityVenues.value.forEach((venue) => {
    if (!venue.coordinates || venue.coordinates.length < 2) return

    // venue.coordinates is [lat, lng]; Mapbox requires [lng, lat]
    const lngLat = [venue.coordinates[1], venue.coordinates[0]]
    const isEvent = Boolean(venue.title)
    const pinColor = isEvent ? '#0d6efd' : '#198754'

    // Create custom popup with direct table navigation
    const popupHtml = `
      <div style="font-family: inherit; padding: 4px; min-width: 190px;">
        <span style="background: ${pinColor}; color: white; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: bold;">
          ${isEvent ? 'Youth Event' : 'Wellness Circle'}
        </span>
        <h6 style="margin: 6px 0 2px 0; font-weight: bold;">
          <a href="javascript:void(0)" id="table-title-${venue.id}" style="color: #0d6efd; text-decoration: underline; cursor: pointer;">
            ${venue.title || venue.name}
          </a>
        </h6>
        <p style="margin: 0 0 8px 0; font-size: 12px; color: #555;">${venue.location}</p>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <button id="btn-table-${venue.id}" style="width: 100%; padding: 6px 8px; font-size: 12px; background: #0d6efd; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">
            Go to Table ➔
          </button>
          <button id="nav-mapbox-${venue.id}" style="width: 100%; padding: 4px 8px; font-size: 11px; background: #198754; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: 500;">
            Route Here
          </button>
        </div>
      </div>
    `

    const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(popupHtml)
    popup.on('open', () => {
      setTimeout(() => {
        const tableBtn = document.getElementById(`btn-table-${venue.id}`)
        const titleLink = document.getElementById(`table-title-${venue.id}`)
        const navBtn = document.getElementById(`nav-mapbox-${venue.id}`)

        if (tableBtn) {
          tableBtn.onclick = () => goToTable(venue, isEvent)
        }
        if (titleLink) {
          titleLink.onclick = () => goToTable(venue, isEvent)
        }
        if (navBtn) {
          navBtn.onclick = () => {
            selectedDestId.value = venue.id
            calculateMapboxRoute()
          }
        }
      }, 50)
    })

    const marker = new mapboxgl.Marker({ color: pinColor })
      .setLngLat(lngLat)
      .setPopup(popup)
      .addTo(map)

    marker.getElement().style.cursor = 'pointer'
    marker.getElement().addEventListener('dblclick', (e) => {
      e.stopPropagation()
      goToTable(venue, isEvent)
    })

    currentMarkers.push({ venueId: venue.id, marker, popup, lngLat })
  })

  // If a specific activity was selected from Find Activities, focus on it!
  if (selectedTargetVenue.value && selectedTargetVenue.value.coordinates) {
    selectedDestId.value = selectedTargetVenue.value.id
    const targetLngLat = [
      selectedTargetVenue.value.coordinates[1],
      selectedTargetVenue.value.coordinates[0]
    ]
    map.flyTo({ center: targetLngLat, zoom: 14 })

    const foundItem = currentMarkers.find(
      (m) => String(m.venueId) === String(selectedTargetVenue.value.id)
    )
    if (foundItem) {
      setTimeout(() => {
        foundItem.marker.togglePopup()
      }, 400)
    }
  }
}

// Navigate from map event directly to the table in AdminDashboard
const goToTable = (venue, isEvent) => {
  const targetHash = isEvent ? '#table-events' : '#table-circles'
  const title = venue.title || venue.name || ''

  router.push({
    path: '/admin',
    query: {
      search: title,
      type: isEvent ? 'event' : 'circle',
      activityId: venue.id
    },
    hash: targetHash
  })
}

// Feature 1: Mapbox Geocoding Search
const searchPlace = async () => {
  if (!searchQuery.value.trim()) return
  isSearching.value = true

  try {
    const q = encodeURIComponent(`${searchQuery.value}, Victoria, Australia`)
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${q}.json?access_token=${MAPBOX_TOKEN}&limit=1`
    
    const res = await fetch(url)
    const data = await res.json()

    if (data.features && data.features.length > 0) {
      const feature = data.features[0]
      const [lng, lat] = feature.center
      jumpToLocation(lng, lat, feature.text)
    } else {
      alert('Location not found. Please try another search.')
    }
  } catch (err) {
    console.error('Mapbox geocoding error:', err)
  } finally {
    isSearching.value = false
  }
}

const jumpToLocation = (lng, lat, label) => {
  if (!map || !window.mapboxgl) return
  map.flyTo({ center: [lng, lat], zoom: 14 })

  new window.mapboxgl.Popup()
    .setLngLat([lng, lat])
    .setHTML(`<strong>📍 ${label}</strong><br><span style="font-size: 11px; color: #666;">Searched Location</span>`)
    .addTo(map)
}

// User Location
const locateUser = () => {
  if (!navigator.geolocation) {
    alert('Geolocation is not supported by your browser.')
    return
  }

  isLocating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      isLocating.value = false
      const lng = pos.coords.longitude
      const lat = pos.coords.latitude
      userCoords.value = [lng, lat]
      routeStart.value = 'user'

      if (map && window.mapboxgl) {
        map.flyTo({ center: [lng, lat], zoom: 14 })
        new window.mapboxgl.Marker({ color: '#ffc107' })
          .setLngLat([lng, lat])
          .setPopup(new window.mapboxgl.Popup().setHTML('<strong>📍 You are here</strong>'))
          .addTo(map)
          .togglePopup()
      }
    },
    (err) => {
      isLocating.value = false
      alert(`Could not get GPS location: ${err.message}. Using default.`)
    }
  )
}

// Feature 2: Mapbox Directions API & Trip Information
const calculateMapboxRoute = async () => {
  isRouting.value = true
  tripInfo.value = null

  // Determine start coords [lng, lat]
  let start = presetCoordinates[routeStart.value]
  if (routeStart.value === 'user' && userCoords.value) {
    start = userCoords.value
  } else if (!start) {
    start = defaultCenter
  }

  // Determine dest coords [lng, lat]
  const destItem = activityVenues.value.find(v => v.id === selectedDestId.value)
  if (!destItem || !destItem.coordinates) {
    isRouting.value = false
    alert('Please select a valid destination.')
    return
  }
  const dest = [destItem.coordinates[1], destItem.coordinates[0]]

  try {
    const profile = travelMode.value === 'walking' ? 'walking' : 'driving'
    const url = `https://api.mapbox.com/directions/v5/mapbox/${profile}/${start[0]},${start[1]};${dest[0]},${dest[1]}?geometries=geojson&steps=true&access_token=${MAPBOX_TOKEN}`

    const res = await fetch(url)
    const data = await res.json()

    if (!data.routes || !data.routes.length) {
      throw new Error('No route found.')
    }

    const route = data.routes[0]
    const distanceKm = (route.distance / 1000).toFixed(1)
    const durationMins = Math.round(route.duration / 60)
    const carbonSavedKg = ((route.distance / 1000) * 0.18).toFixed(2)

    // Parse step instructions
    const steps = []
    if (route.legs && route.legs[0] && route.legs[0].steps) {
      route.legs[0].steps.slice(0, 6).forEach((st) => {
        steps.push(st.maneuver.instruction)
      })
    }
    if (steps.length === 0) {
      steps.push(`Proceed towards ${destItem.title || destItem.name} along primary route.`)
    }

    tripInfo.value = {
      distanceKm,
      durationMins,
      carbonSavedKg,
      steps
    }

    // Render route line on Mapbox
    if (map) {
      // Remove old route layer/source if exists
      if (map.getLayer('route-line')) map.removeLayer('route-line')
      if (map.getSource('route-source')) map.removeSource('route-source')

      map.addSource('route-source', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: route.geometry
        }
      })

      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route-source',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': travelMode.value === 'walking' ? '#20c997' : '#0d6efd',
          'line-width': 5,
          'line-opacity': 0.85
        }
      })

      // Fit map to route bounds
      const coordinates = route.geometry.coordinates
      const bounds = coordinates.reduce((b, coord) => b.extend(coord), new window.mapboxgl.LngLatBounds(coordinates[0], coordinates[0]))
      map.fitBounds(bounds, { padding: 60 })
    }
  } catch (err) {
    console.error('Route calculation error:', err)
    // Fallback estimation
    const approxDist = 5.8
    tripInfo.value = {
      distanceKm: approxDist,
      durationMins: travelMode.value === 'walking' ? 68 : 14,
      carbonSavedKg: (approxDist * 0.18).toFixed(2),
      steps: [
        'Depart from starting location onto main corridor.',
        `Continue along arterial roads towards ${destItem.location} (approx ${approxDist} km).`,
        `Arrive at ${destItem.title || destItem.name}.`
      ]
    }
  } finally {
    isRouting.value = false
  }
}

const clearRoute = () => {
  if (map) {
    if (map.getLayer('route-line')) map.removeLayer('route-line')
    if (map.getSource('route-source')) map.removeSource('route-source')
  }
  tripInfo.value = null
  resetMapView()
}

const resetMapView = () => {
  if (map) {
    map.flyTo({ center: defaultCenter, zoom: defaultZoom })
  }
}
</script>

<style scoped>
#mapboxContainer {
  border-radius: 0 0 1rem 1rem;
}
</style>
