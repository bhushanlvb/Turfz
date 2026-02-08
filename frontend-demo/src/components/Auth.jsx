import React, { useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

export default function Auth({ onToken, open = false, onClose }){
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [role, setRole] = useState('user')
  const [msg, setMsg] = useState(null)

  async function submit(e){
    e.preventDefault(); setMsg(null)
    try{
      if (mode === 'login'){
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email, password })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Login failed')
        onToken(data.token)
        setMsg('Logged in')
        if (onClose) onClose()
      } else {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ name, email, password, role })
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message || 'Register failed')
        onToken(data.token)
        setMsg('Registered and logged in')
        if (onClose) onClose()
      }
    }catch(err){ setMsg(err.message) }
  }
  if (!open) return null

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>{mode==='login'? 'Login' : 'Register'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="auth-tabs">
            <button onClick={()=>setMode('login')} className={mode==='login'? 'active':''}>Login</button>
            <button onClick={()=>setMode('register')} className={mode==='register'? 'active':''}>Register</button>
          </div>
          <form onSubmit={submit} className="auth-form">
            {mode==='register' && (
              <label>Name<input value={name} onChange={e=>setName(e.target.value)} required /></label>
            )}
            <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
            {mode==='register' && (
              <label>Role<select value={role} onChange={e=>setRole(e.target.value)}>
                <option value="user">User</option>
                <option value="owner">Owner</option>
              </select></label>
            )}
            <div className="auth-actions">
              <button type="submit">{mode==='login'? 'Login' : 'Register'}</button>
            </div>
            {msg && <div className="msg">{msg}</div>}
          </form>
        </div>
      </div>
    </div>
  )
}
