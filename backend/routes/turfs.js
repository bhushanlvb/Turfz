const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');
const jwt = require('jsonwebtoken');

const STORE = path.join(__dirname, '..', 'data', 'store.json');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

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

// Haversine distance (km)
function haversine(lat1, lon1, lat2, lon2) {
  function toRad(x){return x * Math.PI/180;}
  const R = 6371; // km
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Public: list all turfs
router.get('/', async (req, res) => {
  const store = await readStore();
  res.json(store.turfs);
});

// Public: search nearby turfs by ?lat=&lng=&radiusKm= (defaults radiusKm=10)
router.get('/nearby', async (req, res) => {
  const { lat, lng, radiusKm = 10 } = req.query;
  if (!lat || !lng) return res.status(400).json({ message: 'lat and lng required' });
  const store = await readStore();
  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const radius = parseFloat(radiusKm);
  const results = store.turfs.map(t => {
    const dist = t.location ? haversine(userLat, userLng, t.location.lat, t.location.lng) : null;
    return Object.assign({}, t, { distanceKm: dist });
  }).filter(t => t.distanceKm === null ? false : t.distanceKm <= radius)
    .sort((a,b) => a.distanceKm - b.distanceKm);
  res.json(results);
});

// Owner: create a new turf (owner must be authenticated and role=owner)
router.post('/create', authMiddleware, async (req, res) => {
  const { name, address, location, price, is24hrs, images } = req.body;
  if (!name || !address || !location || typeof location.lat === 'undefined' || typeof location.lng === 'undefined') {
    return res.status(400).json({ message: 'name, address and location {lat,lng} required' });
  }
  if (!req.user || req.user.role !== 'owner') return res.status(403).json({ message: 'Only owners can create turfs' });
  const store = await readStore();
  const id = `turf-${(store.turfs.length + 1)}`;
  const turf = {
    id,
    name,
    address,
    location: { lat: parseFloat(location.lat), lng: parseFloat(location.lng) },
    price: price || 0,
    is24hrs: !!is24hrs,
    owner: { id: req.user.uid, name: req.user.email, phone: (req.body.ownerPhone || '') },
    images: images || []
  };
  store.turfs.push(turf);
  await writeStore(store);
  res.json({ message: 'Turf created', turf });
});

module.exports = router;
