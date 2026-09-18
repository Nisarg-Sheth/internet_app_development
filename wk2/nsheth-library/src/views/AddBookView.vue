<template>
  <div class="container mt-5">
    <div class="row">
      <div class="col-12 col-md-8 col-lg-6 mx-auto">
        <h1 class="text-center mb-4">Add Book</h1>

        <form class="card card-body shadow-sm" @submit.prevent="addBook">
          <div class="mb-3">
            <label for="isbn" class="form-label">ISBN</label>
            <input
              id="isbn"
              v-model="isbn"
              class="form-control"
              type="text"
              min="0"
              required
            />
          </div>

          <div class="mb-3">
            <label for="name" class="form-label">Book name</label>
            <input
              id="name"
              v-model.trim="name"
              class="form-control"
              type="text"
              required
            />
          </div>

          <div v-if="errorMessage" class="alert alert-danger" role="alert">
            {{ errorMessage }}
          </div>
          <div v-if="successMessage" class="alert alert-success" role="status">
            {{ successMessage }}
          </div>

          <button class="btn btn-primary" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Adding book...' : 'Add book' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { addDoc, collection } from 'firebase/firestore'
import { auth, db } from '../services/firebase'

const isbn = ref('')
const name = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const isSubmitting = ref(false)

const addBook = async () => {
  errorMessage.value = ''
  successMessage.value = ''
  isSubmitting.value = true
  const isbnNumber = Number(isbn.value)

  if (!isbn.value.trim() || isNaN(isbnNumber)) {
    errorMessage.value = 'Please enter a valid ISBN.'
    isSubmitting.value = false
    return
  }

  if (!name.value) {
    errorMessage.value = 'Please enter a book name.'
    isSubmitting.value = false
    return
  }

  if (!auth.currentUser) {
    errorMessage.value = 'Please sign in before adding a book.'
    isSubmitting.value = false
    return
  }

  try {
    await addDoc(collection(db, 'books'), {
      isbn: isbnNumber,
      name: name.value,
    })
    successMessage.value = 'Book added successfully.'
    isbn.value = ''
    name.value = ''
  } catch (error) {
    console.error('Error adding book:', error)
    errorMessage.value = 'Book could not be added.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
