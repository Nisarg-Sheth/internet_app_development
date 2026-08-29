<template>
  <div class="home-page container mt-4">
    <!-- Hero Section -->
    <div class="p-5 mb-4 bg-light rounded-3 shadow-sm text-center">
      <div class="container-fluid py-5">
        <h1 class="display-5 fw-bold">EcoEmpower Youth</h1>
        <p class="col-12 col-sm-10 col-md-8 col-lg-8 col-xl-6 col-xxl-6 mx-auto fs-4">
          Turn your eco-anxiety into local action and empowerment. Connect with youth climate action events and peer support groups right in your neighborhood.
        </p>
        <router-link to="/event" class="btn btn-primary btn-lg mt-3">Find Local Action</router-link>
      </div>
    </div>

    <!-- About Section -->
    <div class="row align-items-md-stretch mb-4">
      <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6 mb-3 mb-md-0">
        <div class="h-100 p-5 text-bg-dark rounded-3">
          <h2>About Us</h2>
          <p>We provide access to localized peer support via wellness circles to directly counter the paralysis caused by social media doom-scrolling. Our platform bridges the gap between feeling overwhelmed and taking meaningful steps towards climate action.</p>
        </div>
      </div>
      <div class="col-12 col-sm-12 col-md-6 col-lg-6 col-xl-6 col-xxl-6">
        <div class="h-100 p-5 bg-light border rounded-3">
          <h2>How It Works</h2>
          <p>Browse local events to proactively tackle anxiety, or look for peer-support groups in your locality sorted by community ratings. We make it easy to get involved and find your circle.</p>
        </div>
      </div>
    </div>

    <!-- Contact Section -->
    <div class="p-5 mb-4 bg-white border rounded-3 text-center">
      <h2>Contact Us</h2>
      <p>Have questions? Want to list your NGO or event?</p>
      <button class="btn btn-outline-secondary">Get in Touch</button>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style>
