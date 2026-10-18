<template>
  <div
    v-if="isOpen"
    class="modal fade show d-block"
    tabindex="-1"
    role="dialog"
    aria-labelledby="editModalTitle"
    aria-modal="true"
    style="background: rgba(0, 0, 0, 0.6); z-index: 1060;"
    @keydown.esc="closeModal"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
        <!-- Modal Header -->
        <div class="modal-header bg-dark text-white py-3 px-4">
          <h5 class="modal-title fw-bold d-flex align-items-center" id="editModalTitle">
            <i class="bi bi-pencil-square text-warning me-2 fs-5"></i>
            {{ modalTitle }}
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="closeModal"
            aria-label="Close modal"
          ></button>
        </div>

        <!-- Modal Body Form -->
        <div class="modal-body p-4 bg-light">
          <form @submit.prevent="saveChanges">
            <!-- Event Fields -->
            <div v-if="type === 'event'">
              <div class="mb-3">
                <label for="eventTitle" class="form-label fw-semibold">Event Title <span class="text-danger">*</span></label>
                <input
                  id="eventTitle"
                  type="text"
                  v-model="formData.title"
                  class="form-control"
                  required
                />
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-6">
                  <label for="eventCategory" class="form-label fw-semibold">Category</label>
                  <select id="eventCategory" v-model="formData.category" class="form-select">
                    <option value="Conservation">Conservation</option>
                    <option value="Ocean & Coast">Ocean & Coast</option>
                    <option value="Wellness">Wellness</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Community">Community</option>
                  </select>
                </div>
                <div class="col-12 col-md-6">
                  <label for="eventDate" class="form-label fw-semibold">Date <span class="text-danger">*</span></label>
                  <input
                    id="eventDate"
                    type="date"
                    v-model="formData.date"
                    class="form-control"
                    required
                  />
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-6">
                  <label for="eventLocation" class="form-label fw-semibold">Location <span class="text-danger">*</span></label>
                  <input
                    id="eventLocation"
                    type="text"
                    v-model="formData.location"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-12 col-md-3">
                  <label for="eventCapacity" class="form-label fw-semibold">Capacity</label>
                  <input
                    id="eventCapacity"
                    type="number"
                    v-model.number="formData.capacity"
                    class="form-control"
                    min="1"
                    max="1000"
                  />
                </div>
                <div class="col-12 col-md-3">
                  <label for="eventStatus" class="form-label fw-semibold">Status</label>
                  <select id="eventStatus" v-model="formData.status" class="form-select">
                    <option value="Active">Active</option>
                    <option value="Filling Fast">Filling Fast</option>
                    <option value="Full">Full</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div class="mb-3">
                <label for="eventDescription" class="form-label fw-semibold">Description</label>
                <textarea
                  id="eventDescription"
                  rows="3"
                  v-model="formData.description"
                  class="form-control"
                ></textarea>
              </div>
            </div>

            <!-- Circle Fields -->
            <div v-else-if="type === 'circle'">
              <div class="mb-3">
                <label for="circleName" class="form-label fw-semibold">Circle Name <span class="text-danger">*</span></label>
                <input
                  id="circleName"
                  type="text"
                  v-model="formData.name"
                  class="form-control"
                  required
                />
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-6">
                  <label for="circleFocus" class="form-label fw-semibold">Focus Area</label>
                  <input
                    id="circleFocus"
                    type="text"
                    v-model="formData.focusArea"
                    class="form-control"
                    placeholder="e.g. Anxiety Support, Nature Connection"
                  />
                </div>
                <div class="col-12 col-md-6">
                  <label for="circleFacilitator" class="form-label fw-semibold">Facilitator</label>
                  <input
                    id="circleFacilitator"
                    type="text"
                    v-model="formData.facilitator"
                    class="form-control"
                  />
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-8">
                  <label for="circleLocation" class="form-label fw-semibold">Location <span class="text-danger">*</span></label>
                  <input
                    id="circleLocation"
                    type="text"
                    v-model="formData.location"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-12 col-md-4">
                  <label for="circleStatus" class="form-label fw-semibold">Status</label>
                  <select id="circleStatus" v-model="formData.status" class="form-select">
                    <option value="Active">Active</option>
                    <option value="Filling Fast">Filling Fast</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div class="mb-3">
                <label for="circleDescription" class="form-label fw-semibold">Description</label>
                <textarea
                  id="circleDescription"
                  rows="3"
                  v-model="formData.description"
                  class="form-control"
                ></textarea>
              </div>
            </div>

            <!-- Signup / Registration Fields -->
            <div v-else-if="type === 'signup'">
              <div class="p-3 bg-white border rounded-3 mb-3">
                <div class="d-flex justify-content-between align-items-center">
                  <div>
                    <span class="small text-muted d-block">Volunteer Email:</span>
                    <strong class="text-dark">{{ formData.userEmail }}</strong>
                  </div>
                  <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle px-2 py-1">
                    {{ formData.activityType || 'Activity' }}
                  </span>
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-6">
                  <label for="signupVolunteerName" class="form-label fw-semibold">Volunteer Name</label>
                  <input
                    id="signupVolunteerName"
                    type="text"
                    v-model="formData.userName"
                    class="form-control"
                  />
                </div>
                <div class="col-12 col-md-6">
                  <label for="signupActivityTitle" class="form-label fw-semibold">Activity Title</label>
                  <input
                    id="signupActivityTitle"
                    type="text"
                    v-model="formData.activityTitle"
                    class="form-control"
                    required
                  />
                </div>
              </div>

              <div class="row g-3 mb-3">
                <div class="col-12 col-md-4">
                  <label for="signupDate" class="form-label fw-semibold">Scheduled Date</label>
                  <input
                    id="signupDate"
                    type="date"
                    v-model="formData.eventDate"
                    class="form-control"
                  />
                </div>
                <div class="col-12 col-md-4">
                  <label for="signupHours" class="form-label fw-semibold">Contributed Hours</label>
                  <input
                    id="signupHours"
                    type="number"
                    step="0.5"
                    min="0"
                    max="40"
                    v-model.number="formData.hours"
                    class="form-control"
                    required
                  />
                </div>
                <div class="col-12 col-md-4">
                  <label for="signupStatus" class="form-label fw-semibold">Booking Status</label>
                  <select id="signupStatus" v-model="formData.status" class="form-select">
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div class="mb-3">
                <label for="signupNotes" class="form-label fw-semibold">Volunteer Notes / Special Requests</label>
                <textarea
                  id="signupNotes"
                  rows="2"
                  v-model="formData.notes"
                  class="form-control"
                  placeholder="e.g. Dietary requirements, transport assistance..."
                ></textarea>
              </div>
            </div>

            <!-- Status Alert -->
            <div
              v-if="statusMessage"
              :class="['alert py-2 px-3 small animate-slide-down mt-3', isSuccess ? 'alert-success' : 'alert-danger']"
              role="alert"
            >
              <i :class="['bi me-2', isSuccess ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill']"></i>
              {{ statusMessage }}
            </div>

            <!-- Modal Footer -->
            <div class="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
              <button
                type="button"
                class="btn btn-outline-secondary px-3 rounded-pill"
                @click="closeModal"
                :disabled="isSaving"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary px-4 rounded-pill fw-bold"
                :disabled="isSaving"
              >
                <span v-if="isSaving" class="spinner-border spinner-border-sm me-1" role="status"></span>
                <i v-else class="bi bi-check-lg me-1"></i>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from '../services/store'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'event' // 'event', 'circle', or 'signup'
  },
  item: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['close', 'saved'])

const store = useStore()
const formData = ref({})
const isSaving = ref(false)
const statusMessage = ref('')
const isSuccess = ref(false)

const modalTitle = computed(() => {
  if (props.type === 'event') return 'Edit Youth Climate Event'
  if (props.type === 'circle') return 'Edit Wellness Circle'
  if (props.type === 'signup') return 'Edit Registration & Attendee Details'
  return 'Edit Details'
})

watch(
  () => props.item,
  (newVal) => {
    if (newVal) {
      formData.value = JSON.parse(JSON.stringify(newVal))
    }
  },
  { immediate: true, deep: true }
)

const closeModal = () => {
  statusMessage.value = ''
  emit('close')
}

const saveChanges = async () => {
  isSaving.value = true
  statusMessage.value = ''

  try {
    if (props.type === 'event') {
      await store.updateYouthEvent(formData.value)
      statusMessage.value = 'Youth Event updated successfully!'
    } else if (props.type === 'circle') {
      await store.updateWellnessCircle(formData.value)
      statusMessage.value = 'Wellness Circle updated successfully!'
    } else if (props.type === 'signup') {
      await store.updateSignup(formData.value)
      statusMessage.value = 'Registration details updated successfully!'
    }

    isSuccess.value = true
    emit('saved', formData.value)

    setTimeout(() => {
      closeModal()
    }, 900)
  } catch (err) {
    isSuccess.value = false
    statusMessage.value = `Failed to save changes: ${err.message || 'Unknown error'}`
  } finally {
    isSaving.value = false
  }
}
</script>
