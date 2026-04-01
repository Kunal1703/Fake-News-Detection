import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

/**
 * Send text or URL to /predict endpoint.
 * @param {{ text?: string, url?: string }} payload
 * @returns {Promise<PredictResult>}
 */
export async function predict(payload) {
  const { data } = await axios.post(`${API_BASE}/predict`, payload)
  return data
}

/**
 * Fetch recent predictions from /history endpoint.
 * @returns {Promise<HistoryItem[]>}
 */
export async function fetchHistory() {
  const { data } = await axios.get(`${API_BASE}/history`)
  return data
}