<template>
  <div class="admin-dashboard container mt-4 mb-5">
    <!-- Header Section with Actions -->
    <div class="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
      <div>
        <h1 class="h2 fw-bold text-primary mb-1">
          <i class="bi bi-speedometer2 me-2" aria-hidden="true"></i>Admin Dashboard
        </h1>
        <p class="text-muted mb-0">
          Manage youth activities, support circles, and volunteer registrations.
        </p>
      </div>

      <div class="d-flex gap-2 flex-wrap">
        <button
          type="button"
          class="btn btn-outline-success btn-sm d-flex align-items-center gap-1 shadow-sm"
          @click="triggerSendEmailModal"
          aria-label="Send activity report with attachment via email"
        >
          <i class="bi bi-envelope"></i> Send Email Report
        </button>
      </div>
    </div>

    <!-- Quick Metrics Summary -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-primary text-white p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small fw-semibold text-white">Youth Events</div>
              <div class="fs-3 fw-bold">{{ store.state.youthEvents.length }}</div>
            </div>
            <i class="bi bi-calendar-check fs-1 text-white opacity-75" aria-hidden="true"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-success text-white p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small fw-semibold text-white">Wellness Circles</div>
              <div class="fs-3 fw-bold">{{ store.state.wellnessCircles.length }}</div>
            </div>
            <i class="bi bi-heart-pulse fs-1 text-white opacity-75" aria-hidden="true"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-info text-dark p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small fw-semibold text-dark">Registered Attendees</div>
              <div class="fs-3 fw-bold">{{ store.state.signups.length }}</div>
            </div>
            <i class="bi bi-people-fill fs-1 text-dark opacity-75" aria-hidden="true"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-dark text-white p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small fw-semibold text-white">Total Volunteer Hours</div>
              <div class="fs-3 fw-bold" style="color: #20c997 !important;">{{ totalVolunteerHours }} hrs</div>
            </div>
            <i class="bi bi-clock-history fs-1 text-white opacity-75" aria-hidden="true"></i>
          </div>
        </div>
      </div>
    </div>


    <div class="admin-panels">
      <!-- Lists Section -->
      <div class="panel-lists mb-4">
        <!-- Table View Selector Dropdown -->
        <div class="card border-0 shadow-sm rounded-4 p-3 mb-4 bg-white d-flex flex-row justify-content-between align-items-center flex-wrap gap-3">
          <div class="d-flex align-items-center gap-2">
            <span class="badge bg-primary-subtle text-primary p-2 rounded-3 fs-6">
              <i class="bi bi-table"></i>
            </span>
            <div>
              <label for="tableSelector" class="form-label fw-bold text-dark mb-0 d-block">Activity Datasets</label>
              <small class="text-muted">Select an activity table to view or export</small>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <select
              id="tableSelector"
              class="form-select form-select-sm fw-bold border-primary shadow-sm"
              style="min-width: 280px; padding: 0.5rem 1rem;"
              v-model="activeTable"
              aria-label="Select table to view"
            >
              <option value="events">Youth Climate Events ({{ store.state.youthEvents.length }})</option>
              <option value="circles">Wellness Peer Circles ({{ store.state.wellnessCircles.length }})</option>
              <option value="registrations">Registrations ({{ store.state.signups.length }})</option>
            </select>
          </div>
        </div>

        <!-- Youth Climate Events -->
        <div v-show="activeTable === 'events'" class="card shadow-sm mb-4 border-0 rounded-4 overflow-hidden" id="table-events">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="card-title fw-bold mb-0 text-primary">
                <i class="bi bi-table me-2" aria-hidden="true"></i>Youth Climate Events
              </h5>
              <small class="text-muted">View and manage scheduled events.</small>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-success" @click="exportEventsToCSV" title="Export as CSV">
                <i class="bi bi-filetype-csv me-1"></i>CSV
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="exportEventsToPDF" title="Export as PDF">
                <i class="bi bi-filetype-pdf me-1"></i>PDF
              </button>
            </div>
          </div>

          <DataTable
            :value="store.state.youthEvents"
            paginator
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20]"
            dataKey="id"
            v-model:filters="filtersEvents"
            filterDisplay="row"
            :globalFilterFields="['title', 'category', 'location', 'date', 'status']"
            class="p-datatable-sm"
            responsiveLayout="scroll"
          >
            <template #header>
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 py-2">
                <span class="small text-muted">
                  <i class="bi bi-funnel me-1"></i>Search and filter events
                </span>
                <div class="input-group" style="max-width: 280px;">
                  <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                  <input
                    v-model="filtersEvents['global'].value"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="Global search events..."
                    aria-label="Global search youth events"
                  />
                </div>
              </div>
            </template>
            <template #empty> No matching youth events found. </template>

            <!-- Column 1: Title with Column Search and Clickable Edit -->
            <Column field="title" header="Event Title" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <button
                  type="button"
                  class="btn btn-link text-decoration-none text-primary fw-semibold p-0 text-start d-inline-flex align-items-center gap-1"
                  @click.stop="openEditModal('event', slotProps.data)"
                  title="Click to edit event details"
                >
                  <span>{{ slotProps.data.title }}</span>
                  <i class="bi bi-pencil-square text-muted small ms-1" aria-hidden="true"></i>
                </button>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search title..."
                  aria-label="Search title column"
                />
              </template>
            </Column>

            <!-- Column 2: Category with Column Search -->
            <Column field="category" header="Category" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span class="badge bg-light text-dark border">{{ slotProps.data.category || 'General' }}</span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search category..."
                  aria-label="Search category column"
                />
              </template>
            </Column>

            <!-- Column 3: Date with Column Search -->
            <Column field="date" header="Date" sortable :showFilterMenu="false">
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="YYYY-MM-DD"
                  aria-label="Search date column"
                />
              </template>
            </Column>

            <!-- Column 4: Location with Column Search -->
            <Column field="location" header="Location" sortable :showFilterMenu="false">
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search location..."
                  aria-label="Search location column"
                />
              </template>
            </Column>

            <!-- Column 5: Capacity -->
            <Column field="capacity" header="Capacity" sortable></Column>

            <!-- Column 6: Status with Column Search -->
            <Column field="status" header="Status" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span
                  class="badge"
                  :class="{
                    'bg-success': slotProps.data.status === 'Active',
                    'bg-warning text-dark': slotProps.data.status === 'Filling Fast',
                    'bg-secondary': slotProps.data.status === 'Full' || !slotProps.data.status
                  }"
                >
                  {{ slotProps.data.status || 'Active' }}
                </span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Filter status..."
                  aria-label="Search status column"
                />
              </template>
            </Column>

            <!-- Action Column -->
            <Column header="Action">
              <template #body="slotProps">
                <div class="d-flex gap-1">
                  <button
                    class="btn btn-sm btn-outline-primary"
                    @click.stop="openEditModal('event', slotProps.data)"
                    title="Edit event details"
                    aria-label="Edit event details"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <router-link
                    :to="'/map?activityId=' + slotProps.data.id + '&type=event'"
                    class="btn btn-sm btn-outline-success"
                    title="View on Map"
                    aria-label="View on Map"
                  >
                    <i class="bi bi-geo-alt-fill"></i>
                  </router-link>
                  <button
                    class="btn btn-sm btn-outline-danger"
                    @click="confirmRemoveEvent(slotProps.data.id)"
                    aria-label="Delete event"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>

        <!-- Wellness Circles -->
        <div v-show="activeTable === 'circles'" class="card shadow-sm mb-4 border-0 rounded-4 overflow-hidden" id="table-circles">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="card-title fw-bold mb-0 text-success">
                <i class="bi bi-table me-2" aria-hidden="true"></i>Wellness Peer Circles
              </h5>
              <small class="text-muted">View and manage support circles.</small>
            </div>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-success" @click="exportCirclesToCSV" title="Export as CSV">
                <i class="bi bi-filetype-csv me-1"></i>CSV
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="exportCirclesToPDF" title="Export as PDF">
                <i class="bi bi-filetype-pdf me-1"></i>PDF
              </button>
            </div>
          </div>

          <DataTable
            :value="store.state.wellnessCircles"
            paginator
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20]"
            dataKey="id"
            v-model:filters="filtersCircles"
            filterDisplay="row"
            :globalFilterFields="['name', 'focusArea', 'facilitator', 'location', 'status']"
            class="p-datatable-sm"
            responsiveLayout="scroll"
          >
            <template #header>
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 py-2">
                <span class="small text-muted">
                  <i class="bi bi-funnel me-1"></i>Search and filter well circles
                </span>
                <div class="input-group" style="max-width: 280px;">
                  <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                  <input
                    v-model="filtersCircles['global'].value"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="Global search circles..."
                    aria-label="Global search wellness circles"
                  />
                </div>
              </div>
            </template>
            <template #empty> No matching wellness circles found. </template>

            <!-- Column 1: Name with Column Search and Clickable Edit -->
            <Column field="name" header="Circle Name" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <button
                  type="button"
                  class="btn btn-link text-decoration-none text-success fw-semibold p-0 text-start d-inline-flex align-items-center gap-1"
                  @click.stop="openEditModal('circle', slotProps.data)"
                  title="Click to edit wellness circle details"
                >
                  <span>{{ slotProps.data.name }}</span>
                  <i class="bi bi-pencil-square text-muted small ms-1" aria-hidden="true"></i>
                </button>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search name..."
                  aria-label="Search circle name column"
                />
              </template>
            </Column>

            <!-- Column 2: Focus Area with Column Search -->
            <Column field="focusArea" header="Focus Area" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span class="badge bg-success-subtle text-success-emphasis border border-success-subtle">
                  {{ slotProps.data.focusArea || 'Eco-Support' }}
                </span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search focus..."
                  aria-label="Search focus area column"
                />
              </template>
            </Column>

            <!-- Column 3: Facilitator with Column Search -->
            <Column field="facilitator" header="Facilitator" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span class="text-dark fw-medium">
                  <i class="bi bi-person-heart text-success me-1"></i>{{ slotProps.data.facilitator || 'Community Guide' }}
                </span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search facilitator..."
                  aria-label="Search facilitator column"
                />
              </template>
            </Column>

            <!-- Column 4: Location with Column Search -->
            <Column field="location" header="Location / Mode" sortable :showFilterMenu="false">
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search location..."
                  aria-label="Search location column"
                />
              </template>
            </Column>

            <!-- Column 5: Rating -->
            <Column field="rating" header="Rating" sortable>
              <template #body="slotProps">
                <span class="text-warning fw-semibold">
                  <i class="bi bi-star-fill me-1"></i>{{ slotProps.data.rating || '5.0' }}
                </span>
              </template>
            </Column>

            <!-- Column 6: Status with Column Search -->
            <Column field="status" header="Status" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span
                  class="badge"
                  :class="{
                    'bg-success': slotProps.data.status === 'Active',
                    'bg-warning text-dark': slotProps.data.status === 'Filling Fast',
                    'bg-secondary': slotProps.data.status === 'Full' || !slotProps.data.status
                  }"
                >
                  {{ slotProps.data.status || 'Active' }}
                </span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Filter status..."
                  aria-label="Search circle status column"
                />
              </template>
            </Column>

            <!-- Action Column -->
            <Column header="Action">
              <template #body="slotProps">
                <div class="d-flex gap-1">
                  <button
                    class="btn btn-sm btn-outline-primary"
                    @click.stop="openEditModal('circle', slotProps.data)"
                    title="Edit wellness circle details"
                    aria-label="Edit wellness circle details"
                  >
                    <i class="bi bi-pencil"></i>
                  </button>
                  <router-link
                    :to="'/map?activityId=' + slotProps.data.id + '&type=circle'"
                    class="btn btn-sm btn-outline-success"
                    title="View on Map"
                    aria-label="View on Map"
                  >
                    <i class="bi bi-geo-alt-fill"></i>
                  </router-link>
                  <button
                    class="btn btn-sm btn-outline-danger"
                    @click="confirmRemoveCircle(slotProps.data.id)"
                    aria-label="Delete wellness circle"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>

        <!-- Activity Registrations & Attendees -->
        <div v-show="activeTable === 'registrations'" class="card shadow-sm mb-4 border-0 rounded-4 overflow-hidden" id="table-registrations">
          <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <h5 class="card-title fw-bold mb-0 text-success d-flex align-items-center gap-2">
                <i class="bi bi-people-fill"></i>Volunteer Registrations & Attendees
              </h5>
              <small class="text-muted">Filter attendees, export records, or email volunteers.</small>
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-sm btn-outline-success" @click="exportSignupsToCSV" title="Export as CSV">
                <i class="bi bi-filetype-csv me-1"></i>CSV
              </button>
              <button class="btn btn-sm btn-outline-danger" @click="exportSignupsToPDF" title="Export as PDF">
                <i class="bi bi-filetype-pdf me-1"></i>PDF
              </button>
            </div>
          </div>

          <DataTable
            :value="store.state.signups"
            paginator
            :rows="10"
            :rowsPerPageOptions="[5, 10, 20]"
            dataKey="id"
            v-model:filters="filtersSignups"
            filterDisplay="row"
            :globalFilterFields="['userEmail', 'userName', 'activityTitle', 'eventDate', 'status']"
            class="p-datatable-sm"
            responsiveLayout="scroll"
          >
            <template #header>
              <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 py-2">
                <span class="small text-muted">
                  <i class="bi bi-funnel me-1"></i>Filter attendees
                </span>
                <div class="input-group" style="max-width: 280px;">
                  <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
                  <input
                    v-model="filtersSignups['global'].value"
                    type="text"
                    class="form-control form-control-sm"
                    placeholder="Global search attendees..."
                    aria-label="Global search attendees"
                  />
                </div>
              </div>
            </template>
            <template #empty> No matching attendee registrations found. </template>

            <!-- Column 1: Volunteer Info (Clickable to edit) -->
            <Column field="userEmail" header="Volunteer" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <button
                  type="button"
                  class="btn btn-link text-decoration-none p-0 text-start"
                  @click.stop="openEditModal('signup', slotProps.data)"
                  title="Click to edit volunteer registration details"
                >
                  <span class="fw-semibold text-primary d-inline-flex align-items-center gap-1">
                    {{ slotProps.data.userName || slotProps.data.userEmail?.split('@')[0] }}
                    <i class="bi bi-pencil-square text-muted small" aria-hidden="true"></i>
                  </span>
                  <small class="d-block text-muted">{{ slotProps.data.userEmail }}</small>
                </button>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search email..."
                  aria-label="Search volunteer column"
                />
              </template>
            </Column>

            <!-- Column 2: Activity Title (Clickable to edit) -->
            <Column field="activityTitle" header="Registered Activity" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <button
                  type="button"
                  class="btn btn-link text-decoration-none p-0 text-start"
                  @click.stop="openEditModal('signup', slotProps.data)"
                  title="Click to edit registration details"
                >
                  <span class="fw-medium text-dark">{{ slotProps.data.activityTitle }}</span>
                  <span class="badge bg-light text-muted border ms-2 small">{{ slotProps.data.activityType || 'event' }}</span>
                </button>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Search activity..."
                  aria-label="Search registered activity column"
                />
              </template>
            </Column>

            <!-- Column 3: Date -->
            <Column field="eventDate" header="Activity Date" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span class="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle">{{ slotProps.data.eventDate }}</span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="YYYY-MM-DD"
                  aria-label="Search event date column"
                />
              </template>
            </Column>

            <!-- Column 4: Hours -->
            <Column field="hours" header="Hours" sortable>
              <template #body="slotProps">
                <span class="fw-bold text-success">{{ slotProps.data.hours || 4 }} hrs</span>
              </template>
            </Column>

            <!-- Column 5: Status -->
            <Column field="status" header="Status" sortable :showFilterMenu="false">
              <template #body="slotProps">
                <span
                  class="badge"
                  :class="slotProps.data.status === 'confirmed' ? 'bg-success' : 'bg-secondary'"
                >
                  {{ slotProps.data.status || 'confirmed' }}
                </span>
              </template>
              <template #filter="{ filterModel, filterCallback }">
                <input
                  type="text"
                  v-model="filterModel.value"
                  @input="filterCallback()"
                  class="form-control form-control-sm"
                  placeholder="Filter status..."
                  aria-label="Search signup status column"
                />
              </template>
            </Column>

            <!-- Column 6: Action -->
            <Column header="Action">
              <template #body="slotProps">
                <div class="d-flex gap-1 flex-wrap">
                  <button
                    class="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                    @click.stop="openEditModal('signup', slotProps.data)"
                    title="Edit registration & signup details"
                    aria-label="Edit registration & signup details"
                  >
                    <i class="bi bi-pencil me-1"></i>Edit
                  </button>
                  <button
                    class="btn btn-sm btn-outline-success rounded-pill py-0 px-2"
                    @click="emailSpecificAttendee(slotProps.data.userEmail)"
                    title="Send email to this volunteer"
                  >
                    <i class="bi bi-envelope me-1"></i>Email
                  </button>
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
      </div>

      <!-- Add Form Section (WCAG Accessible) -->
      <div class="panel-form">
        <div class="card shadow-sm sticky-top border-0 rounded-4" style="top: 20px">
          <div class="card-header bg-primary text-white rounded-top-4 py-3">
            <h5 class="card-title h6 mb-0 fw-bold">
              <i class="bi bi-plus-circle me-1" aria-hidden="true"></i> Add New Activity
            </h5>
          </div>
          <div class="card-body p-4">
            <form @submit.prevent="submitForm" novalidate>
              <div class="mb-3">
                <label for="activityType" class="form-label fw-semibold">Activity Type <span class="text-danger">*</span></label>
                <select class="form-select" id="activityType" v-model="newActivity.type" aria-required="true">
                  <option value="event">Youth Event</option>
                  <option value="circle">Wellness Circle</option>
                </select>
              </div>

              <!-- Title / Circle Name -->
              <div class="mb-3">
                <label for="activityTitle" class="form-label fw-semibold">
                  {{ newActivity.type === 'circle' ? 'Circle Name' : 'Activity Title' }} <span class="text-danger">*</span>
                </label>
                <input
                  type="text"
                  class="form-control"
                  id="activityTitle"
                  v-model="newActivity.title"
                  @blur="() => validateTitle(true)"
                  @input="() => validateTitle(false)"
                  :class="{ 'is-invalid': errors.title, 'is-valid': newActivity.title && !errors.title }"
                  :placeholder="newActivity.type === 'circle' ? 'e.g. Mindful Nature Walk' : 'e.g. Coastal Cleanup Drive'"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.title)"
                  aria-describedby="titleError"
                />
                <div v-if="errors.title" id="titleError" class="text-danger mt-1 small" role="alert">
                  {{ errors.title }}
                </div>
              </div>

              <!-- Focus Area & Facilitator (Only for Wellness Circle) -->
              <div class="row g-2 mb-3" v-if="newActivity.type === 'circle'">
                <div class="col-12 col-md-6">
                  <label for="circleFocusArea" class="form-label fw-semibold">Focus Area <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    id="circleFocusArea"
                    v-model="newActivity.focusArea"
                    @blur="() => validateFocusArea(true)"
                    @input="() => validateFocusArea(false)"
                    :class="{ 'is-invalid': errors.focusArea, 'is-valid': newActivity.focusArea && !errors.focusArea }"
                    placeholder="e.g. Climate Grief, Eco-Mindfulness"
                    aria-required="true"
                    :aria-invalid="Boolean(errors.focusArea)"
                    aria-describedby="focusAreaError"
                  />
                  <div v-if="errors.focusArea" id="focusAreaError" class="text-danger mt-1 small" role="alert">
                    {{ errors.focusArea }}
                  </div>
                </div>
                <div class="col-12 col-md-6">
                  <label for="circleFacilitator" class="form-label fw-semibold">Facilitator <span class="text-danger">*</span></label>
                  <input
                    type="text"
                    class="form-control"
                    id="circleFacilitator"
                    v-model="newActivity.facilitator"
                    @blur="() => validateFacilitator(true)"
                    @input="() => validateFacilitator(false)"
                    :class="{ 'is-invalid': errors.facilitator, 'is-valid': newActivity.facilitator && !errors.facilitator }"
                    placeholder="e.g. Dr. Sarah Lin"
                    aria-required="true"
                    :aria-invalid="Boolean(errors.facilitator)"
                    aria-describedby="facilitatorError"
                  />
                  <div v-if="errors.facilitator" id="facilitatorError" class="text-danger mt-1 small" role="alert">
                    {{ errors.facilitator }}
                  </div>
                </div>
              </div>

              <!-- Date Picker with current datetime validation -->
              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityDate" class="form-label fw-semibold">Date <span class="text-danger">*</span></label>
                <input
                  type="date"
                  class="form-control"
                  id="activityDate"
                  v-model="newActivity.date"
                  :min="minDate"
                  @blur="() => validateDate(true)"
                  @input="() => validateDate(false)"
                  :class="{ 'is-invalid': errors.date, 'is-valid': newActivity.date && !errors.date }"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.date)"
                  aria-describedby="dateError"
                />
                <div v-if="errors.date" id="dateError" class="text-danger mt-1 small" role="alert">
                  {{ errors.date }}
                </div>  
              </div>

              <!-- Location -->
              <div class="mb-3">
                <label for="activityLocation" class="form-label fw-semibold">Location <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  id="activityLocation"
                  v-model="newActivity.location"
                  @blur="() => validateLocation(true)"
                  @input="() => validateLocation(false)"
                  :class="{ 'is-invalid': errors.location, 'is-valid': newActivity.location && !errors.location }"
                  placeholder="e.g. Royal Botanic Gardens, Melbourne"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.location)"
                  aria-describedby="locError"
                />
                <div v-if="errors.location" id="locError" class="text-danger mt-1 small" role="alert">
                  {{ errors.location }}
                </div>
              </div>

              <!-- Capacity (for Youth Events) -->
              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityCapacity" class="form-label fw-semibold">Capacity (1 - 500) <span class="text-danger">*</span></label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  class="form-control"
                  id="activityCapacity"
                  v-model="newActivity.capacity"
                  @blur="() => validateCapacity(true)"
                  @input="() => validateCapacity(false)"
                  :class="{ 'is-invalid': errors.capacity, 'is-valid': newActivity.capacity && !errors.capacity }"
                  placeholder="e.g. 50"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.capacity)"
                  aria-describedby="capError"
                />
                <div v-if="errors.capacity" id="capError" class="text-danger mt-1 small" role="alert">
                  {{ errors.capacity }}
                </div>
              </div>

              <!-- Description -->
              <div class="mb-4">
                <label for="activityDescription" class="form-label fw-semibold">Description (Optional)</label>
                <textarea
                  class="form-control"
                  id="activityDescription"
                  rows="3"
                  v-model="newActivity.description"
                  @blur="() => validateDescription(true)"
                  @input="() => validateDescription(false)"
                  :class="{ 'is-invalid': errors.description }"
                  maxlength="500"
                  placeholder="Provide brief details about this activity..."
                ></textarea>
                <div class="d-flex justify-content-between mt-1">
                  <small v-if="errors.description" class="text-danger">{{ errors.description }}</small>
                  <small class="text-muted ms-auto">{{ (newActivity.description || '').length }}/500</small>
                </div>
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2 rounded-pill fw-bold">
                Add {{ newActivity.type === 'circle' ? 'Circle' : 'Activity' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Custom Delete Confirmation Modal -->
    <div
      v-if="showDeletePanel"
      class="modal fade show d-block"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      style="background: rgba(0, 0, 0, 0.5); z-index: 1050"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow rounded-4">
          <div class="modal-header bg-danger text-white rounded-top-4">
            <h5 class="modal-title">Confirm Deletion</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              @click="cancelDelete"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body py-4">
            <p class="mb-0 fs-5 text-center">Are you sure you want to delete this activity?</p>
            <p class="text-muted text-center small mt-2">This action cannot be undone.</p>
          </div>
          <div class="modal-footer justify-content-center border-0 pb-4">
            <button type="button" class="btn btn-secondary px-4 me-2 rounded-pill" @click="cancelDelete">
              Cancel
            </button>
            <button type="button" class="btn btn-danger px-4 rounded-pill" @click="executeDelete">Delete</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Send Email Modal -->
    <SendEmailModal
      :isOpen="isEmailModalOpen"
      :defaultEmail="emailRecipient"
      @close="isEmailModalOpen = false"
    />

    <!-- Edit Item Modal -->
    <EditItemModal
      :isOpen="isEditModalOpen"
      :type="editModalType"
      :item="selectedEditItem"
      @close="isEditModalOpen = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from '../services/store'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'
import { exportToCSV, exportToPDF } from '../services/exportService'
import SendEmailModal from '../components/SendEmailModal.vue'
import EditItemModal from '../components/EditItemModal.vue'

const store = useStore()
const route = useRoute()
const router = useRouter()
const activeTable = ref('events')
const isEmailModalOpen = ref(false)
const emailRecipient = ref('')

onMounted(async () => {
  if (!store.state.user || store.state.userRole !== 'admin') {
    router.replace('/login')
    return
  }
  if (store.seedActivitiesIfEmpty) {
    try {
      await store.seedActivitiesIfEmpty()
    } catch (e) {
      console.warn('AdminDashboard auto-seed notice:', e)
    }
  }
})

// Edit Modal State
const isEditModalOpen = ref(false)
const editModalType = ref('event') // 'event', 'circle', or 'signup'
const selectedEditItem = ref({})

const openEditModal = (type, item) => {
  editModalType.value = type
  selectedEditItem.value = item
  isEditModalOpen.value = true
}

const totalVolunteerHours = computed(() => {
  return store.state.signups.reduce((acc, s) => acc + (Number(s.hours) || 0), 0)
})

// Event filters
const filtersEvents = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  title: { value: null, matchMode: FilterMatchMode.CONTAINS },
  category: { value: null, matchMode: FilterMatchMode.CONTAINS },
  date: { value: null, matchMode: FilterMatchMode.CONTAINS },
  location: { value: null, matchMode: FilterMatchMode.CONTAINS },
  status: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

// Circles filters
const filtersCircles = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  name: { value: null, matchMode: FilterMatchMode.CONTAINS },
  focusArea: { value: null, matchMode: FilterMatchMode.CONTAINS },
  facilitator: { value: null, matchMode: FilterMatchMode.CONTAINS },
  location: { value: null, matchMode: FilterMatchMode.CONTAINS },
  status: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

// Signups & Attendees filters
const filtersSignups = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  userEmail: { value: null, matchMode: FilterMatchMode.CONTAINS },
  activityTitle: { value: null, matchMode: FilterMatchMode.CONTAINS },
  eventDate: { value: null, matchMode: FilterMatchMode.CONTAINS },
  status: { value: null, matchMode: FilterMatchMode.CONTAINS },
})

const showDeletePanel = ref(false)
const itemToDelete = ref({ id: null, type: null })

const triggerSendEmailModal = () => {
  emailRecipient.value = store.state.user?.email || ''
  isEmailModalOpen.value = true
}

const emailSpecificAttendee = (email) => {
  emailRecipient.value = email
  isEmailModalOpen.value = true
}

// Export functions
const exportEventsToCSV = () => {
  const headers = {
    id: 'Event ID',
    title: 'Title',
    category: 'Category',
    date: 'Date',
    location: 'Location',
    capacity: 'Capacity',
    registeredCount: 'Registered Count',
    status: 'Status'
  }
  exportToCSV('EcoEmpower_Youth_Events', store.state.youthEvents, headers)
}

const exportEventsToPDF = () => {
  const headers = {
    id: 'ID',
    title: 'Title',
    category: 'Category',
    date: 'Date',
    location: 'Location',
    capacity: 'Capacity',
    status: 'Status'
  }
  exportToPDF('Youth Climate Events Roster', store.state.youthEvents, headers)
}

const exportCirclesToCSV = () => {
  const headers = {
    id: 'Circle ID',
    name: 'Circle Name',
    focusArea: 'Focus Area',
    facilitator: 'Facilitator',
    location: 'Location',
    rating: 'Rating',
    status: 'Status'
  }
  exportToCSV('EcoEmpower_Wellness_Circles', store.state.wellnessCircles, headers)
}

const exportCirclesToPDF = () => {
  const headers = {
    id: 'ID',
    name: 'Name',
    focusArea: 'Focus Area',
    facilitator: 'Facilitator',
    location: 'Location',
    rating: 'Rating',
    status: 'Status'
  }
  exportToPDF('Wellness & Peer Support Circles Directory', store.state.wellnessCircles, headers)
}

const exportSignupsToCSV = () => {
  const headers = {
    id: 'Signup ID',
    userEmail: 'Volunteer Email',
    activityTitle: 'Activity Title',
    eventDate: 'Date',
    hours: 'Contributed Hours',
    status: 'Status'
  }
  exportToCSV('EcoEmpower_Attendee_Signups', store.state.signups, headers)
}

const exportSignupsToPDF = () => {
  const headers = {
    userEmail: 'Volunteer Email',
    activityTitle: 'Enrolled Initiative',
    eventDate: 'Date',
    hours: 'Hours',
    status: 'Status'
  }
  exportToPDF('EcoEmpower Verified Attendee Roster', store.state.signups, headers)
}


const handleRouteFilter = () => {
  if (route.query.type === 'circle' || route.hash === '#table-circles') {
    activeTable.value = 'circles'
  } else if (route.query.type === 'registrations' || route.hash === '#table-registrations') {
    activeTable.value = 'registrations'
  } else if (route.query.type === 'event' || route.hash === '#table-events') {
    activeTable.value = 'events'
  }

  if (route.query.search) {
    const term = String(route.query.search).trim()
    if (activeTable.value === 'circles') {
      filtersCircles.value.global.value = term
    } else if (activeTable.value === 'registrations') {
      filtersSignups.value.global.value = term
    } else {
      filtersEvents.value.global.value = term
    }
  }

  const hashTarget = route.hash || (activeTable.value === 'circles' ? '#table-circles' : activeTable.value === 'registrations' ? '#table-registrations' : '#table-events')
  if (hashTarget) {
    setTimeout(() => {
      const el = document.querySelector(hashTarget)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 300)
  }
}

onMounted(() => {
  handleRouteFilter()
})

watch(() => route.query, () => {
  handleRouteFilter()
})

const confirmRemoveCircle = (id) => {
  itemToDelete.value = { id, type: 'circle' }
  showDeletePanel.value = true
}

const confirmRemoveEvent = (id) => {
  itemToDelete.value = { id, type: 'event' }
  showDeletePanel.value = true
}

const cancelDelete = () => {
  showDeletePanel.value = false
  itemToDelete.value = { id: null, type: null }
}

const executeDelete = async () => {
  try {
    if (itemToDelete.value.type === 'circle') {
      await store.removeWellnessCircle(itemToDelete.value.id)
    } else if (itemToDelete.value.type === 'event') {
      await store.removeYouthEvent(itemToDelete.value.id)
    }
  } catch (err) {
    alert(err.message || 'Error deleting activity')
  } finally {
    showDeletePanel.value = false
    itemToDelete.value = { id: null, type: null }
  }
}

// Add Activity Form handling
const minDate = computed(() => {
  const d = new Date()
  return d.toISOString().split('T')[0]
})

const newActivity = ref({
  type: 'event',
  title: '',
  date: minDate.value,
  time: '10:00',
  location: '',
  capacity: '',
  focusArea: '',
  facilitator: '',
  description: '',
})

const errors = ref({})

// Clear errors when switching between Event and Wellness Circle
watch(() => newActivity.value.type, () => {
  errors.value = {}
})

const validateTitle = (blur) => {
  if (blur || newActivity.value.title !== '') {
    const t = (newActivity.value.title || '').trim()
    if (!t) {
      errors.value.title = newActivity.value.type === 'circle' ? 'Circle name is required.' : 'Activity title is required.'
    } else if (t.length < 3) {
      errors.value.title = newActivity.value.type === 'circle' ? 'Circle name must be at least 3 characters.' : 'Activity title must be at least 3 characters.'
    } else if (t.length > 100) {
      errors.value.title = 'Title cannot exceed 100 characters.'
    } else {
      errors.value.title = ''
    }
  }
}

const validateDate = (blur) => {
  if (newActivity.value.type !== 'event') return
  if (blur || newActivity.value.date !== '') {
    if (!newActivity.value.date) {
      errors.value.date = 'Date is required.'
      return
    }

    const selectedDateStr = newActivity.value.date
    const now = new Date()

    // 1. Verify valid date format
    const selectedDateOnly = new Date(`${selectedDateStr}T00:00:00`)
    if (isNaN(selectedDateOnly.getTime())) {
      errors.value.date = 'Please select a valid date.'
      return
    }

    // 2. Validate against current date (prevent past dates)
    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)

    if (selectedDateOnly < todayStart) {
      errors.value.date = 'Date cannot be in the past. Please select today or an upcoming date.'
      return
    }
    errors.value.date = ''
  }
}

const validateLocation = (blur) => {
  if (blur || newActivity.value.location !== '') {
    const loc = (newActivity.value.location || '').trim()
    if (!loc) {
      errors.value.location = 'Location is required.'
    } else if (loc.length < 3) {
      errors.value.location = 'Location must be at least 3 characters.'
    } else {
      errors.value.location = ''
    }
  }
}

const validateCapacity = (blur) => {
  if (newActivity.value.type === 'event' && (blur || newActivity.value.capacity !== '')) {
    if (!newActivity.value.capacity && newActivity.value.capacity !== 0) {
      errors.value.capacity = 'Capacity is required for youth events.'
    } else {
      const val = Number(newActivity.value.capacity)
      if (isNaN(val) || val < 1) {
        errors.value.capacity = 'Capacity must be at least 1 attendee.'
      } else if (val > 500) {
        errors.value.capacity = 'Capacity cannot exceed 500 attendees.'
      } else {
        errors.value.capacity = ''
      }
    }
  }
}

const validateFocusArea = (blur) => {
  if (newActivity.value.type === 'circle' && (blur || newActivity.value.focusArea !== '')) {
    const fa = (newActivity.value.focusArea || '').trim()
    if (!fa) {
      errors.value.focusArea = 'Focus area is required.'
    } else if (fa.length < 3) {
      errors.value.focusArea = 'Focus area must be at least 3 characters.'
    } else {
      errors.value.focusArea = ''
    }
  }
}

const validateFacilitator = (blur) => {
  if (newActivity.value.type === 'circle' && (blur || newActivity.value.facilitator !== '')) {
    const fac = (newActivity.value.facilitator || '').trim()
    if (!fac) {
      errors.value.facilitator = 'Facilitator name is required.'
    } else if (fac.length < 2) {
      errors.value.facilitator = 'Facilitator name must be at least 2 characters.'
    } else {
      errors.value.facilitator = ''
    }
  }
}

const validateDescription = (blur) => {
  if (blur || newActivity.value.description !== '') {
    if (newActivity.value.description && newActivity.value.description.length > 500) {
      errors.value.description = 'Description cannot exceed 500 characters.'
    } else {
      errors.value.description = ''
    }
  }
}

const submitForm = async () => {
  // Trigger validations for active fields
  validateTitle(true)
  validateLocation(true)
  validateDescription(true)

  if (newActivity.value.type === 'event') {
    validateDate(true)
    validateCapacity(true)
  } else {
    validateFocusArea(true)
    validateFacilitator(true)
  }

  // Check only active error keys for the selected activity type
  const activeKeys = newActivity.value.type === 'event'
    ? ['title', 'date', 'location', 'capacity', 'description']
    : ['title', 'location', 'focusArea', 'facilitator', 'description']

  const hasErrors = activeKeys.some((k) => Boolean(errors.value[k]))
  if (hasErrors) {
    return
  }

  try {
    const formattedSchedule = newActivity.value.date ? `${newActivity.value.date}` : 'Weekly Sessions'

    if (newActivity.value.type === 'event') {
      await store.addYouthEvent({
        id: Date.now(),
        title: newActivity.value.title.trim(),
        category: 'Community',
        date: newActivity.value.date,
        fixedTime: newActivity.value.time || '09:00',
        schedule: formattedSchedule,
        location: newActivity.value.location.trim(),
        capacity: Number(newActivity.value.capacity),
        registeredCount: 0,
        status: 'Active',
        description: (newActivity.value.description || '').trim(),
      })
    } else {
      await store.addWellnessCircle({
        id: Date.now(),
        name: newActivity.value.title.trim(),
        focusArea: newActivity.value.focusArea.trim(),
        facilitator: newActivity.value.facilitator.trim(),
        date: newActivity.value.date,
        fixedTime: newActivity.value.time || '10:00',
        schedule: formattedSchedule,
        location: newActivity.value.location.trim(),
        rating: 5.0,
        status: 'Active',
        description: (newActivity.value.description || '').trim(),
      })
    }

    const currentType = newActivity.value.type
    newActivity.value = {
      type: currentType,
      title: '',
      date: minDate.value,
      time: '10:00',
      location: '',
      capacity: '',
      focusArea: '',
      facilitator: '',
      description: '',
    }
    errors.value = {}
    alert(`Activity added successfully!`)
  } catch (err) {
    alert(err.message || 'Error adding activity')
  }
}
</script>

<style scoped>
@media (min-width: 1200px) {
  .admin-panels {
    display: flex;
    flex-direction: row;
    gap: 1.5rem;
  }
  .panel-lists {
    flex: 2;
    min-width: 0;
  }
  .panel-form {
    flex: 1;
    min-width: 0;
  }
}

:deep(.p-datatable),
:deep(.p-datatable-header),
:deep(.p-datatable-thead > tr > th),
:deep(.p-datatable-tbody > tr > td),
:deep(.p-paginator) {
  background-color: #ffffff !important;
  color: #212529 !important;
  border-color: #dee2e6 !important;
}

:deep(.p-datatable-thead > tr > th) {
  font-weight: 600;
  font-size: 0.875rem;
}
</style>
