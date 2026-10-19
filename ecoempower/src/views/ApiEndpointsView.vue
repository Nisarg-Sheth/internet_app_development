<template>
  <div class="api-endpoints-page container mt-4 mb-5">
    <!-- Header -->
    <div class="mb-4 text-center">
      <h1 class="h2 text-success fw-bold mb-2">
        <i class="bi bi-cpu me-2" aria-hidden="true"></i>EcoEmpower REST API
      </h1>
      <p class="text-muted mb-0 mx-auto" style="max-width: 650px;">
        Public RESTful web service endpoints. Click on either panel to directly open the live JSON endpoint in your browser.
      </p>
    </div>

    <!-- Two Separate Panels Highlighting Endpoints -->
    <div class="row g-4 justify-content-center">
      <!-- Panel 1: Events API -->
      <div class="col-12 col-lg-6">
        <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden endpoint-panel">
          <div class="card-header bg-success text-white py-3 px-4 d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-white text-success fw-bold">GET</span>
              <code class="text-white fs-6 fw-bold">/api/event</code>
            </div>
          </div>

          <div class="card-body p-4 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex align-items-center gap-2 mb-2">
                <i class="bi bi-calendar-event text-success fs-5"></i>
                <h2 class="h5 fw-bold text-dark mb-0">Youth Activities &amp; Events Endpoint</h2>
              </div>

              <p class="text-muted small mb-3">
                Returns the complete catalog of verified youth climate action volunteer sessions, daily schedules, venue geolocations, and current capacity counts.
              </p>

              <div class="bg-light p-3 rounded-3 border mb-3 small font-monospace text-secondary">
                <div class="fw-bold text-dark mb-1">Expected Response Schema:</div>
                <code class="fw-bold" style="color: #6a1a36 !important;">[ { id, title, category, schedule, location, coordinates, capacity, registeredCount } ]</code>
              </div>
            </div>

            <div class="pt-3 border-top mt-3">
              <router-link
                to="/api/event"
                class="btn btn-success w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 "
              >
                <span>Open /api/event (JSON)</span>
                <i class="bi bi-arrow-right-circle" aria-hidden="true"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Panel 2: Community Impact API -->
      <div class="col-12 col-lg-6">
        <div class="card h-100 border-0 shadow-sm rounded-4 overflow-hidden endpoint-panel">
          <div class="card-header bg-primary text-white py-3 px-4 d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-white text-primary fw-bold">GET</span>
              <code class="text-white fs-6 fw-bold">/api/impact</code>
            </div>
          </div>

          <div class="card-body p-4 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex align-items-center gap-2 mb-2">
                <i class="bi bi-graph-up-arrow text-primary fs-5"></i>
                <h2 class="h5 fw-bold text-dark mb-0">Community Environmental Impact Endpoint</h2>
              </div>

              <p class="text-muted small mb-3">
                Returns aggregated environmental sustainability metrics across all youth volunteer actions, currently a dummy function getting data from cloud functions.
              </p>

              <div class="bg-light p-3 rounded-3 border mb-3 small font-monospace text-secondary">
                <div class="fw-bold text-dark mb-1">Expected Response Schema:</div>
                <code class="fw-bold" style="color: #6a1a36 !important;">{ totalVolunteerHours, totalCommunitySignups, carbonOffsetKg, treesPlanted, wasteDivertedKg, activeProjects }</code>
              </div>
            </div>

            <div class="pt-3 border-top mt-3">
              <router-link
                to="/api/impact"
                class="btn btn-primary w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 shadow-sm"
              >
                <span>Open /api/impact (JSON)</span>
                <i class="bi bi-arrow-right-circle" aria-hidden="true"></i>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Pure documentation & link navigation view
</script>

<style scoped>
.endpoint-panel {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.endpoint-panel:hover {
  transform: translateY(-4px);
  box-shadow: 0 0.5rem 1.5rem rgba(0, 0, 0, 0.08) !important;
}
</style>
