/**
 * api.js — centralised API helper
 *
 * In development Vite proxies /api → http://127.0.0.1:8000
 * In production  VITE_API_URL must be set to the Render backend URL
 *   e.g. https://house-price-predictor-api.onrender.com
 */

const BASE_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL
  : '/api'

/**
 * @param {Object} features  The 8 California Housing feature values
 * @returns {Promise<{predicted_price: number, predicted_price_usd: number}>}
 */
export async function predictPrice(features) {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(features),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || `Server error ${res.status}`)
  }

  return res.json()
}

export async function healthCheck() {
  const res = await fetch(`${BASE_URL}/health`)
  return res.ok
}
