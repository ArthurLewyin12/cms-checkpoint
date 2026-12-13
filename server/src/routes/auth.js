const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken, requireAuth } = require('../middleware/auth');
const { httpError, pick } = require('../utils/helpers');

const router = express.Router();

// emails listed in ADMIN_EMAILS become admin when they sign up
const isAdminEmail = (email) =>
  (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(String(email).trim().toLowerCase());

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof password !== 'string' || password.length < 8) {
    throw httpError(400, 'Password must have at least 8 characters');
  }
  const user = await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: isAdminEmail(email) ? 'admin' : 'subscriber',
  });
  res.status(201).json({ token: signToken(user), user: user.toPublic() });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await User.findOne({ email: String(email ?? '').toLowerCase().trim() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(String(password ?? ''), user.passwordHash))) {
    throw httpError(401, 'Wrong email or password');
  }
  if (!user.active) throw httpError(403, 'This account is disabled');
  user.lastLogin = new Date();
  await user.save();
  res.json({ token: signToken(user), user: user.toPublic() });
});

router.get('/me', requireAuth, (req, res) => res.json(req.user.toPublic()));

router.put('/me', requireAuth, async (req, res) => {
  Object.assign(req.user, pick(req.body, ['name', 'bio']));
  await req.user.save();
  res.json(req.user.toPublic());
});

module.exports = router;
