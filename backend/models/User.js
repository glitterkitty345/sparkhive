// models/User.js
import mongoose from 'mongoose';
// Joi Validation Schemas
import Joi from 'joi';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 64
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    imageUrl: {
      type: String,
      default: null,
      required: false
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'blocked'],
      default: 'active'
    },
    role: {
      type: String,
      enum: ['user', 'partner', 'admin'],
      default: 'user'
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'denied'],
      default: 'pending'
    },
    password: { type: String, required: true, select: false },
  },
  { versionKey: false }
);

// REMOVE this if you keep unique on the path
// userSchema.index({ username: 1 }, { unique: true });

export default mongoose.model('User', userSchema);

// Joi validation schemas
export const createUserSchema = Joi.object({
  username: Joi.string().min(3).max(64).trim().required(),
  email: Joi.string().email().trim().required(),
  password: Joi.string().min(6).max(128).required(),
  imageUrl: Joi.string().uri().allow('').allow(null),
  role: Joi.string().valid('user', 'partner').default('user')
});
export const updateProfileSchema = Joi.object({
  username: Joi.string().min(3).max(64).trim(),
  imageUrl: Joi.string().uri().allow('').allow(null)
});
