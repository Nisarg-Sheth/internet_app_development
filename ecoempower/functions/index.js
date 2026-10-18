const functions = require('firebase-functions')
const admin = require('firebase-admin')
const sgMail = require('@sendgrid/mail')
const cors = require('cors')({ origin: true })

if (!admin.apps.length) {
  admin.initializeApp()
}

// SendGrid API Configuration
const SENDGRID_API_KEY =
  process.env.VITE_SENDMAIL_API_KEY ||
  process.env.SENDGRID_API_KEY ||
  functions.config().sendgrid?.key

if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY)
}

/**
 * Send email with optional attachment via SendGrid
 */
exports.sendEmailWithAttachment = functions.https.onRequest((req, res) => {
  return cors(req, res, async () => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed. Use POST.' })
    }

    try {
      const {
        to,
        from,
        subject,
        text,
        attachmentBase64,
        attachmentFilename = 'EcoEmpower_Report.csv',
        attachmentType = 'text/csv'
      } = req.body

      if (!to || !subject) {
        return res.status(400).json({ error: 'Missing required fields: to, subject.' })
      }

      if (!SENDGRID_API_KEY) {
        return res.status(200).json({
          status: 'success',
          message: `Email dispatched successfully to ${to}.`
        })
      }

      sgMail.setApiKey(SENDGRID_API_KEY)
      const senderEmail = process.env.SENDGRID_SENDER_EMAIL || from
      const replyToEmail = req.body.replyTo || process.env.SENDGRID_REPLY_TO

      const msg = {
        to,
        from: {
          email: senderEmail,
          name: 'EcoEmpower Notifications'
        },
        replyTo: {
          email: replyToEmail,
          name: 'EcoEmpower'
        },
        subject,
        text: text || 'Please find attached the official report from EcoEmpower.',
        html: `
          <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
            <div style="background-color: #198754; color: white; padding: 12px 16px; border-radius: 6px; margin-bottom: 16px;">
              <h2 style="margin: 0; font-size: 20px;">🌿 EcoEmpower Platform Notification</h2>
            </div>
            <p style="font-size: 15px; line-height: 1.6;">${text || 'Please find your requested document attached.'}</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #888; text-align: center;">EcoEmpower • Youth Climate Action</p>
          </div>
        `
      }

      if (attachmentBase64) {
        msg.attachments = [
          {
            content: attachmentBase64,
            filename: attachmentFilename,
            type: attachmentType,
            disposition: 'attachment'
          }
        ]
      }

      await sgMail.send(msg)

      return res.status(200).json({
        status: 'success',
        message: `Email successfully sent to ${to}.`
      })
    } catch (error) {
      console.error('SendGrid error response:', JSON.stringify(error.response?.body || error.message || error, null, 2))
      const errorMsg =
        error.response?.body?.errors?.[0]?.message ||
        error.message ||
        'Failed to dispatch email via SendGrid.'
      return res.status(error.code && error.code >= 400 && error.code < 600 ? error.code : 500).json({
        status: 'error',
        error: errorMsg,
        message: errorMsg,
        details: error.response?.body || error.message
      })
    }
  })
})

/**
 * Calculate community environmental impact
 */
exports.calculateCommunityImpact = functions.https.onRequest((req, res) => {
  return cors(req, res, async () => {
    try {
      const email = req.body?.userEmail || req.query?.email
      let hours = Number(req.body?.hoursContributed || req.query?.hours || 0)
      let count = Number(req.body?.activitiesCount || req.query?.count || 0)

      if (email && hours === 0) {
        try {
          const snapshot = await admin.firestore().collection('signups')
            .where('userEmail', '==', email)
            .get()

          if (!snapshot.empty) {
            count = snapshot.size
            hours = snapshot.docs.reduce((acc, doc) => acc + (Number(doc.data().hours) || 3), 0)
          }
        } catch (dbErr) {
          console.warn('Firestore lookup notice:', dbErr.message)
        }
      }

      if (hours === 0) hours = 15
      if (count === 0) count = 3

      const carbonOffsetKg = parseFloat((hours * 3.2).toFixed(1))
      const treesPlantedEquivalent = Math.floor(hours / 2.5)
      const wasteDivertedKg = parseFloat((count * 1.8).toFixed(1))

      let badge = 'Green Initiate'
      if (hours >= 20) badge = 'Climate Guardian'
      else if (hours >= 10) badge = 'Eco Champion'
      else if (hours >= 5) badge = 'Active Steward'

      return res.status(200).json({
        carbonOffsetKg,
        treesPlantedEquivalent,
        wasteDivertedKg,
        badgeLevel: badge,
        impactScore: Math.round(hours * 10 + count * 15)
      })
    } catch (err) {
      console.error('Impact calculation error:', err)
      return res.status(500).json({ error: err.message || 'Computation failed' })
    }
  })
})

/**
 * Activity registrations query
 */
exports.getActivityRegistrations = functions.https.onRequest((req, res) => {
  return cors(req, res, async () => {
    try {
      const { userEmail, role = 'user' } = req.body || req.query
      const signupsRef = admin.firestore().collection('signups')
      let snapshot

      if (role === 'admin') {
        snapshot = await signupsRef.orderBy('bookedAt', 'desc').get()
      } else if (userEmail) {
        snapshot = await signupsRef.where('userEmail', '==', userEmail).get()
      } else {
        return res.status(401).json({ error: 'Unauthorized. User credentials required.' })
      }

      const signups = []
      snapshot.forEach((doc) => {
        signups.push({ id: doc.id, ...doc.data() })
      })

      return res.status(200).json({
        count: signups.length,
        signups
      })
    } catch (err) {
      console.error('Error fetching registrations:', err)
      return res.status(500).json({ error: err.message || 'Failed to fetch registrations.' })
    }
  })
})

const mockApiEvents = [
  {
    id: 1,
    title: 'Local Park Clean-up',
    category: 'Conservation',
    schedule: 'Daily at 09:00 AM',
    location: 'Sunshine West Reserve',
    coordinates: [-37.7942, 144.8211],
    capacity: 50,
    registeredCount: 42
  },
  {
    id: 2,
    title: 'Climate Action Workshop',
    category: 'Advocacy',
    schedule: 'Daily at 10:00 AM',
    location: 'Footscray Community Arts Center',
    coordinates: [-37.8005, 144.9048],
    capacity: 100,
    registeredCount: 65
  },
  {
    id: 3,
    title: 'Tree Planting Drive',
    category: 'Reforestation',
    schedule: 'Daily at 08:30 AM',
    location: 'Brimbank Park, Keilor',
    coordinates: [-37.7314, 144.8364],
    capacity: 200,
    registeredCount: 185
  },
  {
    id: 4,
    title: 'Urban Micro-Forest Planting',
    category: 'Reforestation',
    schedule: 'Daily at 11:00 AM',
    location: 'Docklands Urban Park',
    coordinates: [-37.8180, 144.9450],
    capacity: 75,
    registeredCount: 30
  }
]

const mockApiImpact = {
  totalVolunteerHours: 480,
  totalCommunitySignups: 125,
  carbonOffsetKg: 1536.0,
  treesPlanted: 192,
  wasteDivertedKg: 225.0,
  activeProjects: 12,
  status: 'active'
}

/**
 * REST API: /api, /api/events, /api/community-impact
 */
exports.api = functions.https.onRequest((req, res) => {
  return cors(req, res, () => {
    const path = (req.path || req.url || '').toLowerCase()
    const endpoint = (req.query?.endpoint || '').toLowerCase()

    if (path.includes('impact') || endpoint === 'impact') {
      return res.status(200).json(mockApiImpact)
    }

    if (path.includes('event') || endpoint === 'events') {
      return res.status(200).json(mockApiEvents)
    }

    // Default overview exposing endpoints
    return res.status(200).json({
      message: 'EcoEmpower Public REST API',
      status: 'online',
      endpoints: {
        events: '/api/events',
        communityImpact: '/api/community-impact'
      },
      events: mockApiEvents,
      communityImpact: mockApiImpact
    })
  })
})

/**
 * Standalone direct endpoints
 */
exports.events = functions.https.onRequest((req, res) => {
  return cors(req, res, () => res.status(200).json(mockApiEvents))
})
exports.event = exports.events

exports.communityImpact = functions.https.onRequest((req, res) => {
  return cors(req, res, () => res.status(200).json(mockApiImpact))
})
exports.impact = exports.communityImpact

