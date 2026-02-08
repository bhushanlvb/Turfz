import React, { useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

export default function OwnerCreate(){
  const [form, setForm] = useState({ name:'', address:'', price:500, is24hrs:true, ownerPhone:'', location: null })
  const [msg, setMsg] = useState(null)
  const [error, setError] = useState(null)
  const [token, setToken] = useState('')

  function useMyLocation(){
    if (!navigator.geolocation) { setError('Geolocation not supported'); return }
    navigator.geolocation.getCurrentPosition(p => {
      setForm(f=>({...f, location:{ lat: p.coords.latitude, lng: p.coords.longitude }}))
    }, (err) => setError(err.message))
  }

  async function submit(e){
    e.preventDefault(); setMsg(null); setError(null)
    if (!form.location) return setError('Please set location (Use My Location)')
    try{
      const res = await axios.post(`${API_BASE}/api/turfs/create`, {
        name: form.name, address: form.address, price: form.price, is24hrs: form.is24hrs, location: form.location, ownerPhone: form.ownerPhone, images: []
      }, { headers: { Authorization: `Bearer ${token}` } })
      setMsg('Created: ' + res.data.turf.id)
    }catch(err){ setError(err.response?.data?.message || err.message) }
  }

  return (
    <div className="owner-create">
      <div className="info">Owner can create a turf. Provide an owner token (from backend register → role=owner).</div>
      <form onSubmit={submit}>
        <label>Owner Token (paste):
          <input value={token} onChange={e=>setToken(e.target.value)} />
        </label>
        <label>Turf Name:
          <input value={form.name} onChange={e=>setForm(f=>({...f, name: e.target.value}))} />
        </label>
        <label>Address:
          <input value={form.address} onChange={e=>setForm(f=>({...f, address: e.target.value}))} />
        </label>
        <label>Price:
          <input type="number" value={form.price} onChange={e=>setForm(f=>({...f, price: Number(e.target.value)}))} />
        </label>
        <label>Owner Phone:
          <input value={form.ownerPhone} onChange={e=>setForm(f=>({...f, ownerPhone: e.target.value}))} />
        </label>
        <div className="location-row">
          <button type="button" onClick={useMyLocation}>Use My Location</button>
          <div className="loc">{form.location ? `${form.location.lat.toFixed(5)}, ${form.location.lng.toFixed(5)}` : 'No location set'}</div>
        </div>
        <label className="checkbox">Open 24 hrs:
          <input type="checkbox" checked={form.is24hrs} onChange={e=>setForm(f=>({...f, is24hrs: e.target.checked}))} />
        </label>
        <div className="actions">
          <button type="submit">Create Turf</button>
        </div>
        {msg && <div className="msg">{msg}</div>}
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
