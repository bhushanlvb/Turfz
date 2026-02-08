import React from 'react'

export default function Header({ onAuthClick, onSignupClick, onBookings }){
  return (
    <header className="site-header">
      <div className="container">
        <div className="brand">
          <div className="brand-icon"><img src="https://www.svgrepo.com/svg/525901/football" alt="Turfz" style={{width:26,height:26}}/></div>
          <div>
            <div className="brand-title">TURFZ</div>
          </div>
        </div>
        <nav className="site-nav">
          <button className="nav-link" onClick={onBookings}>Bookings</button>
          <button className="nav-link" onClick={onAuthClick}>Login</button>
          <button className="nav-cta" onClick={onSignupClick}>Sign Up</button>
        </nav>
      </div>
    </header>
  )
}
