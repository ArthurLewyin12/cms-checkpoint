const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { httpError } = require('../utils/helpers');

const RANK = { subscriber: 0, author: 1, editor: 2, admin: 3 };

const signToken = (user) => jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });

async function readUser(req) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return null;
  try {
    const { sub } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(sub);
    return user?.active ? user : null;
  } catch {
    return null;
  }
}

// the role is read from the database on each request, so a change applies at once
async function requireAuth(req, res, next) {
  req.user = await readUser(req);
  if (!req.user) throw httpError(401, 'Please log in');
  next();
}

async function optionalAuth(req, res, next) {
  req.user = await readUser(req);
  next();
}

const requireRole = (role) => (req, res, next) => {
  if (RANK[req.user?.role] < RANK[role]) throw httpError(403, 'You are not allowed to do this');
  next();
};

const hasRole = (user, role) => RANK[user?.role] >= RANK[role];

module.exports = { signToken, requireAuth, optionalAuth, requireRole, hasRole };
