import React, { useState } from 'react'

const MOCK_RESULTS = [
  {
    verdict: 'fake', confidence: 94.7, credibility: 'Low', sentiment: 'Alarming', bias: 'High',
    features: [['Clickbait words', 92], ['Missing sources', 87], ['Emotional tone', 78]],
  },
  {
    verdict: 'real', confidence: 91.2, credibility: 'High', sentiment: 'Neutral', bias: 'Low',
    features: [['Cited sources', 95], ['Factual tone', 88], ['Verified data', 82]],
  },
  {
    verdict: 'unverified', confidence: 67.4, credibility: 'Medium', sentiment: 'Mixed', bias: 'Medium',
    features: [['Partial sources', 58], ['Mixed tone', 61], ['Needs context', 55]],
  },
]

function mockAnalyze() {
  return new Promise(res => {
    setTimeout(() => res(MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)]), 1200)
  })
}

const VERDICT_ICONS = { real: '✓', fake: '⚠', unverified: '?' }

function MiniBar({ value, verdict }) {
  const color = verdict === 'real' ? 'var(--real)' : verdict === 'fake' ? 'var(--fake)' : 'var(--accent3)'
  return (
    <div className="cmp-mini-bar-wrap">
      <div className="cmp-mini-bar" style={{ width: `${value}%`, background: color }} />
    </div>
  )
}

function ArticlePane({ index, result, loading, onAnalyze }) {
  const [text, setText] = useState('')
  const label = `Article ${index === 0 ? 'A' : 'B'}`

  return (
    <div className={`cmp-pane${result ? ` cmp-pane-${result.verdict}` : ''}`}>
      <div className="cmp-pane-label">{label}</div>
      <textarea
        className="cmp-textarea"
        placeholder={`Paste ${label.toLowerCase()} here…`}
        value={text}
        onChange={e => setText(e.target.value)}
        rows={5}
      />
      <button
        className="cmp-analyze-btn"
        onClick={() => onAnalyze(text, index)}
        disabled={loading || !text.trim()}
      >
        {loading ? (
          <><div className="cmp-spinner" /> Analyzing…</>
        ) : (
          <>⚡ Analyze</>
        )}
      </button>

      {result && (
        <div className="cmp-result">
          <div className={`cmp-verdict cmp-verdict-${result.verdict}`}>
            {VERDICT_ICONS[result.verdict]} {result.verdict.toUpperCase()}
            <span className="cmp-conf">{result.confidence}%</span>
          </div>
          <div className="cmp-metrics">
            <div className="cmp-metric"><span>Credibility</span><b>{result.credibility}</b></div>
            <div className="cmp-metric"><span>Sentiment</span><b>{result.sentiment}</b></div>
            <div className="cmp-metric"><span>Bias</span><b>{result.bias}</b></div>
          </div>
          <div className="cmp-features">
            {result.features.map(([label, val]) => (
              <div key={label} className="cmp-feature-row">
                <span className="cmp-feature-label">{label}</span>
                <MiniBar value={val} verdict={result.verdict} />
                <span className="cmp-feature-pct">{val}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function ArticleCompare() {
  const [open, setOpen]           = useState(false)
  const [results, setResults]     = useState([null, null])
  const [loading, setLoading]     = useState([false, false])

  async function handleAnalyze(text, idx) {
    if (!text.trim()) return
    setLoading(prev => prev.map((v, i) => i === idx ? true : v))
    const result = await mockAnalyze()
    setResults(prev => prev.map((v, i) => i === idx ? result : v))
    setLoading(prev => prev.map((v, i) => i === idx ? false : v))
  }

  // Comparison summary
  const both = results[0] && results[1]
  const winner = both
    ? results[0].confidence > results[1].confidence
      ? { label: 'Article A', result: results[0] }
      : { label: 'Article B', result: results[1] }
    : null

  return (
    <div className="article-compare">
      <button className="cmp-toggle" onClick={() => setOpen(o => !o)}>
        <span className="cmp-toggle-icon">⚔️</span>
        Compare Two Articles
        <span className={`cmp-chevron${open ? ' open' : ''}`}>›</span>
      </button>

      {open && (
        <div className="cmp-body">
          <p className="cmp-intro">
            Paste two articles side-by-side and compare their credibility scores instantly.
          </p>

          <div className="cmp-panels">
            <ArticlePane index={0} result={results[0]} loading={loading[0]} onAnalyze={handleAnalyze} />
            <div className="cmp-divider">
              <span>VS</span>
            </div>
            <ArticlePane index={1} result={results[1]} loading={loading[1]} onAnalyze={handleAnalyze} />
          </div>

          {both && (
            <div className="cmp-summary">
              <div className="cmp-summary-title">📊 Comparison Result</div>
              <div className="cmp-summary-row">
                <div className="cmp-summary-col">
                  <span className="cmp-summary-label">Article A</span>
                  <span className={`cmp-summary-verdict cmp-verdict-${results[0].verdict}`}>
                    {results[0].confidence}% {results[0].verdict}
                  </span>
                </div>
                <div className="cmp-summary-col">
                  <span className="cmp-summary-label">Article B</span>
                  <span className={`cmp-summary-verdict cmp-verdict-${results[1].verdict}`}>
                    {results[1].confidence}% {results[1].verdict}
                  </span>
                </div>
              </div>
              <div className="cmp-winner">
                <span className="cmp-winner-icon">🏆</span>
                <b>{winner.label}</b> has higher confidence ({winner.result.confidence}%)
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
