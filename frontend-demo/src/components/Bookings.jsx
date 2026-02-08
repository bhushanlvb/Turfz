import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function Bookings({ token }){
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(false)
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

  async function fetchBookings(){
    if (!token) return setBookings([])
    setLoading(true)
    try{
      const res = await axios.get(`${API_BASE}/api/bookings/mine`, { headers: { Authorization: `Bearer ${token}` } })
      setBookings(res.data)
    }catch(err){ console.error(err); setBookings([]) }
    setLoading(false)
  }

  useEffect(()=>{
    fetchBookings()
    const id = setInterval(fetchBookings, 10000) // poll every 10s
    return ()=> clearInterval(id)
  }, [token])

  if (!token) return <div>Please login to view your bookings.</div>
  if (loading) return <div>Loading bookings…</div>

  return (
    <div className="bookings-list">
      {bookings.length===0 && <div>No bookings yet.</div>}
      {bookings.map(item => (
        <div key={item.booking.id} className="turf-card">
          <div>
            <div className="turf-name">{item.turf.name}</div>
            <div className="turf-address">{item.turf.address}</div>
            <div className="turf-meta">Date: {item.booking.bookingDate} • Time: {item.booking.time} • Status: {item.booking.paymentStatus}</div>
          </div>
          <div>
            {item.ownerContact && item.ownerContact.phone && <a className="call" href={`tel:${item.ownerContact.phone}`}>Call Owner</a>}
          </div>
        </div>
      ))}
    </div>
  )
}
