import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import EventsListPage from '../views/EventsListPage.vue'
import EventDetailsPage from '../views/EventDetailsPage.vue'
import CircleDetailsPage from '../views/CircleDetailsPage.vue'

import HomePage from '../views/HomePage.vue'
import UserDashboard from '../views/UserDashboard.vue'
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
    redirect: '/dashboard',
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
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

let isAuthReady = false
let authResolve = null
const authPromise = new Promise((resolve) => {
  authResolve = resolve
})

onAuthStateChanged(auth, async (user) => {
  const store = useStore()

  if (user) {
    try {
      // Securely verify user role directly from Cloud Firestore
      const docSnap = await getDoc(doc(db, 'users', user.uid))
      if (docSnap.exists() && docSnap.data()?.role) {
        store.setUser(user)
        store.setRole(docSnap.data().role)
      } else {
        // No verified role record in database -> unverified account, sign out
        await signOut(auth)
        store.setUser(null)
        store.setRole(null)
      }
    } catch (e) {
      // Offline / network failure on reload:
      // Zero-trust security policy: role cannot be verified while offline, so log out the user
      console.warn('Security notice: Cannot verify role with cloud database while offline. Logging out.', e.message)
      try {
        await signOut(auth)
      } catch (_) {}
      store.setUser(null)
      store.setRole(null)
    }
  } else {
    store.setUser(null)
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

  // 1. Route requires authentication
  if (to.meta.requiresAuth) {
    if (!user || !role) {
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
    // 2. Strict Role verification
    if (to.meta.role && to.meta.role !== role) {
      if (role === 'admin') return next('/admin')
      if (role === 'user') return next('/dashboard')
      return next('/login')
    }
  }

  // 3. Prevent logged-in users from visiting /login or /register
  if ((to.path === '/login' || to.path === '/register') && user && role) {
    if (role === 'admin') return next('/admin')
    return next('/dashboard')
  }

  next()
})

export default router
