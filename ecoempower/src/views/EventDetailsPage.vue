<template>
  <div class="event-details-page">
    <h1>{{ event.title }}</h1>
    <p><strong>Date:</strong> {{ event.date }}</p>
    <p><strong>Location:</strong> {{ event.location }}</p>
    <p>{{ event.description }}</p>
    
    <hr />
    
    <h2>Join Mailing List / Alerts</h2>
    <form @submit.prevent="handleSubscribe">
      <div>
        <label for="email">Email Address:</label>
        <input id="email" v-model="emailForm.email" type="email" />
      </div>
      <div>
        <label for="notify">Receive alerts for similar events</label>
        <input id="notify" v-model="emailForm.notify" type="checkbox" />
      </div>
      <button type="submit">Subscribe</button>
    </form>
    <hr />
    
    <h2>Contact Counsellor</h2>
    <form @submit.prevent="handleContact">
      <div>
        <label for="contact-name">Name:</label>
        <input id="contact-name" v-model="contactForm.name" type="text" />
      </div>
      <div>
        <label for="contact-email">Email:</label>
        <input id="contact-email" v-model="contactForm.email" type="email" />
      </div>
      <div>
        <label for="contact-message">Message:</label>
        <textarea id="contact-message" v-model="contactForm.message" rows="4"></textarea>
      </div>
      <button type="submit">Send Message</button>
    </form>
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
