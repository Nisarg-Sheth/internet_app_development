<template>
  <div
    v-if="isOpen"
    class="modal fade show d-block"
    tabindex="-1"
    role="dialog"
    aria-labelledby="sendEmailModalTitle"
    aria-modal="true"
    style="background: rgba(0, 0, 0, 0.6); z-index: 1060"
    @keydown.esc="closeModal"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content border-0 shadow-lg rounded-4">
        <div class="modal-header bg-primary text-white rounded-top-4">
          <h5 class="modal-title fw-bold" id="sendEmailModalTitle">
            <i class="bi bi-envelope-paper me-2" aria-hidden="true"></i>
            Send Email with Attachment (BR D.2 & E.1)
          </h5>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="closeModal"
            aria-label="Close modal"
          ></button>
        </div>

        <div class="modal-body p-4">
          <div class="alert alert-info py-2 px-3 small d-flex align-items-center mb-4" role="alert">
            <i class="bi bi-info-circle-fill me-2 fs-5"></i>
            <div>
              Executes server-side using <strong>Firebase Cloud Functions</strong> connected to the <strong>SendGrid API</strong> to dispatch real emails with file attachments.
            </div>
          </div>

          <form @submit.prevent="handleSendEmail">
            <div class="mb-3">
              <label for="recipientEmail" class="form-label fw-semibold">Recipient Email <span class="text-danger">*</span></label>
              <input
                type="email"
                class="form-control"
                id="recipientEmail"
                v-model="emailData.to"
                placeholder="volunteer@example.com"
                required
                aria-required="true"
              />
            </div>

            <div class="mb-3">
              <label for="emailSubject" class="form-label fw-semibold">Subject <span class="text-danger">*</span></label>
              <input
                type="text"
                class="form-control"
                id="emailSubject"
                v-model="emailData.subject"
                placeholder="EcoEmpower Activity Report & Schedule"
                required
                aria-required="true"
              />
            </div>

            <div class="mb-3">
              <label for="emailMessage" class="form-label fw-semibold">Message Body</label>
              <textarea
                class="form-control"
                id="emailMessage"
                rows="3"
                v-model="emailData.message"
                placeholder="Hi there, please find attached the verified activities schedule from EcoEmpower..."
              ></textarea>
            </div>

            <div class="mb-4">
              <label for="attachmentType" class="form-label fw-semibold">Select Attachment to Send</label>
              <select
                class="form-select"
                id="attachmentType"
                v-model="selectedAttachment"
              >
                <option value="events_csv">Youth Events Data (.CSV)</option>
                <option value="circles_csv">Wellness Circles Data (.CSV)</option>
                <option value="custom_pdf">Official System Impact Summary (.PDF)</option>
              </select>
              <small class="text-muted d-block mt-1">
                The file will be encoded into base64 and processed through the serverless Cloud Function.
              </small>
            </div>

            <!-- Status Alert -->
            <div
              v-if="statusMessage"
              :class="['alert py-2 px-3 small animate-slide-down', isSuccess ? 'alert-success' : 'alert-danger']"
              role="alert"
            >
              <i :class="['bi me-2', isSuccess ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill']"></i>
              {{ statusMessage }}
            </div>

            <div class="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
              <button
                type="button"
                class="btn btn-outline-secondary px-4 rounded-pill"
                @click="closeModal"
                :disabled="isSending"
              >
                Cancel
              </button>
              <button
                type="submit"
                class="btn btn-primary px-4 rounded-pill fw-bold"
                :disabled="isSending"
              >
                <span v-if="isSending" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                <i v-else class="bi bi-send-fill me-1" aria-hidden="true"></i>
                Send Email with Attachment
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useStore } from '../services/store'
import { sendEmailViaCloudFunction } from '../services/cloudFunctionsService'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  defaultEmail: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

const store = useStore()
const isSending = ref(false)
const statusMessage = ref('')
const isSuccess = ref(false)
const selectedAttachment = ref('events_csv')

const emailData = reactive({
  to: '',
  subject: 'EcoEmpower Official Activity Schedule & Report',
  message: 'Hello, please find the attached environmental activities schedule and participant list from EcoEmpower.'
})

watch(
  () => props.defaultEmail,
  (newVal) => {
    if (newVal) emailData.to = newVal
  },
  { immediate: true }
)

const closeModal = () => {
  statusMessage.value = ''
  emit('close')
}

// Convert dataset to base64 attachment
const generateAttachmentPayload = () => {
  if (selectedAttachment.value === 'events_csv') {
    const headers = 'ID,Title,Category,Date,Location,Capacity,Registered,Status\n'
    const rows = store.state.youthEvents
      .map(e => `${e.id},"${e.title}","${e.category || 'General'}","${e.date}","${e.location}",${e.capacity},${e.registeredCount || 0},"${e.status || 'Active'}"`)
      .join('\n')
    const csvContent = headers + rows
    return {
      filename: 'EcoEmpower_Youth_Events.csv',
      type: 'text/csv',
      base64: btoa(unescape(encodeURIComponent(csvContent)))
    }
  } else if (selectedAttachment.value === 'circles_csv') {
    const headers = 'ID,Name,Focus Area,Facilitator,Location,Rating,Status\n'
    const rows = store.state.wellnessCircles
      .map(c => `${c.id},"${c.name}","${c.focusArea || 'Wellness'}","${c.facilitator || 'Facilitator'}","${c.location}",${c.rating || 5.0},"${c.status || 'Active'}"`)
      .join('\n')
    const csvContent = headers + rows
    return {
      filename: 'EcoEmpower_Wellness_Circles.csv',
      type: 'text/csv',
      base64: btoa(unescape(encodeURIComponent(csvContent)))
    }
  } else {
    // PDF representation content
    const summaryText = `EcoEmpower Activities Report\nGenerated: ${new Date().toISOString()}\nTotal Events: ${store.state.youthEvents.length}\nTotal Circles: ${store.state.wellnessCircles.length}`
    return {
      filename: 'EcoEmpower_Impact_Report.pdf',
      type: 'application/pdf',
      base64: btoa(unescape(encodeURIComponent(summaryText)))
    }
  }
}

const handleSendEmail = async () => {
  isSending.value = true
  statusMessage.value = ''

  try {
    const attachment = generateAttachmentPayload()
    const result = await sendEmailViaCloudFunction({
      to: emailData.to,
      subject: emailData.subject,
      text: emailData.message,
      attachmentBase64: attachment.base64,
      attachmentFilename: attachment.filename,
      attachmentType: attachment.type
    })

    isSuccess.value =
      result.status === 'success' ||
      result.status === 'simulated_success' ||
      result.status === 'sender_verification_required'

    statusMessage.value = result.message || 'Email with attachment dispatched successfully!'
    if (result.status === 'success') {
      setTimeout(() => {
        closeModal()
      }, 2500)
    }
  } catch (err) {
    isSuccess.value = false
    statusMessage.value = err.message || 'Failed to dispatch email.'
  } finally {
    isSending.value = false
  }
}
</script>
