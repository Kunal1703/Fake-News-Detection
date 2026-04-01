import React from 'react'

const DEFAULT_ROWS = [
  { snippet: 'Scientists confirm new vaccine reduces risk by 94%...', verdict: 'real', confidence: 96.2, time: '2 min ago' },
  { snippet: 'BREAKING: Government secretly adding chemicals to tap water...', verdict: 'fake', confidence: 98.7, time: '5 min ago' },
  { snippet: 'Stock market closes at record high amid tech rally...', verdict: 'real', confidence: 91.5, time: '12 min ago' },
  { snippet: 'Celebrity found to be an alien after dental records leak...', verdict: 'fake', confidence: 99.1, time: '18 min ago' },
  { snippet: 'India launches new education policy targeting rural areas...', verdict: 'real', confidence: 88.3, time: '31 min ago' },
]

/**
 * Table of recent predictions.
 * @param {{ rows?: Array }} props
 */
export default function HistoryTable({ rows = DEFAULT_ROWS }) {
  return (
    <table className="history-table">
      <thead>
        <tr>
          <th>Snippet</th>
          <th>Verdict</th>
          <th>Confidence</th>
          <th>Time</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            <td className="snippet-cell">{row.snippet}</td>
            <td>
              <span className={`verdict-pill ${row.verdict}`}>
                <span className="dot" />
                {row.verdict.toUpperCase()}
              </span>
            </td>
            <td>
              <span className={row.verdict === 'real' ? 'conf-text-real' : 'conf-text-fake'}>
                {row.confidence}%
              </span>
            </td>
            <td className="time-cell">{row.time}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}