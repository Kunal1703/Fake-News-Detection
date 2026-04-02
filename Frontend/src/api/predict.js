// src/api/predict.js
// BUG FIXED 1: was localhost:8000 — Flask runs on 5000
// BUG FIXED 2: removed axios (not in package.json) — now uses native fetch

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

async function postJSON(url, body) {
  const res = await fetch(url, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' }, // CRITICAL for Flask
    body:    JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function predict(payload) {
  return postJSON(`${API_BASE}/predict`, payload)
}

export async function fetchHistory(params = {}) {
  const qs  = new URLSearchParams(params).toString()
  const res = await fetch(`${API_BASE}/history${qs ? '?' + qs : ''}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function checkHealth() {
  const res = await fetch(`${API_BASE}/health`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}