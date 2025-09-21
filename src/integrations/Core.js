import { GoogleGenerativeAI } from "@google/generative-ai"

const withTimeout = (promise, ms = 60000) => {
  let timeoutId
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(`Gemini request timed out after ${ms} ms`)), ms)
  })
  return Promise.race([
    promise.finally(() => clearTimeout(timeoutId)),
    timeout,
  ])
}

// Attempt to extract a JSON object/array from mixed text (e.g., code fences)
const tryExtractJson = (text) => {
  // Look for fenced code blocks first
  const fenceMatch = text.match(/```(?:json)?\n([\s\S]*?)```/i)
  const candidate = fenceMatch ? fenceMatch[1].trim() : text.trim()

  // Try direct parse
  try {
    return JSON.parse(candidate)
  } catch {}

  // Try to find first { ... } or [ ... ] block
  const braceStart = candidate.indexOf('{')
  const bracketStart = candidate.indexOf('[')
  const start = (braceStart === -1) ? bracketStart : (bracketStart === -1 ? braceStart : Math.min(braceStart, bracketStart))
  if (start >= 0) {
    // Heuristic: walk to balance braces/brackets
    let depth = 0
    let end = -1
    const open = candidate[start]
    const close = open === '{' ? '}' : ']'
    for (let i = start; i < candidate.length; i++) {
      if (candidate[i] === open) depth++
      if (candidate[i] === close) depth--
      if (depth === 0) { end = i + 1; break }
    }
    if (end > start) {
      const slice = candidate.slice(start, end)
      try { return JSON.parse(slice) } catch {}
    }
  }
  throw new Error("Failed to parse Gemini response as JSON.")
}

export const InvokeLLM = async ({ prompt, add_context_from_internet, response_json_schema }) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY
  if (!apiKey) {
    throw new Error("Missing VITE_GEMINI_API_KEY. Please set it in your .env file and restart the dev server.")
  }

  const genAI = new GoogleGenerativeAI(apiKey)

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      ...(response_json_schema ? { responseSchema: response_json_schema } : {}),
      temperature: 0.7,
    },
  })

  try {
    const result = await withTimeout(model.generateContent(prompt), 60000)
    const text = result?.response?.text?.() ?? ""
    if (!text) {
      throw new Error("Empty response from Gemini.")
    }

    try {
      // First, try strict parse (should succeed when responseSchema is respected)
      return JSON.parse(text)
    } catch {
      // Fallback: try to extract JSON from code fences or mixed output
      return tryExtractJson(text)
    }
  } catch (err) {
    // Re-throw with a concise message for the UI
    const message = err?.message || "Unknown error calling Gemini"
    throw new Error(`Gemini error: ${message}`)
  }
}
