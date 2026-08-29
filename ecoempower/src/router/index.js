import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import EventsListPage from '../views/EventsListPage.vue'
import EventDetailsPage from '../views/EventDetailsPage.vue'

import HomePage from '../views/HomePage.vue'
import UserDashboard from '../views/UserDashboard.vue'
import UserProfile from '../views/UserProfile.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard
  },
  {
    path: '/dashboard',
    name: 'UserDashboard',
    component: UserDashboard
  },
  {
    path: '/profile',
    name: 'UserProfile',
    component: UserProfile
  },
  {
    path: '/event',
    name: 'EventsList',
    component: EventsListPage
  },
  {
    path: '/event/:id',
    name: 'EventDetails',
    component: EventDetailsPage
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
