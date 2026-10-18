import 'temporal-polyfill/global'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'

import { initFirestoreData } from './services/store'

const app = createApp(App)

app.use(router)
app.use(PrimeVue, {
  theme: {
    preset: Aura,
  },
  licenseKey:
    'eyJpZCI6IjgyYmMxMjhlLTU1YjgtNDVkYi05M2Y0LTk5MDFkZDZjYWYwMCIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3ODcyOTgwMzUsImV4cCI6MTgxODgzNDAzNX0.c9xsRGj6buff-CHt7nfdPkMjSLMaIKG9z_TFunrdRkt-fqq7-VBXIrbUK5ByZMQefxJBm0hQjiHDBsekqqmvCw',
})

// Initialize Firestore synchronization
initFirestoreData()

app.mount('#app')

