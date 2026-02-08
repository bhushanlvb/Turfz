import React, { useState, useEffect } from 'react'
import NearbyTurfs from './components/NearbyTurfs'
import OwnerCreate from './components/OwnerCreate'
import Auth from './components/Auth'
import Header from './components/Header'
import Hero from './components/Hero'
import Footer from './components/Footer'
import Bookings from './components/Bookings'

export default function App(){
  const [token, setToken] = useState('')
  const [tab, setTab] = useState('home')

  useEffect(()=>{
    const t = localStorage.getItem('turfz_token')
    if (t) setToken(t)
  }, [])

  function handleSetToken(t){
    setToken(t)
    if (t) localStorage.setItem('turfz_token', t)
    else localStorage.removeItem('turfz_token')
  }

  return (
    <div className="app">
      <Header onAuthClick={()=>setTab('auth')} onSignupClick={()=>setTab('auth')} onBookings={()=>setTab('bookings')} />
      {tab === 'home' && <Hero onFind={() => { setTab('nearby'); localStorage.setItem('turfz_locate', '1') }} />}
      <main>
        {tab==='nearby' && <NearbyTurfs token={token} />}
        {tab==='owner' && <OwnerCreate token={token} />}
        {tab==='auth' && <Auth onToken={handleSetToken} onClose={()=>setTab('home')} open={true} />}
        {tab==='bookings' && <div style={{padding:'12px'}}><h2>My Bookings</h2><Bookings token={token} /></div>}
      </main>
      <Footer />
    </div>
  )
}
