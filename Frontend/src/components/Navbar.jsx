import React from 'react'

export default function Navbar({ onTryNow }) {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <div className="navbar-logo-icon">⚡</div>
        TruthLens
      </div>

      <div className="navbar-links">
        <a href="#features">Features</a>
        <a href="#pipeline">Pipeline</a>
        <a href="#models">Models</a>
        <a href="#tech">Stack</a>
      </div>

      <button
        className="navbar-cta"
        onClick={onTryNow}
      >
        Try it now
      </button>
    </nav>
  )
}