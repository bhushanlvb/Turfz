import React from 'react'

export default function BookingModal({ open, turf, date, time, onChangeDate, onChangeTime, onClose, onConfirm, amount }){
  if (!open) return null
  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <h3>Confirm Booking</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="modal-row"><strong>Turf:</strong> {turf.name}</div>
          <div className="modal-row"><strong>Address:</strong> {turf.address}</div>
          <div className="modal-row"><strong>Price (per hour):</strong> ₹{turf.price}</div>
          <div className="modal-row">
            <label>Date<input type="date" value={date} onChange={e=>onChangeDate(e.target.value)} required /></label>
            <label>Time<input type="time" value={time} onChange={e=>onChangeTime(e.target.value)} required /></label>
          </div>
          <div className="modal-row"><strong>Amount:</strong> ₹{amount}</div>
        </div>
        <div className="modal-actions">
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={onConfirm}>Confirm & Pay</button>
        </div>
      </div>
    </div>
  )
}
