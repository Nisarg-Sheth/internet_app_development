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
              <div class="small text-white-50">Youth Events</div>
              <div class="fs-3 fw-bold">{{ store.state.youthEvents.length }}</div>
            </div>
            <i class="bi bi-calendar-check fs-1 text-white-50"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-success text-white p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small text-white-50">Wellness Circles</div>
              <div class="fs-3 fw-bold">{{ store.state.wellnessCircles.length }}</div>
            </div>
            <i class="bi bi-heart-pulse fs-1 text-white-50"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-info text-dark p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small text-dark-50">Registered Attendees</div>
              <div class="fs-3 fw-bold">{{ store.state.signups.length }}</div>
            </div>
            <i class="bi bi-people-fill fs-1 text-dark-50"></i>
          </div>
        </div>
      </div>
      <div class="col-6 col-lg-3">
        <div class="card border-0 shadow-sm rounded-4 bg-dark text-white p-3 h-100">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="small text-white-50">Total Volunteer Hours</div>
              <div class="fs-3 fw-bold text-success">{{ totalVolunteerHours }} hrs</div>
            </div>
            <i class="bi bi-clock-history fs-1 text-white-50"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Activity & Volunteer Analytics -->
    <div class="card shadow-sm border-0 rounded-4 overflow-hidden mb-4">
      <div class="card-header bg-white py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
        <div>
          <h5 class="card-title fw-bold mb-0 text-primary d-flex align-items-center gap-2">
            <i class="bi bi-graph-up-arrow text-success"></i>
            Activity & Volunteer Analytics
          </h5>
          <small class="text-muted">Volunteer registrations, hours contributed, and initiative categories.</small>
        </div>
      </div>
      <div class="card-body p-4 bg-light">
        <div class="row g-4">
          <div class="col-12 col-lg-8">
            <div class="p-3 bg-white rounded-3 shadow-sm border h-100">
              <h6 class="fw-bold text-dark mb-3"><i class="bi bi-bar-chart-fill text-primary me-2"></i>Volunteer Service Hours by Activity</h6>
              <div style="position: relative; height: 260px;">
                <canvas id="hoursBarChart"></canvas>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="p-3 bg-white rounded-3 shadow-sm border h-100">
              <h6 class="fw-bold text-dark mb-3"><i class="bi bi-pie-chart-fill text-success me-2"></i>Activity Categories Distribution</h6>
              <div style="position: relative; height: 260px;">
                <canvas id="categoryPieChart"></canvas>
              </div>
            </div>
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
              <option value="registrations">Activity Registrations & Attendees ({{ store.state.signups.length }})</option>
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
                  <i class="bi bi-funnel me-1"></i>Search and filter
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
                  <i class="bi bi-funnel me-1"></i>Search and filter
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
                <span class="badge bg-success-subtle text-success border border-success-subtle">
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
                <span class="badge bg-primary-subtle text-primary border border-primary-subtle">{{ slotProps.data.eventDate }}</span>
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
            <form @submit.prevent="submitForm">
              <div class="mb-3">
                <label for="activityType" class="form-label fw-semibold">Activity Type <span class="text-danger">*</span></label>
                <select class="form-select" id="activityType" v-model="newActivity.type" aria-required="true">
                  <option value="event">Youth Event</option>
                  <option value="circle">Wellness Circle</option>
                </select>
              </div>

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
                  aria-required="true"
                  :aria-invalid="Boolean(errors.title)"
                  aria-describedby="titleError"
                />
                <div v-if="errors.title" id="titleError" class="text-danger mt-1 small" role="alert">
                  {{ errors.title }}
                </div>
              </div>

              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityDate" class="form-label fw-semibold">Date <span class="text-danger">*</span></label>
                <input
                  type="date"
                  class="form-control"
                  id="activityDate"
                  v-model="newActivity.date"
                  @blur="() => validateDate(true)"
                  @input="() => validateDate(false)"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.date)"
                  aria-describedby="dateError"
                />
                <div v-if="errors.date" id="dateError" class="text-danger mt-1 small" role="alert">
                  {{ errors.date }}
                </div>
              </div>

              <div class="mb-3">
                <label for="activityLocation" class="form-label fw-semibold">Location <span class="text-danger">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  id="activityLocation"
                  v-model="newActivity.location"
                  @blur="() => validateLocation(true)"
                  @input="() => validateLocation(false)"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.location)"
                  aria-describedby="locError"
                />
                <div v-if="errors.location" id="locError" class="text-danger mt-1 small" role="alert">
                  {{ errors.location }}
                </div>
              </div>

              <div class="mb-3" v-if="newActivity.type === 'event'">
                <label for="activityCapacity" class="form-label fw-semibold">Capacity (Max 500) <span class="text-danger">*</span></label>
                <input
                  type="number"
                  class="form-control"
                  id="activityCapacity"
                  v-model="newActivity.capacity"
                  @blur="() => validateCapacity(true)"
                  @input="() => validateCapacity(false)"
                  aria-required="true"
                  :aria-invalid="Boolean(errors.capacity)"
                  aria-describedby="capError"
                />
                <div v-if="errors.capacity" id="capError" class="text-danger mt-1 small" role="alert">
                  {{ errors.capacity }}
                </div>
              </div>

              <div class="mb-4">
                <label for="activityDescription" class="form-label fw-semibold">Description (Optional)</label>
                <textarea
                  class="form-control"
                  id="activityDescription"
                  rows="3"
                  v-model="newActivity.description"
                  placeholder="Provide brief details about this activity..."
                ></textarea>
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
import { useRoute } from 'vue-router'
import { useStore } from '../services/store'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { FilterMatchMode } from '@primevue/core/api'
import { exportToCSV, exportToPDF } from '../services/exportService'
import SendEmailModal from '../components/SendEmailModal.vue'
import EditItemModal from '../components/EditItemModal.vue'
import Chart from 'chart.js/auto'

const store = useStore()
const route = useRoute()
const activeTable = ref('events')
const isEmailModalOpen = ref(false)
const emailRecipient = ref('')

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

// Activity Charts using Chart.js
let hoursChartInstance = null
let categoryChartInstance = null

const initCharts = () => {
  // Bar Chart: Volunteer Hours by Activity
  const barCtx = document.getElementById('hoursBarChart')
  if (barCtx) {
    if (hoursChartInstance) hoursChartInstance.destroy()

    const labels = store.state.signups.map(s => {
      const title = s.activityTitle || 'Activity'
      return title.length > 16 ? title.substring(0, 16) + '...' : title
    })
    const dataValues = store.state.signups.map(s => Number(s.hours) || 4)

    hoursChartInstance = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: labels.length ? labels : ['Micro-Forest', 'Dune Clean', 'Climate Circle', 'Tree Drive'],
        datasets: [{
          label: 'Service Hours Logged',
          data: dataValues.length ? dataValues : [4, 3.5, 2.5, 8],
          backgroundColor: 'rgba(25, 135, 84, 0.75)',
          borderColor: '#198754',
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top' }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Hours Contributed' }
          }
        }
      }
    })
  }

  // Doughnut Chart: Categories Distribution
  const pieCtx = document.getElementById('categoryPieChart')
  if (pieCtx) {
    if (categoryChartInstance) categoryChartInstance.destroy()

    const categoriesMap = {}
    store.state.youthEvents.forEach(e => {
      const cat = e.category || 'General'
      categoriesMap[cat] = (categoriesMap[cat] || 0) + 1
    })
    categoriesMap['Wellness Support'] = store.state.wellnessCircles.length

    categoryChartInstance = new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: Object.keys(categoriesMap),
        datasets: [{
          data: Object.values(categoriesMap),
          backgroundColor: [
            '#0d6efd',
            '#198754',
            '#ffc107',
            '#0dcaf0',
            '#6f42c1'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    })
  }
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
  setTimeout(() => {
    initCharts()
  }, 200)
  handleRouteFilter()
})

watch(() => route.query, () => {
  handleRouteFilter()
})

watch(() => store.state.signups.length, () => {
  initCharts()
})
watch(() => store.state.youthEvents.length, () => {
  initCharts()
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

const executeDelete = () => {
  if (itemToDelete.value.type === 'circle') {
    store.removeWellnessCircle(itemToDelete.value.id)
  } else if (itemToDelete.value.type === 'event') {
    store.removeYouthEvent(itemToDelete.value.id)
  }
  showDeletePanel.value = false
  itemToDelete.value = { id: null, type: null }
}

// Add Activity Form handling
const newActivity = ref({
  type: 'event',
  title: '',
  date: '',
  location: '',
  capacity: '',
  description: '',
})

const errors = ref({})

const validateTitle = (blur) => {
  if (blur || newActivity.value.title !== '') {
    if (newActivity.value.title.trim() === '') {
      errors.value.title = 'Title is required.'
    } else if (newActivity.value.title.length < 5) {
      errors.value.title = 'Title must be at least 5 characters.'
    } else {
      errors.value.title = ''
    }
  }
}

const validateDate = (blur) => {
  if (newActivity.value.type === 'event' && (blur || newActivity.value.date !== '')) {
    if (!newActivity.value.date) {
      errors.value.date = 'Date is required.'
    } else {
      errors.value.date = ''
    }
  }
}

const validateLocation = (blur) => {
  if (blur || newActivity.value.location !== '') {
    if (newActivity.value.location.trim() === '') {
      errors.value.location = 'Location is required.'
    } else {
      errors.value.location = ''
    }
  }
}

const validateCapacity = (blur) => {
  if (newActivity.value.type === 'event' && (blur || newActivity.value.capacity !== '')) {
    const val = Number(newActivity.value.capacity)
    if (!newActivity.value.capacity) {
      errors.value.capacity = 'Capacity is required.'
    } else if (isNaN(val) || val <= 0) {
      errors.value.capacity = 'Capacity must be greater than 0.'
    } else if (val > 500) {
      errors.value.capacity = 'Capacity cannot exceed 500.'
    } else {
      errors.value.capacity = ''
    }
  }
}

const submitForm = () => {
  validateTitle(true)
  validateLocation(true)
  if (newActivity.value.type === 'event') {
    validateDate(true)
    validateCapacity(true)
  }

  if (Object.values(errors.value).some((err) => err)) {
    return
  }

  if (newActivity.value.type === 'event') {
    store.addYouthEvent({
      id: Date.now(),
      title: newActivity.value.title,
      category: 'Community',
      date: newActivity.value.date,
      location: newActivity.value.location,
      capacity: Number(newActivity.value.capacity),
      registeredCount: 0,
      status: 'Active',
      description: newActivity.value.description,
    })
  } else {
    store.addWellnessCircle({
      id: Date.now(),
      name: newActivity.value.title,
      focusArea: 'General Support',
      facilitator: store.state.user?.email || 'Facilitator',
      location: newActivity.value.location,
      rating: 5.0,
      status: 'Active',
      description: newActivity.value.description,
    })
  }

  newActivity.value = {
    type: 'event',
    title: '',
    date: '',
    location: '',
    capacity: '',
    description: '',
  }
  errors.value = {}
  alert('Activity added successfully!')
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
