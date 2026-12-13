const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true },
    description: { type: String, maxlength: 300 },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Category', categorySchema);
