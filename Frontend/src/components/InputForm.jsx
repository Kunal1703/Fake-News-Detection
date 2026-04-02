import React, { useRef, useState } from 'react'
import ResultCard from './ResultCard'
import PatternDetector from './PatternDetector'
import BookmarkManager from './BookmarkManager'
import { predict } from '../api/predict'

// BUG FIXED 3: was using MOCK_RESULTS + setTimeout — now calls real API

const LS_HISTORY_KEY = 'truthlens_history'

function saveToHistory(text, result) {
  try {
    const existing = JSON.parse(localStorage.getItem(LS_HISTORY_KEY) || '[]')
    const entry = {
      id: Date.now(),
      snippet: text.slice(0, 100) + (text.length > 100 ? '…' : ''),
      text,
      verdict:    result.verdict,
      confidence: result.confidence,
      time: new Date().toLocaleTimeString(),
    }
    localStorage.setItem(LS_HISTORY_KEY, JSON.stringify([entry, ...existing].slice(0, 50)))
  } catch (_) {}
}

/**
 * Map Flask /predict response → shape your UI components expect.
 *
 * Flask returns:
 *   { prediction: "FAKE"|"REAL", verdict: "FAKE"|"REAL"|"UNCERTAIN",
 *     confidence: 0.0–1.0, top_features: [{feature, score}, ...] }
 *
 * UI expects:
 *   { verdict: "fake"|"real"|"unverified", confidence: 0–100,
 *     credibility, sentiment, bias, features: [[label, pct], ...] }
 */
function mapBackendResult(data) {
  const rawVerdict = (data.verdict || data.prediction || 'UNCERTAIN').toUpperCase()
  const verdict =
    rawVerdict === 'FAKE' ? 'fake' :
    rawVerdict === 'REAL' ? 'real' :
    'unverified'

  const confidence = Math.round((data.confidence || 0) * 100 * 10) / 10

  const features = (data.top_features || []).slice(0, 5).map(f => [
    f.feature,
    Math.round((f.score || 0) * 100),
  ])

  const credibility = confidence >= 80 ? (verdict === 'real' ? 'High' : 'Low') : 'Medium'
  const sentiment   = verdict === 'fake' ? 'Alarming' : verdict === 'real' ? 'Neutral' : 'Mixed'
  const bias        = verdict === 'fake' ? 'High'     : verdict === 'real' ? 'Low'     : 'Medium'

  return { verdict, confidence, credibility, sentiment, bias, features }
}

export default function InputForm({ textareaRef, onResultChange }) {
  const [tab,           setTab]           = useState('text')
  const [text,          setText]          = useState('')
  const [url,           setUrl]           = useState('')
  const [loading,       setLoading]       = useState(false)
  const [result,        setResult]        = useState(null)
  const [error,         setError]         = useState(null)
  const [patternActive, setPatternActive] = useState(false)
  const resultRef   = useRef(null)
  const charCount   = text.length
  const activeInput = tab === 'text' ? text : url

  async function handleAnalyze() {
    if (loading || !activeInput.trim()) return
    setLoading(true)
    setResult(null)
    setError(null)
    setPatternActive(false)

    try {
      const payload = tab === 'text' ? { text } : { url }
      const raw     = await predict(payload)   // ← REAL API CALL
      const mapped  = mapBackendResult(raw)
      setResult(mapped)
      setPatternActive(true)
      saveToHistory(activeInput, mapped)
      onResultChange?.(mapped, activeInput)
      setTimeout(
        () => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
        50
      )
    } catch (err) {
      console.error('[InputForm] API error:', err)
      setError(
        err.message.includes('Failed to fetch')
          ? 'Cannot connect to backend. Is Flask running?\n  Run: cd backend && python app.py'
          : err.message
      )
    } finally {
      setLoading(false)
    }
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
        <button className={`detector-tab${tab === 'url'  ? ' active' : ''}`} onClick={() => setTab('url')}>Enter URL</button>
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

      {error && (
        <div style={{
          marginTop:'12px', padding:'12px 16px', whiteSpace:'pre-line',
          background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)',
          borderRadius:'10px', color:'#f87171', fontSize:'13px',
        }}>
          ⚠ {error}
        </div>
      )}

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