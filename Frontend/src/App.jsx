import React, { useEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import InputForm from './components/InputForm'
import HistoryTable from './components/HistoryTable'
import ArticleCompare from './components/ArticleCompare'
import AIChatAssistant from './components/AIChatAssistant'

/* ────────────────────────────────────────
   Static data for sections
──────────────────────────────────────── */
const STATS = [
  { target: 97.3, label: 'Model Accuracy (%)' },
  { target: 50,   label: 'Training Articles (K+)' },
  { target: 6,    label: 'ML Models Trained' },
  { target: 120,  label: 'Avg Inference (ms)' },
]

const FEATURES = [
  { icon: '🔬', title: 'Multi-model Ensemble',    desc: 'Combines Logistic Regression, Random Forest, and fine-tuned BERT to vote on every prediction, reducing single-model bias.',                tag: 'scikit-learn + transformers', cls: 'feat-icon-1' },
  { icon: '🧠', title: 'BERT Embeddings',          desc: 'Context-aware sentence embeddings that understand semantic nuance, satire, and misleading framing in text.',                         tag: 'bert-base-uncased',           cls: 'feat-icon-2' },
  { icon: '📊', title: 'SHAP Explainability',      desc: 'Every verdict comes with a ranked list of influential keywords, so you understand exactly why the model decided what it did.',      tag: 'SHAP + LIME',                 cls: 'feat-icon-3' },
  { icon: '⚡', title: 'Real-time Analysis',       desc: 'FastAPI backend with model caching delivers predictions in under 150 ms. Paste text or drop a URL — results are instant.',         tag: 'FastAPI + uvicorn',           cls: 'feat-icon-4' },
  { icon: '🌐', title: 'URL Scraping',             desc: 'Automatically extracts clean article body text from any news URL using newspaper3k, bypassing paywalls gracefully.',               tag: 'newspaper3k + BS4',           cls: 'feat-icon-5' },
  { icon: '📈', title: 'Bias & Sentiment Score',   desc: 'Beyond fake/real — the system scores emotional manipulation, political leaning, and sensationalist language patterns.',             tag: 'VADER + custom classifier',   cls: 'feat-icon-6' },
]

const PIPELINE_STEPS = [
  { num: '01', title: 'Ingest',     desc: 'Text or URL input, scraping & cleaning' },
  { num: '02', title: 'Preprocess', desc: 'Tokenize, remove noise, lemmatize' },
  { num: '03', title: 'Vectorize',  desc: 'TF-IDF + BERT contextual embeddings' },
  { num: '04', title: 'Classify',   desc: 'Ensemble vote across 3 models' },
  { num: '05', title: 'Explain',    desc: 'SHAP values → feature importance' },
]

const MODELS = [
  { name: 'BERT Fine-tuned', acc: 97.3, tag: 'best-tag',  tagLabel: 'BEST',     bar: 'linear-gradient(90deg,#16a34a,var(--real))' },
  { name: 'Random Forest',   acc: 94.1, tag: 'good-tag',  tagLabel: 'STRONG',   bar: 'linear-gradient(90deg,#0097aa,var(--accent))' },
  { name: 'Logistic Reg.',   acc: 91.7, tag: 'good-tag',  tagLabel: 'GOOD',     bar: 'linear-gradient(90deg,#5b21b6,var(--accent2))' },
  { name: 'Naive Bayes',     acc: 89.4, tag: 'base-tag',  tagLabel: 'BASELINE', bar: 'linear-gradient(90deg,#92400e,var(--accent3))' },
  { name: 'SVM (Linear)',    acc: 86.2, tag: 'base-tag',  tagLabel: 'BASELINE', bar: 'linear-gradient(90deg,#374151,#6b7280)' },
]

const TECH_PILLS = [
  { label: 'Python 3.11',  color: '#3b82f6' },
  { label: 'FastAPI',      color: '#f97316' },
  { label: 'scikit-learn', color: '#22c55e' },
  { label: 'PyTorch',      color: '#fbbf24' },
  { label: 'HuggingFace',  color: '#a78bfa' },
  { label: 'SHAP',         color: '#34d399' },
  { label: 'pandas',       color: '#60a5fa' },
  { label: 'NLTK / spaCy', color: '#f472b6' },
  { label: 'React 18',     color: '#38bdf8' },
  { label: 'Recharts',     color: '#fb923c' },
  { label: 'newspaper3k',  color: '#a3e635' },
  { label: 'SQLite',       color: '#e2e8f0' },
  { label: 'Docker',       color: '#06b6d4' },
  { label: 'Jupyter',      color: '#818cf8' },
]

/* ────────────────────────────────────────
   Number animation helper
──────────────────────────────────────── */
function animateNum(el, target) {
  let startTime = null
  const duration = 1800
  function step(ts) {
    if (!startTime) startTime = ts
    const p    = Math.min((ts - startTime) / duration, 1)
    const ease = 1 - Math.pow(1 - p, 4)
    const val  = ease * target
    el.textContent = target % 1 === 0 ? Math.round(val) : val.toFixed(1)
    if (p < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

/* ────────────────────────────────────────
   App
──────────────────────────────────────── */
export default function App() {
  const textareaRef = useRef(null)
  const cursorRef   = useRef(null)
  const ringRef     = useRef(null)
  const mx = useRef(0), my = useRef(0)
  const rx = useRef(0), ry = useRef(0)
  const [lastResult, setLastResult] = useState(null)
  const [lastText,   setLastText]   = useState('')

  function handleResultChange(result, text) {
    setLastResult(result)
    setLastText(text)
  }

  /* Custom cursor */
  useEffect(() => {
    const cursor = cursorRef.current
    const ring   = ringRef.current
    if (!cursor || !ring) return

    const onMove = (e) => {
      mx.current = e.clientX
      my.current = e.clientY
      cursor.style.left = e.clientX + 'px'
      cursor.style.top  = e.clientY + 'px'
    }
    document.addEventListener('mousemove', onMove)

    let raf
    function animRing() {
      rx.current += (mx.current - rx.current) * 0.12
      ry.current += (my.current - ry.current) * 0.12
      ring.style.left = rx.current + 'px'
      ring.style.top  = ry.current + 'px'
      raf = requestAnimationFrame(animRing)
    }
    animRing()

    const hoverEls = document.querySelectorAll('a, button, .feat-card, .model-row, .pipe-step, .tech-pill, .history-table tr')
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.transform = 'translate(-50%,-50%) scale(2)'
        ring.style.width  = '56px'
        ring.style.height = '56px'
      })
      el.addEventListener('mouseleave', () => {
        cursor.style.transform = 'translate(-50%,-50%) scale(1)'
        ring.style.width  = '36px'
        ring.style.height = '36px'
      })
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  /* Mouse radial on feat-cards */
  useEffect(() => {
    document.querySelectorAll('.feat-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%')
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%')
      })
    })
  }, [])

  /* Intersection observer for scroll animations + stat counters + model bars */
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const el    = entry.target
        const delay = parseInt(el.dataset.delay || 0)

        setTimeout(() => el.classList.add('visible'), delay)

        if (el.classList.contains('stat-item')) {
          const numEl  = el.querySelector('.stat-num')
          const target = parseFloat(numEl.dataset.target)
          animateNum(numEl, target)
        }

        if (el.classList.contains('model-row')) {
          const acc = parseFloat(el.dataset.acc)
          setTimeout(() => {
            const bar = el.querySelector('.model-bar')
            if (bar) bar.style.width = acc + '%'
          }, delay + 100)
        }

        io.unobserve(el)
      })
    }, { threshold: 0.15 })

    document.querySelectorAll(
      '.feat-card, .stat-item, .pipe-step, .model-row, .tech-pill'
    ).forEach(el => io.observe(el))

    return () => io.disconnect()
  }, [])

  function handleTryNow() {
    textareaRef.current?.focus()
    textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <>
      {/* Custom cursor */}
      <div id="cursor" ref={cursorRef} />
      <div id="cursor-ring" ref={ringRef} />

      {/* Background glow */}
      <div className="bg-glow">
        <div className="glow-1" />
        <div className="glow-2" />
        <div className="glow-3" />
      </div>

      <Navbar onTryNow={handleTryNow} />

      {/* ── HERO ── */}
      <section id="hero" className="hero">
        <div className="hero-badge">
          <span className="badge-dot" />
          AI-powered · Real-time · 97.3% accurate
        </div>

        <h1 className="hero-title">
          <span className="line1">Detect what's</span>
          <span className="line2">Real or Fake</span>
        </h1>

        <p className="hero-sub">
          Powered by NLP &amp; machine learning. Paste any article or URL to instantly
          verify its credibility with explainable AI.
        </p>

        <InputForm textareaRef={textareaRef} onResultChange={handleResultChange} />

        <div className="scroll-cue">
          <span>SCROLL TO EXPLORE</span>
          <div className="scroll-line" />
        </div>
      </section>

      {/* ── STATS ── */}
      <section id="stats" className="stats-section">
        <div className="stats-inner">
          {STATS.map((s, i) => (
            <div className="stat-item" key={i} data-delay={i * 100}>
              <div className="stat-num" data-target={s.target}>0</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="features-cards-section">
        <div className="section-header">
          <div className="section-eyebrow">What makes it powerful</div>
          <h2 className="section-title">Built to be <span>undeceivable</span></h2>
        </div>
        <div className="feat-cards-grid">
          {FEATURES.map((f, i) => (
            <div className="feat-card" key={i} data-delay={i * 100}>
              <div className={`feat-icon ${f.cls}`}>{f.icon}</div>
              <div className="feat-title">{f.title}</div>
              <div className="feat-desc">{f.desc}</div>
              <div className="feat-tag">{f.tag}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PIPELINE ── */}
      <section id="pipeline" className="pipeline-section">
        <div className="section-header">
          <div className="section-eyebrow">Under the hood</div>
          <h2 className="section-title">The <span>ML pipeline</span></h2>
        </div>
        <div className="pipeline-steps">
          {PIPELINE_STEPS.map((step, i) => (
            <div className="pipe-step" key={i} data-delay={i * 100}>
              <div className="pipe-num">{step.num}</div>
              <div className="pipe-step-title">{step.title}</div>
              <div className="pipe-step-desc">{step.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── MODELS ── */}
      <section id="models" className="models-section">
        <div className="section-header">
          <div className="section-eyebrow">Benchmark results</div>
          <h2 className="section-title"><span>Model</span> comparison</h2>
        </div>
        <div className="model-list">
          {MODELS.map((m, i) => (
            <div className="model-row" key={i} data-delay={i * 100} data-acc={m.acc}>
              <div className="model-name">{m.name}</div>
              <div className="model-bar-wrap">
                <div className="model-bar" style={{ width: '0%', background: m.bar }} />
              </div>
              <div className="model-score">{m.acc}%</div>
              <span className={`model-tag ${m.tag}`}>{m.tagLabel}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section id="tech" className="tech-section">
        <div className="tech-inner">
          <div className="section-header" style={{ textAlign: 'left' }}>
            <div className="section-eyebrow">Technology</div>
            <h2 className="section-title" style={{ fontSize: 'clamp(28px,4vw,42px)' }}>
              Built with the <span>right tools</span>
            </h2>
          </div>
          <div className="tech-grid">
            {TECH_PILLS.map((p, i) => (
              <div className="tech-pill" key={p.label} data-delay={i * 50}>
                <span className="pill-dot" style={{ background: p.color }} />
                {p.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HISTORY ── */}
      <section id="history" className="history-section">
        <div className="section-header">
          <div className="section-eyebrow">Demo data</div>
          <h2 className="section-title">Recent <span>predictions</span></h2>
        </div>
        <HistoryTable />
      </section>

      {/* ── COMPARE ── */}
      <section id="compare" className="compare-section">
        <div className="section-header">
          <div className="section-eyebrow">Side-by-side analysis</div>
          <h2 className="section-title">Compare <span>two articles</span></h2>
        </div>
        <ArticleCompare />
      </section>

      {/* ── FOOTER ── */}
      <footer className="site-footer">
        <div className="footer-logo">
          <div className="footer-logo-icon">⚡</div>
          TruthLens
        </div>
        <div className="footer-note">Built as a data science project · Powered by ML + NLP</div>
        <div className="footer-links">
          <a href="#">GitHub</a>
          <a href="#">Docs</a>
          <a href="#">API</a>
        </div>
      </footer>
      {/* ── AI CHAT ASSISTANT (floating) ── */}
      <AIChatAssistant articleText={lastText} analysisResult={lastResult} />
    </>
  )
}
