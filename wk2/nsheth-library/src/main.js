// import './assets/main.css'
// import './style.css'
// Importing Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css'

import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(PrimeVue, {
    theme: {
        preset: Aura
    }, 
    license: 'eyJpZCI6IjgyYmMxMjhlLTU1YjgtNDVkYi05M2Y0LTk5MDFkZDZjYWYwMCIsInByb2R1Y3QiOiJwcmltZXVpIiwidGllciI6ImNvbW11bml0eSIsInR5cGUiOiJkZXYiLCJpYXQiOjE3ODcyOTgwMzUsImV4cCI6MTgxODgzNDAzNX0.c9xsRGj6buff-CHt7nfdPkMjSLMaIKG9z_TFunrdRkt-fqq7-VBXIrbUK5ByZMQefxJBm0hQjiHDBsekqqmvCw'
})
app.use(router)
app.mount('#app')
