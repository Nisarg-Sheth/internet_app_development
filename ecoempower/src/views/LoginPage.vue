<template>
  <div class="login-page">
    <h1>Login</h1>
    <form @submit.prevent="handleLogin">
      <div>
        <label for="username">Username:</label>
        <input id="username" v-model="formData.username" type="text" />
      </div>
      <div>
        <label for="password">Password:</label>
        <input id="password" v-model="formData.password" type="password" />
      </div>
      <button type="submit">Submit</button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const formData = ref({
  username: '',
  password: ''
})

const handleLogin = () => {
  console.log('Login form submitted', formData.value)
}
</script>

<style scoped>
/* Styling will be added in Phase 2 */
</style>
