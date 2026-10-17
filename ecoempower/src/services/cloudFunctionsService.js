/**
 * Frontend Service to invoke Firebase Cloud Functions
 */
const EMULATOR_URL = 'http://127.0.0.1:5001/fit5032-93859/us-central1'
const CLOUD_FUNCTION_BASE_URL = EMULATOR_URL

/**
 * Send email via SendGrid Cloud Function
 */
export async function sendEmailViaCloudFunction({
  to,
  subject,
  text,
  attachmentBase64,
  attachmentFilename,
  attachmentType
}) {
  const endpoint = `${CLOUD_FUNCTION_BASE_URL}/sendEmailWithAttachment`

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        subject,
        text,
        attachmentBase64,
        attachmentFilename,
        attachmentType
      }),
    })

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}))
      throw new Error(errorBody.error || `Server responded with HTTP ${response.status}`)
    }

    const data = await response.json()
    return {
      success: true,
      status: 'success',
      message: data.message || `Email sent successfully to ${to}.`
    }
  } catch (error) {
    console.error('Cloud Function sendEmailWithAttachment error:', error)
    return {
      success: false,
      status: 'error',
      error: true,
      message: `Cloud function is unavailable or failed (${error.message || 'Connection refused'}). Please verify the Cloud Functions backend is running.`
    }
  }
}

/**
 * Calculate community impact
 */
export async function calculateServerlessImpact({ hoursContributed = 15, activitiesCount = 3, userEmail = '' } = {}) {
  const endpoint = `${CLOUD_FUNCTION_BASE_URL}/calculateCommunityImpact`
  try {
    const response = await fetch(endpoint, {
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
    console.warn('Cloud Function calculateCommunityImpact error:', error)
    const hrs = Number(hoursContributed) || 15
    const cnt = Number(activitiesCount) || 3
    return {
      success: false,
      error: true,
      isFallback: true,
      warningMessage: `Cloud function is unavailable (${error.message || 'Backend offline'}). Showing local estimated calculation.`,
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
  const endpoint = `${CLOUD_FUNCTION_BASE_URL}/getActivityRegistrations`
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userEmail, role })
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } catch (e) {
    console.warn('Cloud Function getActivityRegistrations error:', e)
    return {
      success: false,
      error: `Cloud function unavailable (${e.message || 'offline'}).`,
      signups: []
    }
  }
}

/**
 * REST API: GET /api/events
 */
export async function fetchPublicEventsViaAPI() {
  const endpoint = `${CLOUD_FUNCTION_BASE_URL}/api/events`
  try {
    const res = await fetch(endpoint)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (e) {
    console.warn('REST API /api/events error:', e)
    throw new Error(`API endpoint unavailable: ${e.message}`)
  }
}

/**
 * REST API: GET /api/community-impact
 */
export async function fetchPublicImpactViaAPI() {
  const endpoint = `${CLOUD_FUNCTION_BASE_URL}/api/community-impact`
  try {
    const res = await fetch(endpoint)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (e) {
    console.warn('REST API /api/community-impact error:', e)
    throw new Error(`API endpoint unavailable: ${e.message}`)
  }
}
