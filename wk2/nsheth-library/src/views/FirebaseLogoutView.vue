<template>
  <div class="container mt-5">
    <div class="row">
      <div class="col-12 col-md-8 col-lg-6 mx-auto">
        <div class="card card-body shadow-sm text-center">
          <h1 class="mb-3">Log out</h1>
          <p v-if="signedOut" class="alert alert-success" role="status">
            You have been signed out.
          </p>
          <p v-else class="mb-3">
            Signed in as {{ userEmail }}.
          </p>
          <button v-if="!signedOut" class="btn btn-danger" type="button" @click="logOut">
            Log out
          </button>
          <RouterLink v-else class="btn btn-primary" to="/fire-sign-in">
            Return to sign in
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { signOut } from 'firebase/auth'
import { auth } from '../services/firebase'

const signedOut = ref(!auth.currentUser)
const userEmail = computed(() => auth.currentUser?.email || 'your account')

const logOut = async () => {
  console.log('Current user before logout:', auth.currentUser)
  await signOut(auth)
  console.log('Current user after logout:', auth.currentUser)
  localStorage.removeItem('library-role')
  signedOut.value = true
}
</script>
