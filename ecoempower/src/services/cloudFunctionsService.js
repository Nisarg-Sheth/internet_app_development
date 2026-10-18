/**
 * Frontend Service to invoke Firebase Cloud Functions
 */
const BASE_HOSTS = [
  'http://127.0.0.1:5001/fit5032-93859/us-central1',
  'http://localhost:5001/fit5032-93859/us-central1',
  'https://us-central1-fit5032-93859.cloudfunctions.net'
]

async function requestWithFallback(path, fetchOptions) {
  let lastError = null
  for (const host of BASE_HOSTS) {
    try {
      const response = await fetch(`${host}${path}`, fetchOptions)
      return response
    } catch (err) {
      lastError = err
    }
  }
  throw lastError || new Error('Connection refused')
}

/**
 * Send email via SendGrid Cloud Function
 */
export async function sendEmailViaCloudFunction({
  to,
  from = import.meta.env.VITE_SENDGRID_SENDER_EMAIL || 'nshe0048@student.monash.edu',
  subject,
  text,
  attachmentBase64,
  attachmentFilename,
  attachmentType
}) {
  try {
    const response = await requestWithFallback('/sendEmailWithAttachment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        from,
        subject,
        text,
        attachmentBase64,
        attachmentFilename,
        attachmentType
      }),
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}))
      throw new Error(errorBody.error || errorBody.message || `Server responded with HTTP ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      status: 'success',
      message: data.message || `Email sent successfully to ${to}.`
    }
  } catch (error) {
    console.error('sendEmailWithAttachment error:', error)
    return {
      success: false,
      status: 'error',
      error: true,
      message: error.message || 'Unable to send email right now. Please try again later.'
    }
  }
}

/**
 * Calculate community impact
 */
export async function calculateServerlessImpact({ hoursContributed = 15, activitiesCount = 3, userEmail = '' } = {}) {
  try {
    const response = await requestWithFallback('/calculateCommunityImpact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        hoursContributed,
        activitiesCount,
        userEmail
      }),
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}))
      throw new Error(errorBody.error || `Server responded with HTTP ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      isFallback: false,
      ...data
    }
  } catch (error) {
    console.warn('calculateCommunityImpact error:', error)
    const hrs = Number(hoursContributed) || 15
    const cnt = Number(activitiesCount) || 3
    return {
      success: false,
      error: true,
      isFallback: true,
      warningMessage: 'Showing estimated impact calculation.',
      carbonOffsetKg: parseFloat((hrs * 3.2).toFixed(1)),
      treesPlantedEquivalent: Math.floor(hrs / 2.5),
      wasteDivertedKg: parseFloat((cnt * 1.8).toFixed(1)),
      badgeLevel: hrs >= 20 ? 'Climate Guardian' : hrs >= 10 ? 'Eco Champion' : 'Active Steward',
      impactScore: Math.round(hrs * 10 + cnt * 15)
    }
  }
}

/**
 * Fetch registrations
 */
export async function fetchRegistrationsViaFunction({ userEmail, role = 'user' } = {}) {
  try {
    const response = await requestWithFallback('/getActivityRegistrations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userEmail, role })
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } catch (e) {
    console.warn('getActivityRegistrations error:', e)
    return {
      success: false,
      error: 'Unable to load registrations.',
      signups: []
    }
  }
}

/**
 * REST API: GET /api/events
 */
export async function fetchPublicEventsViaAPI() {
  try {
    const res = await requestWithFallback('/api/events', { method: 'GET' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (e) {
    console.warn('REST API /api/events error:', e)
    throw new Error(`API endpoint unavailable: ${e.message}`, { cause: e })
  }
}

/**
 * REST API: GET /api/community-impact
 */
export async function fetchPublicImpactViaAPI() {
  try {
    const res = await requestWithFallback('/api/community-impact', { method: 'GET' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (e) {
    console.warn('REST API /api/community-impact error:', e)
    throw new Error(`API endpoint unavailable: ${e.message}`, { cause: e })
  }
}
