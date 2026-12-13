const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/Post');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { requireAuth, requireRole, hasRole } = require('../middleware/auth');
const { httpError, uniqueSlug, escapeRegex, pick, logActivity } = require('../utils/helpers');

const router = express.Router();
router.use(requireAuth, requireRole('author'));

const POST_FIELDS = ['title', 'excerpt', 'content', 'coverImage', 'category', 'tags', 'featured', 'allowComments', 'seo'];
const AUTHOR_STATUSES = ['draft', 'review'];

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid id');
};

const cleanTags = (tags) =>
  [...new Set((Array.isArray(tags) ? tags : String(tags ?? '').split(',')).map((t) => String(t).trim().toLowerCase()).filter(Boolean))].slice(0, 10);

// authors only see and edit their own posts
async function findPostFor(user, id) {
  checkId(id);
  const post = await Post.findById(id);
  if (!post) throw httpError(404, 'Article not found');
  if (!hasRole(user, 'editor') && !post.author.equals(user._id)) throw httpError(403, 'This is not your article');
  return post;
}

function applyStatus(user, post, status) {
  if (status === undefined) return;
  if (!Post.STATUSES.includes(status)) throw httpError(400, 'Unknown status');
  if (!hasRole(user, 'editor') && !AUTHOR_STATUSES.includes(status)) {
    throw httpError(403, 'Only editors can publish or archive');
  }
  post.status = status;
  if (status === 'published' && !post.publishedAt) post.publishedAt = new Date();
}

/* ---------- dashboard ---------- */

router.get('/stats', async (req, res) => {
  const editor = hasRole(req.user, 'editor');
  const scope = editor ? {} : { author: req.user._id };

  const [byStatus, views, topPosts, pendingComments, users, activity] = await Promise.all([
    Post.aggregate([{ $match: scope }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Post.aggregate([{ $match: scope }, { $group: { _id: null, total: { $sum: '$views' } } }]),
    Post.find({ ...scope, status: 'published' }).select('title slug views').sort({ views: -1 }).limit(5),
    editor ? Comment.countDocuments({ status: 'pending' }) : null,
    hasRole(req.user, 'admin') ? User.countDocuments() : null,
    Activity.find(editor ? {} : { user: req.user._id }).populate('user', 'name').sort({ createdAt: -1 }).limit(10),
  ]);

  const posts = Object.fromEntries(Post.STATUSES.map((s) => [s, 0]));
  for (const s of byStatus) posts[s._id] = s.count;
  res.json({ posts, views: views[0]?.total ?? 0, topPosts, pendingComments, users, activity });
});

/* ---------- posts ---------- */

router.get('/posts', async (req, res) => {
  const filter = hasRole(req.user, 'editor') ? {} : { author: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) filter.title = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
  const posts = await Post.find(filter)
    .select('-content')
    .populate('author', 'name')
    .populate('category', 'name')
    .sort({ updatedAt: -1 });
  res.json(posts);
});

router.get('/posts/:id', async (req, res) => {
  const post = await findPostFor(req.user, req.params.id);
  res.json(await post.populate('author', 'name'));
});

router.post('/posts', async (req, res) => {
  const data = pick(req.body, POST_FIELDS);
  const post = new Post({ ...data, tags: cleanTags(data.tags), author: req.user._id });
  if (!data.category) post.category = undefined;
  post.slug = await uniqueSlug(Post, data.title);
  applyStatus(req.user, post, req.body?.status ?? 'draft');
  await post.save();
  logActivity(req.user, 'create', `created "${post.title}" (${post.status})`);
  res.status(201).json(post);
});

router.put('/posts/:id', async (req, res) => {
  const post = await findPostFor(req.user, req.params.id);
  const editor = hasRole(req.user, 'editor');
  if (!editor && !AUTHOR_STATUSES.includes(post.status)) {
    throw httpError(403, 'This article is published, ask an editor to change it');
  }

  const before = post.status;
  const data = pick(req.body, POST_FIELDS);
  Object.assign(post, data);
  if (data.tags !== undefined) post.tags = cleanTags(data.tags);
  if (data.category === '' || data.category === null) post.category = undefined;
  if (data.title !== undefined) post.slug = await uniqueSlug(Post, data.title, post._id);
  applyStatus(req.user, post, req.body?.status);
  await post.save();

  const change = before !== post.status ? ` (${before} → ${post.status})` : '';
  logActivity(req.user, 'update', `updated "${post.title}"${change}`);
  res.json(post);
});

router.delete('/posts/:id', async (req, res) => {
  const post = await findPostFor(req.user, req.params.id);
  if (!hasRole(req.user, 'editor') && post.status !== 'draft') {
    throw httpError(403, 'Authors can only delete their drafts');
  }
  await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post._id })]);
  logActivity(req.user, 'delete', `deleted "${post.title}"`);
  res.json({ message: 'Article deleted' });
});

/* ---------- categories (editors) ---------- */

router.post('/categories', requireRole('editor'), async (req, res) => {
  const data = pick(req.body, ['name', 'description']);
  const category = await Category.create({ ...data, slug: await uniqueSlug(Category, data.name) });
  logActivity(req.user, 'category', `created the category "${category.name}"`);
  res.status(201).json(category);
});

router.put('/categories/:id', requireRole('editor'), async (req, res) => {
  checkId(req.params.id);
  const category = await Category.findById(req.params.id);
  if (!category) throw httpError(404, 'Category not found');
  Object.assign(category, pick(req.body, ['name', 'description']));
  if (req.body?.name) category.slug = await uniqueSlug(Category, req.body.name, category._id);
  await category.save();
  res.json(category);
});

router.delete('/categories/:id', requireRole('editor'), async (req, res) => {
  checkId(req.params.id);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw httpError(404, 'Category not found');
  await Post.updateMany({ category: category._id }, { $unset: { category: 1 } });
  logActivity(req.user, 'category', `deleted the category "${category.name}"`);
  res.json({ message: 'Category deleted' });
});

/* ---------- comments (editors) ---------- */

router.get('/comments', requireRole('editor'), async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const comments = await Comment.find(filter)
    .populate('user', 'name email')
    .populate('post', 'title slug')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(comments);
});

router.patch('/comments/:id', requireRole('editor'), async (req, res) => {
  checkId(req.params.id);
  const { status } = req.body ?? {};
  if (!['pending', 'approved', 'spam'].includes(status)) throw httpError(400, 'Unknown status');
  const comment = await Comment.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' })
    .populate('user', 'name email')
    .populate('post', 'title slug');
  if (!comment) throw httpError(404, 'Comment not found');
  logActivity(req.user, 'moderate', `marked a comment on "${comment.post?.title}" as ${status}`);
  res.json(comment);
});

router.delete('/comments/:id', requireRole('editor'), async (req, res) => {
  checkId(req.params.id);
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) throw httpError(404, 'Comment not found');
  res.json({ message: 'Comment deleted' });
});

/* ---------- users (admins) ---------- */

router.get('/users', requireRole('admin'), async (req, res) => {
  const [users, counts] = await Promise.all([
    User.find().sort({ createdAt: -1 }),
    Post.aggregate([{ $group: { _id: '$author', count: { $sum: 1 } } }]),
  ]);
  const countOf = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json(users.map((u) => ({ ...u.toPublic(), createdAt: u.createdAt, lastLogin: u.lastLogin, posts: countOf.get(String(u._id)) ?? 0 })));
});

router.patch('/users/:id', requireRole('admin'), async (req, res) => {
  checkId(req.params.id);
  if (req.user._id.equals(req.params.id)) throw httpError(400, 'You cannot change your own role or status');
  const data = pick(req.body, ['role', 'active']);
  if (data.role !== undefined && !User.ROLES.includes(data.role)) throw httpError(400, 'Unknown role');
  const user = await User.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true });
  if (!user) throw httpError(404, 'User not found');
  const what = data.role !== undefined ? `role to ${data.role}` : data.active ? 'account to active' : 'account to disabled';
  logActivity(req.user, 'user', `changed ${user.name}'s ${what}`);
  res.json(user.toPublic());
});

module.exports = router;
