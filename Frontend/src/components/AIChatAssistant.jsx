import React, { useEffect, useRef, useState } from 'react'

const SUGGESTED_PROMPTS = [
  { icon: '🕵️', text: 'Why is this fake?' },
  { icon: '⚖️', text: 'What makes it biased?' },
  { icon: '📚', text: 'How to verify this claim?' },
  { icon: '🧠', text: 'Explain the red flags' },
  { icon: '🌐', text: 'Find credible sources' },
  { icon: '📊', text: 'What is the confidence score based on?' },
]

function buildSystemPrompt(articleText, result) {
  const ctx = result
    ? `The article was classified as "${result.verdict.toUpperCase()}" with ${result.confidence}% confidence. Credibility: ${result.credibility}. Sentiment: ${result.sentiment}. Bias: ${result.bias}.`
    : 'No analysis has been run yet.'

  const snippet = articleText
    ? `\n\nArticle snippet: "${articleText.slice(0, 400)}${articleText.length > 400 ? '…' : ''}"`
    : ''

  return `You are TruthLens AI, an expert in media literacy, misinformation detection, and news verification. You help users understand why an article may be fake, biased, or credible.

Context about the current article analysis:
${ctx}${snippet}

Be concise, direct, and educational. Use plain language. Keep responses under 120 words unless the user asks for detail. Use bullet points for lists. Do not repeat the question back. Be honest when uncertain.`
}

async function callClaudeAPI(messages, systemPrompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages,
    }),
  })
  const data = await response.json()
  if (data.error) throw new Error(data.error.message)
  return data.content?.find(b => b.type === 'text')?.text ?? 'No response.'
}

export default function AIChatAssistant({ articleText, analysisResult }) {
  const [open, setOpen]       = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const bottomRef             = useRef(null)
  const inputRef              = useRef(null)

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage(text) {
    const trimmed = (text || input).trim()
    if (!trimmed || loading) return

    setInput('')
    setError(null)

    const userMsg = { role: 'user', content: trimmed }
    const history = [...messages, userMsg]
    setMessages(history)
    setLoading(true)

    try {
      const systemPrompt = buildSystemPrompt(articleText, analysisResult)
      // Build API messages (exclude system, send as alternating user/assistant)
      const apiMessages = history.map(m => ({ role: m.role, content: m.content }))
      const reply = await callClaudeAPI(apiMessages, systemPrompt)
      setMessages([...history, { role: 'assistant', content: reply }])
    } catch (err) {
      setError('Could not reach AI. Check your connection or API key.')
      setMessages(history) // revert to before assistant message
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const hasContext = !!analysisResult || !!articleText

  return (
    <>
      {/* Floating trigger button */}
      <button
        className={`chat-fab${open ? ' chat-fab-open' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="Ask AI about this news"
      >
        {open ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        ) : (
          <>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span className="chat-fab-label">Ask AI</span>
            <span className="chat-fab-ping" />
          </>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="chat-panel">
          {/* Header */}
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-avatar">🤖</div>
              <div>
                <div className="chat-title">TruthLens AI</div>
                <div className="chat-status">
                  <span className="chat-status-dot" />
                  {hasContext ? 'Analyzing your article' : 'Ready to help'}
                </div>
              </div>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}>×</button>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-welcome">
                <div className="chat-welcome-icon">💬</div>
                <p className="chat-welcome-title">Ask me about this article</p>
                <p className="chat-welcome-sub">
                  {hasContext
                    ? 'I have context about your analysis. Try one of these:'
                    : 'Run an analysis first for the best answers, or just ask:'}
                </p>
                <div className="chat-suggestions">
                  {SUGGESTED_PROMPTS.map(p => (
                    <button
                      key={p.text}
                      className="chat-suggestion"
                      onClick={() => sendMessage(p.text)}
                    >
                      <span>{p.icon}</span> {p.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`chat-msg chat-msg-${m.role}`}>
                {m.role === 'assistant' && <div className="chat-msg-avatar">🤖</div>}
                <div className="chat-msg-bubble">
                  {m.content.split('\n').map((line, j) => (
                    <p key={j}>{line}</p>
                  ))}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-msg chat-msg-assistant">
                <div className="chat-msg-avatar">🤖</div>
                <div className="chat-msg-bubble chat-typing">
                  <span /><span /><span />
                </div>
              </div>
            )}

            {error && (
              <div className="chat-error">{error}</div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="chat-input-wrap">
            {messages.length > 0 && (
              <div className="chat-quick-prompts">
                {SUGGESTED_PROMPTS.slice(0, 3).map(p => (
                  <button
                    key={p.text}
                    className="chat-quick-btn"
                    onClick={() => sendMessage(p.text)}
                    disabled={loading}
                  >
                    {p.text}
                  </button>
                ))}
              </div>
            )}
            <div className="chat-input-row">
              <textarea
                ref={inputRef}
                className="chat-input"
                rows={1}
                placeholder="Ask about bias, sources, credibility…"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button
                className="chat-send"
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
              >
                {loading ? <div className="chat-send-spinner" /> : '↑'}
              </button>
            </div>
            <div className="chat-footer-note">Powered by Claude · Press Enter to send</div>
          </div>
        </div>
      )}
    </>
  )
}
