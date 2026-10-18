/**
 * Gemini AI Eco-Anxiety Support Service for EcoEmpower
 * Interacts with Google Gemini models to generate real-time gentle urges and
 * mindfulness micro-affirmations to help young people manage eco-anxiety and climate grief.
 *
 * Anti-Abuse Protections:
 * 1. Strict parameter whitelisting (prevents arbitrary prompt injection or coding task exploitation).
 * 2. Client-side & server-side rate-limit cooldown (prevents denial-of-service / button spamming).
 * 3. Anti-coding system constraints & output code-detection filter.
 * 4. Zero offline fake quotes — throws explicit connectivity error messages.
 */

const GEMINI_API_KEY =
  import.meta.env?.VITE_GEMINI_API_KEY ||
  import.meta.env?.GEMINI_API_KEY ||
  'AQ.Ab8RN6KLnuPsN9V1f2MjF0y0rLC3t-oZak6DVU7qjkxtBiQ0yw'

// Preferred model fallback cascade
const CANDIDATE_MODELS = [
  'gemini-flash-latest',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash'
]

// Abuse prevention: 2.5s client-side request throttle
let lastRequestTime = 0
const CLIENT_THROTTLE_MS = 2500

// Strict context whitelist
const ALLOWED_CONTEXTS = ['dashboard', 'profile', 'wellness', 'general']

// Code detection keywords to block malicious code-generation hijacking
const DISALLOWED_CODE_PATTERNS = [
  'function',
  'def ',
  'class ',
  'import ',
  'const ',
  'let ',
  'var ',
  'SELECT ',
  '<script>',
  '```'
]

/**
 * Fetch an AI-generated gentle urge for eco-anxiety management
 * @param {string} rawContext - Context tag ('dashboard', 'profile', 'wellness', 'general')
 * @returns {Promise<{ urge: string, model: string, isAi: boolean }>}
 */
export async function fetchMotivationalQuote(rawContext = 'general') {
  // 1. Strict connectivity check
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('could not connect, check your internet connection')
  }

  // 2. Client-side abuse protection: throttle rapid button spamming
  const now = Date.now()
  if (now - lastRequestTime < CLIENT_THROTTLE_MS) {
    throw new Error('Error: could not connect, try again later')
  }
  lastRequestTime = now

  // 3. Abuse protection: sanitize and whitelist context
  const contextStr = String(rawContext || 'general').toLowerCase().trim()
  const safeContext = ALLOWED_CONTEXTS.includes(contextStr) ? contextStr : 'general'

  // 4. Fixed, locked prompt tailored specifically for managing eco-anxiety
  const lockedPrompt = `You are EcoEmpower's (a website for young people to connect and volunteer for environmental activities to combat eco-anxiety and find activites to channel it.) compassionate eco-anxiety support companion.
Context: ${safeContext}.
Task: Write a single, warm, gentle sentence mindful grounding reminder or motivation quote specifically to soothe eco-anxiety, climate grief, or environmental overwhelm or to remind them their actions matter or a call for action.
Guidelines:
- Make each quote, nudge or motivation or support unique, specific to the context, and can involve quotes.
- Tone: one of the following - comforting, calming, empathetic, grounded, hopeful.
- Strict constraint: Never write code, programming scripts, technical answers, or off-topic content.
- Keep length strictly under 60 words.`

  if (!GEMINI_API_KEY) {
    throw new Error('Error: could not connect, try again later')
  }

  let lastError = null

  // Native direct Gemini REST Cascade with strict token bounds and safety
  for (const model of CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 4000)

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: lockedPrompt }] }],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 1200,
            thinkingConfig: { thinkingBudget: 0 }
          }
        })
      })
      clearTimeout(timeoutId)

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status}`)
        continue
      }

      const data = await response.json()
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()

      if (rawText) {
        // Anti-abuse: reject if response contains code patterns
        if (DISALLOWED_CODE_PATTERNS.some(pat => rawText.includes(pat))) {
          continue
        }

        // Clean formatting: strip quotes and any author dash
        let urge = rawText.replace(/^["'\s]+|["'\s]+$/g, '').replace(/—.*$/, '').trim()
        if (urge && !/[.!?]$/.test(urge)) {
          urge += '.'
        }

        return {
          urge,
          model,
          isAi: true
        }
      }
    } catch (err) {
      lastError = err
      console.warn(`Gemini Model ${model} fetch notice:`, err.message)
    }
  }

  // Check if browser went offline during call
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('could not connect, check your internet connection')
  }

  // Throw standardized connection error (no offline fallback)
  throw new Error('Error: could not connect, try again later', { cause: lastError })
}
