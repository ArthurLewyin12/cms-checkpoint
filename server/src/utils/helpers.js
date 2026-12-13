const Activity = require('../models/Activity');

const httpError = (status, message) => Object.assign(new Error(message), { status });

const slugify = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);

// adds -2, -3... when the slug is already used
async function uniqueSlug(Model, text, ignoreId) {
  const base = slugify(text) || 'untitled';
  let slug = base;
  for (let i = 2; await Model.exists({ slug, _id: { $ne: ignoreId } }); i++) slug = `${base}-${i}`;
  return slug;
}

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pick = (body = {}, fields) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const logActivity = (user, action, description) =>
  Activity.create({ user: user?._id, action, description }).catch((err) => console.error('Activity log failed', err.message));

module.exports = { httpError, slugify, uniqueSlug, escapeRegex, pick, logActivity };
