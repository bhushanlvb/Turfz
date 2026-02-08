const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Razorpay = require('razorpay');

const STORE = path.join(__dirname, '..', 'data', 'store.json');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

const razorpayInstance = (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
  ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  : null;

async function readStore() { return fs.readJson(STORE); }
async function writeStore(data) { return fs.writeJson(STORE, data, { spaces: 2 }); }

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: 'Missing auth header' });
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

router.post('/create', authMiddleware, async (req, res) => {
  const { turfId, bookingDate, time, durationHours = 1, paymentMethod, exactLocation } = req.body;
  if (!turfId || !bookingDate || !time) return res.status(400).json({ message: 'missing required fields' });
  const store = await readStore();
  const turf = store.turfs.find(t => t.id === turfId);
  if (!turf) return res.status(404).json({ message: 'Turf not found' });
  const bookingId = uuidv4();
  const amount = turf.price * (durationHours || 1);
  const booking = {
    id: bookingId,
    turfId,
    userId: req.user.uid,
    bookingDate,
    time,
    durationHours,
    exactLocation: exactLocation || turf.address,
    amount,
    paymentMethod: paymentMethod || 'mock',
    paymentStatus: 'pending',
    createdAt: new Date().toISOString()
  };

  // If Razorpay configured, create an order
  if (razorpayInstance) {
    try {
      const order = await razorpayInstance.orders.create({ amount: amount * 100, currency: 'INR', receipt: bookingId });
      booking.paymentGateway = { provider: 'razorpay', orderId: order.id, keyId: process.env.RAZORPAY_KEY_ID };
      store.bookings.push(booking);
      await writeStore(store);
      return res.json({ bookingId, amount, payment: { provider: 'razorpay', orderId: order.id, keyId: process.env.RAZORPAY_KEY_ID }, ownerContact: turf.owner });
    } catch (err) {
      return res.status(500).json({ message: 'Payment init failed', error: err.message });
    }
  }

  // Mock payment flow: return a fake payment URL and keep booking pending
  booking.paymentUrl = `https://mock.pay/checkout?booking=${bookingId}&amount=${amount}`;
  store.bookings.push(booking);
  await writeStore(store);
  res.json({ bookingId, amount, payment: { provider: 'mock', url: booking.paymentUrl }, ownerContact: turf.owner });
});

router.post('/mock-complete', async (req, res) => {
  const { bookingId } = req.body;
  if (!bookingId) return res.status(400).json({ message: 'bookingId required' });
  const store = await readStore();
  const booking = store.bookings.find(b => b.id === bookingId);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  booking.paymentStatus = 'paid';
  booking.paidAt = new Date().toISOString();
  await writeStore(store);
  res.json({ message: 'Payment marked paid', bookingId });
});

router.get('/:id', async (req, res) => {
  const bookingId = req.params.id;
  const store = await readStore();
  const booking = store.bookings.find(b => b.id === bookingId);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  const turf = store.turfs.find(t => t.id === booking.turfId) || {};
  const ownerContact = turf.owner || null;
  const callLink = ownerContact && ownerContact.phone ? `tel:${ownerContact.phone}` : null;
  res.json({ booking, ownerContact, callLink });
});

// Get bookings for current authenticated user
router.get('/mine', authMiddleware, async (req, res) => {
  const store = await readStore();
  const userId = req.user.uid;
  const bookings = store.bookings.filter(b => b.userId === userId);
  // enrich with turf info
  const results = bookings.map(b => {
    const turf = store.turfs.find(t => t.id === b.turfId) || {};
    return { booking: b, turf, ownerContact: turf.owner || null };
  });
  res.json(results);
});

module.exports = router;
