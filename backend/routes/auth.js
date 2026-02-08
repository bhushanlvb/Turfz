const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs-extra');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const STORE = path.join(__dirname, '..', 'data', 'store.json');
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';

async function readStore() {
  return fs.readJson(STORE);
}
async function writeStore(data) {
  return fs.writeJson(STORE, data, { spaces: 2 });
}

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'email and password required' });
  const store = await readStore();
  const exists = store.users.find(u => u.email === email);
  if (exists) return res.status(409).json({ message: 'User already exists' });
  const hashed = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), name: name || '', email, password: hashed, role: role === 'owner' ? 'owner' : 'user' };
  store.users.push(user);
  await writeStore(store);
  const token = jwt.sign({ uid: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const store = await readStore();
  const user = store.users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ uid: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

router.post('/owner-login', async (req, res) => {
  const { email, password } = req.body;
  const store = await readStore();
  const user = store.users.find(u => u.email === email && u.role === 'owner');
  if (!user) return res.status(401).json({ message: 'Owner not found' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ uid: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

module.exports = router;
