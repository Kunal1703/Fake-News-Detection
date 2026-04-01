import React, { useEffect, useState } from 'react'

/**
 * Animated feature-importance bar chart.
 * @param {{ features: Array<[string, number]>, verdict: 'real'|'fake'|'unverified' }} props
 */
export default function FeatureChart({ features, verdict }) {
  const [widths, setWidths] = useState(features.map(() => 0))

  useEffect(() => {
    const id = setTimeout(() => setWidths(features.map(([, v]) => v)), 100)
    return () => clearTimeout(id)
  }, [features])

  const barColor =
    verdict === 'real'       ? 'var(--real)'
    : verdict === 'fake'     ? 'var(--fake)'
    : 'var(--accent3)'

  return (
    <div className="features-section">
      <div className="features-title">TOP FEATURES</div>
      {features.map(([label, val], i) => (
        <div className="feature-row" key={label}>
          <span className="feature-label">{label}</span>
          <div className="feature-bar-wrap">
            <div
              className="feature-bar"
              style={{ width: `${widths[i]}%`, background: barColor }}
            />
          </div>
          <span className="feature-pct">{val}%</span>
        </div>
      ))}
    </div>
  )
}