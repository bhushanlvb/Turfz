import React, { useEffect, useState } from 'react'
import axios from 'axios'
import BookingModal from './BookingModal'

export default function NearbyTurfs({ token }){
  const [pos, setPos] = useState(null)
  const [error, setError] = useState(null)
  const [turfs, setTurfs] = useState([])
  const [loading, setLoading] = useState(false)
  const [radius, setRadius] = useState(10)
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
  const [selected, setSelected] = useState(null)
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0])
  const [bookingTime, setBookingTime] = useState('18:00')
  const [modalOpen, setModalOpen] = useState(false)

  function useMyLocation(){
    setError(null)
    if (!navigator.geolocation) { setError('Geolocation not supported'); return }
    navigator.geolocation.getCurrentPosition(p => {
      setPos({ lat: p.coords.latitude, lng: p.coords.longitude })
    }, (err) => setError(err.message))
  }

  useEffect(()=>{
    // if a hero CTA requested locate, auto-run
    if (!pos){
      try{
        const flag = localStorage.getItem('turfz_locate')
        if (flag){
          localStorage.removeItem('turfz_locate')
          useMyLocation()
          return
        }
      }catch(e){}
      return
    }
    setLoading(true)
    axios.get(`${API_BASE}/api/turfs/nearby?lat=${pos.lat}&lng=${pos.lng}&radiusKm=${radius}`)
      .then(r=> setTurfs(r.data))
      .catch(e=> setError(e.message))
      .finally(()=> setLoading(false))
  }, [pos, radius])

  async function bookTurf(turfId){
    if (!token) return alert('Please login to book')
    const turf = turfs.find(t=>t.id===turfId)
    setSelected(turf)
    setBookingDate(new Date().toISOString().split('T')[0])
    setBookingTime('18:00')
    setModalOpen(true)
  }

  async function confirmBooking(){
    if (!selected) return
    const body = { turfId: selected.id, bookingDate: bookingDate, time: bookingTime, durationHours: 1, paymentMethod: 'mock', exactLocation: pos }
    try{
      const res = await axios.post(`${API_BASE}/api/bookings/create`, body, { headers: { Authorization: `Bearer ${token}` } })
      setModalOpen(false)
      alert('Booking created: ' + res.data.bookingId)
    }catch(err){ alert('Booking failed: ' + (err.response?.data?.message||err.message)) }
  }

  return (
    <div className="nearby">
      <div className="controls">
        <button onClick={useMyLocation}>Use My Location</button>
        <label>Radius (km):
          <input type="number" value={radius} onChange={e=>setRadius(e.target.value)} min="1" max="200" />
        </label>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <div className="loading">Loading nearby turfs…</div>}

      {!pos && !loading && <div className="hint">Click "Use My Location" to find nearby turfs.</div>}

      {pos && !loading && (
        <div>
          <div className="yourpos">Your location: {pos.lat.toFixed(5)}, {pos.lng.toFixed(5)}</div>
          <div className="list">
            {turfs.length===0 && <div>No turfs within {radius} km.</div>}
            {turfs.map(t => (
              <div key={t.id} className="turf-card">
                <div className="turf-left">
                  <div className="turf-name">{t.name}</div>
                  <div className="turf-address">{t.address}</div>
                  <div className="turf-meta">Price: ₹{t.price} • {t.is24hrs? 'Open 24 hrs' : 'Timed'}</div>
                </div>
                <div className="turf-right">
                  <div className="distance">{t.distanceKm ? t.distanceKm.toFixed(2) + ' km' : '-'}</div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    <button onClick={()=>bookTurf(t.id)} className="book-btn">Book</button>
                    <a className="call" href={t.owner && t.owner.phone ? `tel:${t.owner.phone}` : '#'}>Call Owner</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <BookingModal open={modalOpen} turf={selected||{}} date={bookingDate} time={bookingTime} onChangeDate={setBookingDate} onChangeTime={setBookingTime} onClose={()=>setModalOpen(false)} onConfirm={confirmBooking} amount={selected?selected.price:0} />
    </div>
  )
}
