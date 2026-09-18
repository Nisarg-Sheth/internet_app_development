import { createRouter, createWebHistory } from 'vue-router'
import LibraryRegistrationForm from '../components/LibraryRegistrationForm.vue'
import FirebaseRegisterView from '../views/FirebaseRegisterView.vue'
import FirebaseSignInView from '../views/FirebaseSignInView.vue'
import FirebaseLogoutView from '../views/FirebaseLogoutView.vue'
import AddBookView from '../views/AddBookView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LibraryRegistrationForm,
    },
    {
      path: '/fire-register',
      name: 'fire-register',
      component: FirebaseRegisterView,
    },
    {
      path: '/fire-sign-in',
      name: 'fire-sign-in',
      component: FirebaseSignInView,
    },
    {
      path: '/fire-logout',
      name: 'fire-logout',
      component: FirebaseLogoutView,
    },
    {
      path: '/addbook',
      name: 'addbook',
      component: AddBookView,
    },
  ],
})

export default router
