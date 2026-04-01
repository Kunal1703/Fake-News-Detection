import React, { useRef, useState } from 'react'
import ResultCard from './ResultCard'
import PatternDetector from './PatternDetector'
import BookmarkManager from './BookmarkManager'

const LS_HISTORY_KEY = 'truthlens_history'

function saveToHistory(text, result) {
  try {
    const existing = JSON.parse(localStorage.getItem(LS_HISTORY_KEY) || '[]')
    const entry = {
      id: Date.now(), snippet: text.slice(0, 100) + (text.length > 100 ? '…' : ''),
      text, verdict: result.verdict, confidence: result.confidence,
      time: new Date().toLocaleTimeString(),
    }
    localStorage.setItem(LS_HISTORY_KEY, JSON.stringify([entry, ...existing].slice(0, 50)))
  } catch (_) {}
}

// Mock results for demo (replace with real API call)
const MOCK_RESULTS = [
  {
    verdict: 'fake',
    confidence: 94.7,
    credibility: 'Low',
    sentiment: 'Alarming',
    bias: 'High',
    features: [
      ['Clickbait words', 92],
      ['Missing sources', 87],
      ['Emotional tone', 78],
      ['Unverified claims', 88],
      ['Inconsistencies', 65],
    ],
  },
  {
    verdict: 'real',
    confidence: 91.2,
    credibility: 'High',
    sentiment: 'Neutral',
    bias: 'Low',
    features: [
      ['Cited sources', 95],
      ['Factual tone', 88],
      ['Verified data', 82],
      ['Consistent facts', 90],
      ['Author credible', 74],
    ],
  },
  {
    verdict: 'unverified',
    confidence: 67.4,
    credibility: 'Medium',
    sentiment: 'Mixed',
    bias: 'Medium',
    features: [
      ['Partial sources', 58],
      ['Some claims', 72],
      ['Mixed tone', 61],
      ['Needs context', 55],
      ['Partial facts', 63],
    ],
  },
]

export default function InputForm({ textareaRef, onResultChange }) {
  const [tab, setTab]         = useState('text')
  const [text, setText]       = useState('')
  const [url, setUrl]         = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const [patternActive, setPatternActive] = useState(false)
  const resultRef             = useRef(null)
  const charCount             = text.length
  const activeInput           = tab === 'text' ? text : url

  function handleAnalyze() {
    if (loading) return
    setLoading(true)
    setResult(null)
    setPatternActive(false)
    setTimeout(() => {
      const r = MOCK_RESULTS[Math.floor(Math.random() * MOCK_RESULTS.length)]
      setLoading(false)
      setResult(r)
      setPatternActive(true)
      saveToHistory(tab === 'text' ? text : url, r)
      onResultChange?.(r, tab === 'text' ? text : url)
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50)
    }, 1600)
  }

  function handleLoadBookmark(bookmark) {
    setText(bookmark.text)
    setTab('text')
    textareaRef?.current?.focus()
  }

  return (
    <div className="detector-card">
      <div className="detector-tabs">
        <button className={`detector-tab${tab === 'text' ? ' active' : ''}`} onClick={() => setTab('text')}>Paste Text</button>
        <button className={`detector-tab${tab === 'url' ? ' active' : ''}`} onClick={() => setTab('url')}>Enter URL</button>
      </div>

      {tab === 'text' ? (
        <textarea ref={textareaRef} className="detector-textarea"
          placeholder="Paste a news article, headline, or claim here to analyze it instantly…"
          value={text} onChange={e => setText(e.target.value)} maxLength={5000} />
      ) : (
        <input className="detector-url-input" placeholder="https://example.com/article"
          value={url} onChange={e => setUrl(e.target.value)} />
      )}

      <div className="input-footer">
        {tab === 'text' && <span className="char-count">{charCount} / 5000 chars</span>}
        <button className="analyze-btn" onClick={handleAnalyze} disabled={loading || !activeInput.trim()}>
          {loading ? <><div className="spinner" /> Analyzing…</> : <><span className="btn-icon">⚡</span> Analyze Now</>}
        </button>
      </div>

      <div ref={resultRef}>
        {result && <ResultCard result={result} />}
      </div>

      {result && (
        <div style={{ marginTop: '16px' }}>
          <PatternDetector verdict={result?.verdict} active={patternActive} />
        </div>
      )}

      <div style={{ marginTop: '16px' }}>
        <BookmarkManager
          currentResult={result}
          currentText={tab === 'text' ? text : url}
          onLoadBookmark={handleLoadBookmark}
        />
      </div>
    </div>
  )
}
