import React, { useEffect, useState } from 'react'
import { fetchHistory } from '../api/predict'

// BUG FIXED 7: was using hardcoded DEFAULT_ROWS — now calls real /history endpoint

const DEMO_ROWS = [
  { id: 1, text_preview: 'Scientists confirm new vaccine reduces risk by 94%...', prediction: 'REAL', confidence: 0.962, timestamp: new Date().toISOString() },
  { id: 2, text_preview: 'BREAKING: Government secretly adding chemicals to tap water...', prediction: 'FAKE', confidence: 0.987, timestamp: new Date().toISOString() },
  { id: 3, text_preview: 'Stock market closes at record high amid tech rally...', prediction: 'REAL', confidence: 0.915, timestamp: new Date().toISOString() },
]

export default function HistoryTable() {
  const [rows,    setRows]    = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    fetchHistory({ per_page: 10 })
      .then(data => setRows(data.data?.length ? data.data : DEMO_ROWS))
      .catch(err => {
        console.warn('[HistoryTable] Backend not reachable:', err.message)
        setRows(DEMO_ROWS)
        setError('Showing demo data — connect backend to see real history')
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '24px', color: '#6b7280' }}>Loading history…</div>
  )

  return (
    <>
      {error && (
        <div style={{ fontSize: '12px', color: '#f59e0b', marginBottom: '8px', textAlign: 'center' }}>
          ⚠ {error}
        </div>
      )}
      <table className="history-table">
        <thead>
          <tr><th>Snippet</th><th>Verdict</th><th>Confidence</th><th>Time</th></tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const verdict = (row.prediction || '').toLowerCase()
            const conf    = typeof row.confidence === 'number'
              ? (row.confidence > 1 ? row.confidence : row.confidence * 100).toFixed(1)
              : '—'
            const time = row.timestamp
              ? new Date(row.timestamp).toLocaleTimeString()
              : row.time || '—'
            return (
              <tr key={row.id || i}>
                <td className="snippet-cell">{row.text_preview || row.snippet}</td>
                <td>
                  <span className={`verdict-pill ${verdict}`}>
                    <span className="dot" />{verdict.toUpperCase()}
                  </span>
                </td>
                <td>
                  <span className={verdict === 'real' ? 'conf-text-real' : 'conf-text-fake'}>
                    {conf}%
                  </span>
                </td>
                <td className="time-cell">{time}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </>
  )
}