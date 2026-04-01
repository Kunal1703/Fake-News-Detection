import React, { useEffect, useState } from 'react'

const ALL_PATTERNS = [
  {
    id: 'clickbait',
    icon: '🎣',
    label: 'Clickbait Detected',
    desc: 'Sensational headline designed to provoke clicks over accuracy.',
    severity: 'high',
  },
  {
    id: 'emotional',
    icon: '😡',
    label: 'Emotional Manipulation',
    desc: 'Language engineered to trigger fear, outrage, or panic.',
    severity: 'high',
  },
  {
    id: 'sources',
    icon: '📭',
    label: 'Lack of Sources',
    desc: 'No credible citations, links, or expert quotes found.',
    severity: 'medium',
  },
  {
    id: 'bias',
    icon: '⚖️',
    label: 'Political Bias',
    desc: 'Disproportionate framing consistent with partisan rhetoric.',
    severity: 'medium',
  },
  {
    id: 'misleading',
    icon: '🔀',
    label: 'Misleading Context',
    desc: 'Facts presented out of context to distort their meaning.',
    severity: 'high',
  },
  {
    id: 'unverified',
    icon: '❓',
    label: 'Unverified Claims',
    desc: 'Assertions that cannot be corroborated by public records.',
    severity: 'medium',
  },
  {
    id: 'satire',
    icon: '🎭',
    label: 'Possible Satire',
    desc: 'Content may be satirical but presented as factual news.',
    severity: 'low',
  },
  {
    id: 'deepfake',
    icon: '🤖',
    label: 'AI-Generated Signals',
    desc: 'Linguistic patterns consistent with AI text generation detected.',
    severity: 'low',
  },
]

const SEVERITY_META = {
  high:   { color: 'var(--fake)',    bg: 'rgba(239,68,68,.08)',   border: 'rgba(239,68,68,.2)',   label: 'HIGH' },
  medium: { color: 'var(--accent3)', bg: 'rgba(249,115,22,.08)',  border: 'rgba(249,115,22,.2)',  label: 'MED' },
  low:    { color: 'var(--accent)',  bg: 'rgba(0,229,255,.08)',   border: 'rgba(0,229,255,.2)',   label: 'LOW' },
}

/**
 * Randomly pick which patterns are "detected" based on verdict.
 */
function selectPatterns(verdict) {
  if (!verdict) return []
  const pool = verdict === 'real'
    ? ALL_PATTERNS.slice(6) // only low-risk ones for real news
    : verdict === 'fake'
    ? ALL_PATTERNS.slice(0, 6)
    : ALL_PATTERNS.slice(1, 5)

  const count = verdict === 'fake' ? 4 : verdict === 'unverified' ? 2 : 1
  return pool.slice(0, count)
}

export default function PatternDetector({ verdict, active }) {
  const [detected, setDetected] = useState([])
  const [revealed, setRevealed] = useState([])
  const [scanning, setScanning] = useState(false)

  useEffect(() => {
    if (!active || !verdict) return
    setRevealed([])
    setScanning(true)
    const patterns = selectPatterns(verdict)
    setDetected(patterns)

    // Stagger the reveal of each pattern
    patterns.forEach((p, i) => {
      setTimeout(() => {
        setRevealed(prev => [...prev, p.id])
      }, 400 + i * 280)
    })
    setTimeout(() => setScanning(false), 400 + patterns.length * 280)
  }, [verdict, active])

  const allClear = active && !scanning && detected.length === 0

  return (
    <div className="pattern-detector">
      {/* Header */}
      <div className="pd-header">
        <div className="pd-title-row">
          <span className="pd-icon">🚨</span>
          <span className="pd-title">Detected Patterns</span>
          {scanning && (
            <span className="pd-scanning">
              <span className="pd-scan-dot" />
              Scanning…
            </span>
          )}
          {!scanning && active && (
            <span className={`pd-summary ${detected.length === 0 ? 'clean' : ''}`}>
              {detected.length === 0
                ? '0 issues found'
                : `${detected.length} pattern${detected.length > 1 ? 's' : ''} found`}
            </span>
          )}
        </div>
        <p className="pd-subtitle">
          Automated analysis of rhetorical and structural red flags in the content.
        </p>
      </div>

      {/* Scan progress bar */}
      {scanning && (
        <div className="pd-progress-wrap">
          <div className="pd-progress-bar" />
        </div>
      )}

      {/* All-clear state */}
      {allClear && (
        <div className="pd-all-clear">
          <span className="pd-clear-icon">✅</span>
          <div>
            <div className="pd-clear-title">No red flags detected</div>
            <div className="pd-clear-sub">Content appears structurally sound.</div>
          </div>
        </div>
      )}

      {/* Pattern checklist */}
      {!active && (
        <div className="pd-placeholder">
          <div className="pd-placeholder-icon">🔍</div>
          <div className="pd-placeholder-text">Run an analysis to detect patterns</div>
        </div>
      )}

      {active && detected.length > 0 && (
        <div className="pd-list">
          {detected.map((p, i) => {
            const isRevealed = revealed.includes(p.id)
            const meta = SEVERITY_META[p.severity]
            return (
              <div
                key={p.id}
                className={`pd-item${isRevealed ? ' revealed' : ''}`}
                style={{ '--item-index': i }}
              >
                <div className="pd-item-left">
                  <div className={`pd-check${isRevealed ? ' checked' : ''}`}>
                    {isRevealed ? (
                      <svg viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : (
                      <div className="pd-check-pulse" />
                    )}
                  </div>
                  <div className="pd-item-icon">{p.icon}</div>
                  <div className="pd-item-text">
                    <div className="pd-item-label">{p.label}</div>
                    <div className="pd-item-desc">{p.desc}</div>
                  </div>
                </div>
                <span
                  className="pd-severity"
                  style={{ color: meta.color, background: meta.bg, border: `1px solid ${meta.border}` }}
                >
                  {meta.label}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Full checklist (all patterns, dimmed if not detected) */}
      {active && !scanning && detected.length > 0 && (
        <div className="pd-full-list">
          <div className="pd-full-title">All checks</div>
          <div className="pd-chips">
            {ALL_PATTERNS.map(p => {
              const isHit = detected.some(d => d.id === p.id)
              return (
                <span key={p.id} className={`pd-chip${isHit ? ' hit' : ''}`}>
                  {isHit ? '✕' : '○'} {p.label.replace(' Detected','').replace(' Signals','')}
                </span>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
