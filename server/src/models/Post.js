const mongoose = require('mongoose');

// draft -> review (an author asks for a check) -> published -> archived
const STATUSES = ['draft', 'review', 'published', 'archived'];

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, trim: true, maxlength: 300 },
    content: { type: String, required: [true, 'Content is required'], maxlength: 50000 },
    coverImage: { type: String, trim: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
    status: { type: String, enum: STATUSES, default: 'draft' },
    publishedAt: Date,
    featured: { type: Boolean, default: false },
    allowComments: { type: Boolean, default: true },
    views: { type: Number, default: 0 },
    readingTime: { type: Number, default: 1 },
    seo: {
      metaTitle: { type: String, trim: true, maxlength: 70 },
      metaDescription: { type: String, trim: true, maxlength: 160 },
    },
  },
  { timestamps: true },
);

// about 200 words per minute
postSchema.pre('validate', function setReadingTime() {
  const words = (this.content || '').trim().split(/\s+/).filter(Boolean).length;
  this.readingTime = Math.max(1, Math.round(words / 200));
});

postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ title: 'text', excerpt: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);
module.exports.STATUSES = STATUSES;
