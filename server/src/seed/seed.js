const crypto = require('node:crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Category = require('../models/Category');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { slugify } = require('../utils/helpers');
const content = require('./content');

// Fills an empty database with sample content the first time the app starts.
// The sample users get a random password nobody knows, so nobody can log in with them.
async function seedContent() {
  if (await Post.estimatedDocumentCount()) return;

  // On Vercel several instances can start at the same time. _id is always unique,
  // so only the first instance can insert this lock and fill the database.
  try {
    await mongoose.connection.collection('seed_lock').insertOne({ _id: 'content', createdAt: new Date() });
  } catch (err) {
    if (err.code === 11000) return;
    throw err;
  }
  await Promise.all([Category.init(), User.init(), Post.init(), Comment.init()]);

  const categories = await Category.insertMany(content.categories);
  const categoryId = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  const users = await User.insertMany(
    await Promise.all(
      content.users.map(async ({ key, ...u }) => ({
        ...u,
        passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10),
      })),
    ),
  );
  const userId = Object.fromEntries(content.users.map((u, i) => [u.key, users[i]._id]));

  const posts = [];
  for (const p of content.posts) {
    const post = new Post({
      ...p,
      slug: slugify(p.title),
      category: categoryId[p.category],
      author: userId[p.author],
      status: p.status ?? 'published',
      views: p.status ? 0 : 40 + Math.floor(Math.random() * 300),
    });
    posts.push(await post.save());
  }
  const postId = Object.fromEntries(posts.map((p) => [p.title, p._id]));

  await Comment.insertMany(
    content.comments.map((c) => ({ ...c, post: postId[c.post], user: userId[c.user] })),
  );
  console.log(`Seeded ${posts.length} posts`);
}

module.exports = { seedContent };
