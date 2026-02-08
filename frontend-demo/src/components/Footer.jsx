import React from 'react'

export default function Footer(){
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-left">© {new Date().getFullYear()} TURFZ. All rights reserved.</div>
        <div className="footer-right">Built for demo · Local only</div>
      </div>
    </footer>
  )
}
