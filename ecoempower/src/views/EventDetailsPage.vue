<template>
  <div class="event-details-page container mt-4">
    <div class="row">
      <!-- Event Info -->
      <div class="col-md-8 mb-4">
        <div class="card shadow-sm h-100">
          <div class="card-body">
            <h1 class="card-title text-primary">{{ event.title }}</h1>
            <h6 class="card-subtitle mb-3 text-muted"><i class="bi bi-calendar-event"></i> {{ event.date }} | <i class="bi bi-geo-alt"></i> {{ event.location }}</h6>
            <p class="card-text mt-4">{{ event.description }}</p>
          </div>
        </div>
      </div>
      
      <!-- Mailing List Form -->
      <div class="col-md-4 mb-4">
        <div class="card shadow-sm h-100 bg-light">
          <div class="card-body">
            <h4 class="card-title">Join Mailing List</h4>
            <p class="small text-muted">Get updates on similar events</p>
            <form @submit.prevent="handleSubscribe">
              <div class="mb-3">
                <label for="email" class="form-label">Email Address</label>
                <input id="email" v-model="emailForm.email" type="email" class="form-control" placeholder="name@example.com" />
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
    <div class="row mt-2">
      <div class="col-md-8">
        <div class="card shadow-sm">
          <div class="card-header bg-white">
            <h4 class="mb-0">Contact Counsellor</h4>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleContact">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <label for="contact-name" class="form-label">Name</label>
                  <input id="contact-name" v-model="contactForm.name" type="text" class="form-control" />
                </div>
                <div class="col-md-6 mb-3">
                  <label for="contact-email" class="form-label">Email</label>
                  <input id="contact-email" v-model="contactForm.email" type="email" class="form-control" />
                </div>
              </div>
              <div class="mb-3">
                <label for="contact-message" class="form-label">Message</label>
                <textarea id="contact-message" v-model="contactForm.message" rows="4" class="form-control"></textarea>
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
import { ref } from 'vue'

const event = ref({
  title: 'Local Park Clean-up',
  date: '2026-10-15',
  location: 'Sunshine West',
  description: 'Join us to clean up the local park and reduce eco-anxiety through community action.'
})

const emailForm = ref({
  email: '',
  notify: false
})

const contactForm = ref({
  name: '',
  email: '',
  message: ''
})

const handleSubscribe = () => {
  console.log('Subscribed with:', emailForm.value)
}

const handleContact = () => {
  console.log('Contact form submitted:', contactForm.value)
}
</script>

<style scoped>
/* Styling will be added in Phase 2 */
</style>
