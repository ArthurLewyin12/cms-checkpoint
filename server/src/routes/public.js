const express = require('express');
const Post = require('../models/Post');
const Category = require('../models/Category');
const Comment = require('../models/Comment');
const { requireAuth, hasRole } = require('../middleware/auth');
const { httpError, escapeRegex, logActivity } = require('../utils/helpers');

const router = express.Router();
const PAGE_SIZE = 9;
const AUTHOR_FIELDS = 'name bio';

// only published posts are visible on the public site
router.get('/posts', async (req, res) => {
  const { q, category, tag, featured } = req.query;
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, Number.parseInt(req.query.limit, 10) || PAGE_SIZE));
  const filter = { status: 'published' };

  if (category) {
    const found = await Category.findOne({ slug: category });
    if (!found) return res.json({ posts: [], total: 0, page, pages: 0 });
    filter.category = found._id;
  }
  if (tag) filter.tags = String(tag).toLowerCase();
  if (featured === 'true') filter.featured = true;
  if (q) {
    const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { content: regex }, { tags: regex }];
  }

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .select('-content')
      .populate('author', AUTHOR_FIELDS)
      .populate('category', 'name slug')
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Post.countDocuments(filter),
  ]);
  res.json({ posts, total, page, pages: Math.ceil(total / limit) });
});

router.get('/posts/:slug', async (req, res) => {
  const post = await Post.findOneAndUpdate(
    { slug: req.params.slug, status: 'published' },
    { $inc: { views: 1 } },
    { returnDocument: 'after' },
  )
    .populate('author', AUTHOR_FIELDS)
    .populate('category', 'name slug');
  if (!post) throw httpError(404, 'Article not found');
  res.json(post);
});

router.get('/posts/:slug/comments', async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published' });
  if (!post) throw httpError(404, 'Article not found');
  const comments = await Comment.find({ post: post._id, status: 'approved' }).populate('user', 'name').sort({ createdAt: 1 });
  res.json(comments);
});

// comments wait for moderation, except the ones written by editors and admins
router.post('/posts/:slug/comments', requireAuth, async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published' });
  if (!post) throw httpError(404, 'Article not found');
  if (!post.allowComments) throw httpError(403, 'Comments are closed for this article');

  const comment = await Comment.create({
    post: post._id,
    user: req.user._id,
    content: req.body?.content,
    status: hasRole(req.user, 'editor') ? 'approved' : 'pending',
  });
  logActivity(req.user, 'comment', `commented on "${post.title}"`);
  res.status(201).json(await comment.populate('user', 'name'));
});

router.get('/categories', async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ name: 1 }),
    Post.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countOf = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json(categories.map((c) => ({ ...c.toObject(), postCount: countOf.get(String(c._id)) ?? 0 })));
});

router.get('/tags', async (req, res) => {
  const tags = await Post.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 20 },
  ]);
  res.json(tags.map((t) => ({ name: t._id, count: t.count })));
});

module.exports = router;
