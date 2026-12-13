const mongoose = require('mongoose');

const ROLES = ['subscriber', 'author', 'editor', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 60 },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email is not valid'],
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'subscriber' },
    bio: { type: String, maxlength: 300 },
    active: { type: Boolean, default: true },
    lastLogin: Date,
  },
  { timestamps: true },
);

userSchema.methods.toPublic = function toPublic() {
  return { id: this._id, name: this.name, email: this.email, role: this.role, bio: this.bio, active: this.active };
};

module.exports = mongoose.model('User', userSchema);
module.exports.ROLES = ROLES;
