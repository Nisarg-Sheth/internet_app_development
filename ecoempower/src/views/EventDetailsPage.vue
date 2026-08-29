<template>
  <div class="event-details-page container mt-4">
    <div class="mb-3">
      <router-link to="/event" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left"></i> Back to Activities
      </router-link>
    </div>
    <div class="row">
      <!-- Event Info -->
      <div class="col-12 col-sm-12 col-md-8 col-lg-8 col-xl-8 col-xxl-8 mb-4">
        <div class="card shadow-sm h-100" v-if="event">
          <div class="card-body">
            <h1 class="card-title text-primary">{{ event.title }}</h1>
            <h6 class="card-subtitle mb-3 text-muted"><i class="bi bi-calendar-event"></i> {{ event.date }} | <i class="bi bi-geo-alt"></i> {{ event.location }} (Capacity: {{ event.capacity }})</h6>
            <p class="card-text mt-4">{{ event.description }}</p>
          </div>
        </div>
        <div class="card shadow-sm h-100" v-else>
          <div class="card-body d-flex justify-content-center align-items-center">
            <h4 class="text-muted">Activity not found.</h4>
          </div>
        </div>
      </div>
      
      <!-- Mailing List Form -->
      <div class="col-12 col-sm-12 col-md-4 col-lg-4 col-xl-4 col-xxl-4 mb-4">
        <div class="card shadow-sm h-100 bg-light">
          <div class="card-body">
            <h4 class="card-title">Join Mailing List</h4>
            <p class="small text-muted">Get updates on similar events</p>
            <form @submit.prevent="submitEmailForm">
              <div class="mb-3">
                <label for="email" class="form-label">Email Address</label>
                <input id="email" v-model="emailForm.email" type="email" class="form-control" @blur="() => validateListEmail(true)" @input="() => validateListEmail(false)" placeholder="name@example.com" />
                <div v-if="emailErrors.email" class="text-danger mt-1 small">{{ emailErrors.email }}</div>
              </div>
              <div class="form-check mb-3">
                <input id="notify" v-model="emailForm.notify" type="checkbox" class="form-check-input" />
                <label for="notify" class="form-check-label">Receive alerts</label>
              </div>
              <button type="submit" class="btn btn-primary w-100">Subscribe</button>
            </form>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Contact Counsellor Form -->
    <div class="row mt-2" v-if="event">
      <div class="col-12 col-sm-12 col-md-8 col-lg-8 col-xl-8 col-xxl-8">
        <div class="card shadow-sm">
          <div class="card-header bg-white">
            <h4 class="mb-0">Contact Counsellor</h4>
          </div>
          <div class="card-body">
            <form @submit.prevent="submitContactForm">
              <div class="row">
                <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6 mb-3">
                  <label for="contact-name" class="form-label">Name</label>
                  <input id="contact-name" v-model="contactForm.name" type="text" class="form-control" @blur="() => validateName(true)" @input="() => validateName(false)" />
                  <div v-if="contactErrors.name" class="text-danger mt-1 small">{{ contactErrors.name }}</div>
                </div>
                <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6 mb-3">
                  <label for="contact-email" class="form-label">Email</label>
                  <input id="contact-email" v-model="contactForm.email" type="email" class="form-control" @blur="() => validateContactEmail(true)" @input="() => validateContactEmail(false)" />
                  <div v-if="contactErrors.email" class="text-danger mt-1 small">{{ contactErrors.email }}</div>
                </div>
              </div>
              <div class="mb-3">
                <label for="contact-message" class="form-label">Message</label>
                <textarea id="contact-message" v-model="contactForm.message" rows="4" class="form-control" @blur="() => validateMessage(true)" @input="() => validateMessage(false)"></textarea>
                <div v-if="contactErrors.message" class="text-danger mt-1 small">{{ contactErrors.message }}</div>
              </div>
              <button type="submit" class="btn btn-secondary">Send Message</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../services/store'
import { useRoute } from 'vue-router'

const store = useStore()
const route = useRoute()

const eventId = parseInt(route.params.id)
const event = computed(() => {
  return store.state.youthEvents.find(e => e.id === eventId)
})

// Email Form Logic
const emailForm = ref({ email: '', notify: false })
const emailErrors = ref({})

const validateListEmail = (blur) => {
  if (blur || emailForm.value.email !== '') {
    if (emailForm.value.email.trim() === '') {
      emailErrors.value.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailForm.value.email)) {
      emailErrors.value.email = 'Please enter a valid email address.'
    } else {
      emailErrors.value.email = ''
    }
  }
}

const submitEmailForm = () => {
  validateListEmail(true)
  if (!emailErrors.value.email) {
    console.log('Subscribed with:', emailForm.value)
    alert('Successfully subscribed!')
    emailForm.value.email = ''
    emailForm.value.notify = false
  }
}

// Contact Form Logic
const contactForm = ref({ name: '', email: '', message: '' })
const contactErrors = ref({})

const validateName = (blur) => {
  if (blur || contactForm.value.name !== '') {
    if (contactForm.value.name.trim() === '') {
      contactErrors.value.name = 'Name is required.'
    } else if (contactForm.value.name.length < 2) {
      contactErrors.value.name = 'Name must be at least 2 characters long.'
    } else if (!/^[a-zA-Z\s]+$/.test(contactForm.value.name)) {
      contactErrors.value.name = 'Name can only contain letters and spaces.'
    } else {
      contactErrors.value.name = ''
    }
  }
}

const validateContactEmail = (blur) => {
  if (blur || contactForm.value.email !== '') {
    if (contactForm.value.email.trim() === '') {
      contactErrors.value.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.value.email)) {
      contactErrors.value.email = 'Please enter a valid email address.'
    } else {
      contactErrors.value.email = ''
    }
  }
}

const validateMessage = (blur) => {
  if (blur || contactForm.value.message !== '') {
    if (contactForm.value.message.trim() === '') {
      contactErrors.value.message = 'Message is required.'
    } else if (contactForm.value.message.length < 10) {
      contactErrors.value.message = 'Message must be at least 10 characters long.'
    } else {
      contactErrors.value.message = ''
    }
  }
}

const submitContactForm = () => {
  validateName(true)
  validateContactEmail(true)
  validateMessage(true)
  
  if (!contactErrors.value.name && !contactErrors.value.email && !contactErrors.value.message) {
    console.log('Contact form submitted:', contactForm.value)
    alert('Message sent successfully!')
    contactForm.value = { name: '', email: '', message: '' }
  }
}
</script>

<style scoped>
</style>
