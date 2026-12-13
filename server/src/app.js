const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const publicRoutes = require('./routes/public');
const studioRoutes = require('./routes/studio');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));

// basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'database not connected' });
});

app.use('/api/auth', authRoutes);
app.use('/api/studio', studioRoutes);
app.use('/api', publicRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Local production build: Express also serves the React app
const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(publicDir, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors)[0]?.message ?? 'Invalid data';
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0];
    return res.status(409).json({ message: field === 'email' ? 'This email is already used' : 'This already exists' });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'The content is too long' });
  if (err.status) return res.status(err.status).json({ message: err.message });

  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
});

module.exports = app;
