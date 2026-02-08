require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/auth');
const bookingRoutes = require('./routes/bookings');
const turfsRoutes = require('./routes/turfs');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/turfs', turfsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Turfz backend running on port ${PORT}`);
});
