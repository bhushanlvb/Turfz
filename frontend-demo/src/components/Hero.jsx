import React from 'react'

export default function Hero({ onFind }){
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-left">
          <div className="badge">Book Your Perfect Turf</div>
          <h2>Find & Book <span className="accent">Football Turfs</span> Near You</h2>
          <p className="lead">Discover premium sports turfs in your area. Book instantly, play confidently, and elevate your game.</p>
          <div className="hero-cta">
            <button className="primary" onClick={onFind}>Find Turfs Near Me</button>
            <button className="ghost">List Your Turf</button>
          </div>
        </div>
        <div className="hero-right">
          <div className="hero-image">
            <img alt="football turf" src="https://images.unsplash.com/photo-1503596476-1c12a8ba09a9?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=0f7b1b4f9b2a2b5b6d1c" />
          </div>
        </div>
      </div>
    </section>
  )
}
