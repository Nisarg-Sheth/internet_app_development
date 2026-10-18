/**
 * Gemini AI Service for EcoEmpower
 * Interacts with Google Gemini models to generate real-time motivational quotes
 * for youth volunteers, peer circle leaders, and climate activists.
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

/**
 * Fetch an AI-generated motivational quote using Google Gemini
 * @param {string} context - Optional topic context (e.g. 'volunteering', 'profile', 'anxiety')
 * @returns {Promise<{ quote: string, author: string, model: string, isAi: boolean }>}
 */
export async function fetchMotivationalQuote(context = 'general') {
  // Check internet connectivity
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('could not connect, check your internet connection')
  }

  if (!GEMINI_API_KEY) {
    throw new Error('Error: could not connect, try again later')
  }

  const prompt = `You are the EcoEmpower AI Inspiration Guide. Generate a single, inspiring, 1-2 sentence motivational quote for youth activists and volunteers taking local climate action and practicing eco-mindfulness.
Context: ${context}.
Rules:
- Do NOT include markdown code fences or conversational greetings.
- Keep it concise, punchy, and uplifting.
- Format strictly as: "Quote text here." — Author or 'EcoEmpower AI'`

  let lastError = null

  for (const model of CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 120
          }
        })
      })

      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status}`)
        continue
      }

      const data = await response.json()
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()

      if (rawText) {
        // Parse quote and author if hyphenated
        let quote = rawText.replace(/^["'\s]+|["'\s]+$/g, '')
        let author = 'EcoEmpower Gemini AI'

        const emDashMatch = quote.match(/^(.*?)\s*(?:—|--|-)\s*([^—\n]+)$/)
        if (emDashMatch) {
          quote = emDashMatch[1].replace(/^["'\s]+|["'\s]+$/g, '')
          author = emDashMatch[2].trim()
        }

        return {
          quote,
          author,
          model,
          isAi: true
        }
      }
    } catch (err) {
      lastError = err
      console.warn(`Gemini model ${model} fetch notice:`, err.message)
    }
  }

  // If navigator became offline during the fetch
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('could not connect, check your internet connection')
  }

  // Live connection failed and offline quotes are disabled
  throw new Error('Error: could not connect, try again later', { cause: lastError })
}
