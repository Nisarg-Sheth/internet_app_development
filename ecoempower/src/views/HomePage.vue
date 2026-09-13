<template>
  <div class="container mt-5">
    
    <!-- Hero Section -->
    <div class="p-5 mb-4 text-center rounded-3 shadow-sm hero-bg text-white">
      <h1 class="display-4 fw-bold">EcoEmpower Youth</h1>
      <p class="fs-4 mt-3 mb-4 mx-auto" style="max-width: 700px;">
        Turn your eco-anxiety into local action. Connect with youth climate events and peer support groups right in your neighborhood.
      </p>
      <router-link to="/login" class="btn btn-light btn-lg text-success fw-bold px-4">Find Local Action</router-link>
    </div>

    <!-- Info Sections -->
    <div class="row g-4 mb-4">
      <div class="col-md-6">
        <div class="p-4 rounded-3 shadow-sm h-100 about-bg text-white">
          <h3 class="fw-bold">About Us</h3>
          <p>We provide localized peer support via wellness circles to counter the paralysis of doom-scrolling. Our platform bridges the gap between feeling overwhelmed and taking meaningful steps.</p>
        </div>
      </div>
      <div class="col-md-6">
        <div class="p-4 rounded-3 shadow-sm h-100 how-bg text-white">
          <h3 class="fw-bold">How It Works</h3>
          <p>Browse local events to tackle anxiety proactively, or look for peer-support groups in your locality. We make it easy to get involved and find your circle.</p>
        </div>
      </div>
    </div>

    <!-- Contact -->
    <div class="p-4 rounded-3 shadow-sm text-center bg-white border">
      <h3 class="fw-bold text-success">Get In Touch</h3>
      <p class="text-muted">Have questions? Want to list your NGO or host an event?</p>
      <button class="btn btn-outline-success px-4">Contact Support</button>
    </div>

  </div>
</template>

<style scoped>
.hero-bg {
  background-color: #20c997; /* Teal */
}
.about-bg {
  background-color: #198754; /* Green */
}
.how-bg {
  background-color: #0dcaf0; /* Cyan */
}
</style>
