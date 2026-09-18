<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './services/firebase'

const currentUser = ref(null)
let unsubscribe

onMounted(() => {
  unsubscribe = onAuthStateChanged(auth, (user) => {
    currentUser.value = user
  })
})

onUnmounted(() => unsubscribe?.())
</script>

<template>
  <main>
    <nav class="navbar navbar-expand navbar-light bg-light mb-4">
      <div class="container">
        <RouterLink class="navbar-brand" to="/">Library</RouterLink>
        <div class="navbar-nav">
          <RouterLink class="nav-link" to="/">Home</RouterLink>
          <RouterLink class="nav-link" to="/fire-register">FireRegister</RouterLink>
          <RouterLink class="nav-link" to="/fire-sign-in">FireSignIn</RouterLink>
          <RouterLink class="nav-link" to="/addbook">Add book</RouterLink>
          <RouterLink v-if="currentUser" class="nav-link" to="/fire-logout">Log out</RouterLink>
        </div>
      </div>
    </nav>
    <RouterView />
  </main>
</template>
