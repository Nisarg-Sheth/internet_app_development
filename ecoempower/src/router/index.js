import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import EventsListPage from '../views/EventsListPage.vue'
import EventDetailsPage from '../views/EventDetailsPage.vue'
import CircleDetailsPage from '../views/CircleDetailsPage.vue'

import HomePage from '../views/HomePage.vue'
import UserDashboard from '../views/UserDashboard.vue'
import UserProfile from '../views/UserProfile.vue'
import EcoMapView from '../views/EcoMapView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomePage,
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterPage.vue'),
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: AdminDashboard,
    meta: { requiresAuth: true, role: 'admin' },
  },
  {
    path: '/dashboard',
    name: 'UserDashboard',
    component: UserDashboard,
    meta: { requiresAuth: true, role: 'user' },
  },
  {
    path: '/profile',
    name: 'UserProfile',
    component: UserProfile,
    meta: { requiresAuth: true },
  },
  {
    path: '/event',
    name: 'EventsList',
    component: EventsListPage,
  },
  {
    path: '/map',
    name: 'EcoMap',
    component: EcoMapView,
    meta: { requiresAuth: true },
  },
  {
    path: '/event/:id',
    name: 'EventDetails',
    component: EventDetailsPage,
  },
  {
    path: '/circle/:id',
    name: 'CircleDetails',
    component: CircleDetailsPage,
  },
  {
    path: '/api',
    name: 'ApiEndpoints',
    component: () => import('../views/ApiEndpointsView.vue'),
  },
  {
    path: '/api/event',
    name: 'ApiEvent',
    component: () => import('../views/RawJsonApiView.vue'),
  },
  {
    path: '/api/events',
    redirect: '/api/event',
  },
  {
    path: '/api/impact',
    name: 'ApiImpact',
    component: () => import('../views/RawJsonApiView.vue'),
  },
  {
    path: '/api/community-impact',
    redirect: '/api/impact',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

import { auth, db } from '../services/firebase'
import { useStore } from '../services/store'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

let isAuthReady = false
let authResolve = null
const authPromise = new Promise((resolve) => {
  authResolve = resolve
})

onAuthStateChanged(auth, async (user) => {
  const store = useStore()
  store.setUser(user)

  if (user) {
    try {
      const docSnap = await getDoc(doc(db, 'users', user.uid))
      if (docSnap.exists()) {
        store.setRole(docSnap.data().role)
      } else {
        store.setRole('user')
      }
    } catch (e) {
      console.error('Error fetching user role:', e)
      store.setRole('user')
    }
  } else {
    store.setRole(null)
  }

  if (!isAuthReady) {
    isAuthReady = true
    authResolve()
  }
})

router.beforeEach(async (to, from, next) => {
  if (!isAuthReady) {
    await authPromise
  }

  const store = useStore()
  const user = store.state.user
  const role = store.state.userRole

  if (to.meta.requiresAuth && !user) {
    next('/login')
  } else if (to.meta.role && to.meta.role !== role && user) {
    // If wrong role, redirect to their home
    if (role === 'admin') next('/admin')
    else next('/dashboard')
  } else if (to.path === '/login' && user) {
    if (role === 'admin') next('/admin')
    else next('/dashboard')
  } else {
    next()
  }
})

export default router
