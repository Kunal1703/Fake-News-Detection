import React, { useEffect, useState } from 'react'

const LS_KEY = 'truthlens_bookmarks'

function loadBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveBookmarks(items) {
  localStorage.setItem(LS_KEY, JSON.stringify(items))
}

/**
 * BookmarkManager — shown in the sidebar / below ResultCard
 * @param {{ currentResult, currentText, onLoadBookmark }} props
 */
export default function BookmarkManager({ currentResult, currentText, onLoadBookmark }) {
  const [bookmarks, setBookmarks] = useState(loadBookmarks)
  const [saved, setSaved]         = useState(false)
  const [open, setOpen]           = useState(false)

  // Check if current text is already bookmarked
  const alreadySaved = bookmarks.some(b => b.text === currentText)

  function handleSave() {
    if (!currentResult || !currentText || alreadySaved) return
    const entry = {
      id:         Date.now(),
      text:       currentText,
      snippet:    currentText.slice(0, 80) + (currentText.length > 80 ? '…' : ''),
      verdict:    currentResult.verdict,
      confidence: currentResult.confidence,
      savedAt:    new Date().toLocaleTimeString(),
    }
    const updated = [entry, ...bookmarks].slice(0, 20)
    setBookmarks(updated)
    saveBookmarks(updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleDelete(id) {
    const updated = bookmarks.filter(b => b.id !== id)
    setBookmarks(updated)
    saveBookmarks(updated)
  }

  function handleClearAll() {
    setBookmarks([])
    saveBookmarks([])
  }

  return (
    <div className="bookmark-manager">
      {/* Save button */}
      {currentResult && (
        <button
          className={`bm-save-btn${alreadySaved ? ' saved' : ''}`}
          onClick={handleSave}
          disabled={alreadySaved}
        >
          {saved ? (
            <><span>✓</span> Saved!</>
          ) : alreadySaved ? (
            <><span>🔖</span> Bookmarked</>
          ) : (
            <><span>🔖</span> Save Article</>
          )}
        </button>
      )}

      {/* Bookmark drawer */}
      <div className="bm-drawer">
        <button className="bm-drawer-toggle" onClick={() => setOpen(o => !o)}>
          <span>📚</span>
          Saved Articles
          <span className="bm-count">{bookmarks.length}</span>
          <span className={`bm-chevron${open ? ' open' : ''}`}>›</span>
        </button>

        {open && (
          <div className="bm-list">
            {bookmarks.length === 0 ? (
              <div className="bm-empty">No saved articles yet.</div>
            ) : (
              <>
                {bookmarks.map(b => (
                  <div key={b.id} className="bm-item">
                    <div
                      className="bm-item-content"
                      onClick={() => onLoadBookmark?.(b)}
                      title="Click to reload this article"
                    >
                      <span className={`bm-verdict bm-${b.verdict}`}>
                        {b.verdict === 'real' ? '✓' : b.verdict === 'fake' ? '⚠' : '?'}
                        {b.verdict.toUpperCase()}
                      </span>
                      <span className="bm-snippet">{b.snippet}</span>
                    </div>
                    <button className="bm-delete" onClick={() => handleDelete(b.id)} title="Remove">×</button>
                  </div>
                ))}
                <button className="bm-clear-all" onClick={handleClearAll}>Clear all</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
