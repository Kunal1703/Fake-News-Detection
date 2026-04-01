import React, { useEffect, useRef, useState } from 'react'

/**
 * Animated confidence progress bar.
 * @param {{ confidence: number, verdict: 'real'|'fake'|'unverified', label: string }} props
 */
export default function ConfidenceBar({ confidence, verdict, label }) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    // Slight delay so CSS transition fires after mount
    const id = setTimeout(() => setWidth(confidence), 50)
    return () => clearTimeout(id)
  }, [confidence])

  return (
    <div className="confidence-wrap">
      <div className="conf-label">{label}</div>
      <div className="conf-bar">
        <div
          className={`conf-fill ${verdict}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  )
}