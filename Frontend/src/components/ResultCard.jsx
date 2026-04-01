import React from 'react'
import ConfidenceBar from './ConfidenceBar'
import FeatureChart from './FeatureChart'

const VERDICT_META = {
  real:       { icon: '✓', label: 'CREDIBLE',   credibilityColor: 'var(--real)',    sentimentColor: 'var(--accent)', biasColor: 'var(--accent3)' },
  fake:       { icon: '⚠', label: 'FAKE NEWS',  credibilityColor: 'var(--fake)',    sentimentColor: 'var(--accent)', biasColor: 'var(--accent3)' },
  unverified: { icon: '?', label: 'UNVERIFIED', credibilityColor: 'var(--accent3)', sentimentColor: 'var(--accent)', biasColor: 'var(--accent3)' },
}

/**
 * Full result card showing verdict, confidence, metrics, and feature chart.
 * @param {{ result: PredictResult }} props
 */
export default function ResultCard({ result }) {
  if (!result) return null

  const { verdict, confidence, credibility, sentiment, bias, features } = result
  const meta = VERDICT_META[verdict] ?? VERDICT_META.unverified
  const confLabel = `CONFIDENCE — ${confidence}%`

  return (
    <div className="result-panel">
      <div className="result-inner">
        {/* Header: verdict badge + confidence bar */}
        <div className="result-header">
          <div className={`verdict-badge ${verdict}`}>
            <span className="verdict-icon">{meta.icon}</span>
            {meta.label}
          </div>
          <ConfidenceBar
            confidence={confidence}
            verdict={verdict}
            label={confLabel}
          />
        </div>

        {/* Metrics grid */}
        <div className="metrics-grid">
          <div className="metric">
            <div className="metric-val" style={{ color: meta.credibilityColor }}>
              {credibility}
            </div>
            <div className="metric-label">CREDIBILITY</div>
          </div>
          <div className="metric">
            <div className="metric-val" style={{ color: meta.sentimentColor }}>
              {sentiment}
            </div>
            <div className="metric-label">SENTIMENT</div>
          </div>
          <div className="metric">
            <div className="metric-val" style={{ color: meta.biasColor }}>
              {bias}
            </div>
            <div className="metric-label">BIAS SCORE</div>
          </div>
        </div>

        {/* Feature importance bars */}
        <FeatureChart features={features} verdict={verdict} />
      </div>
    </div>
  )
}