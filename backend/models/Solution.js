
import mongoose from 'mongoose';
import Joi from 'joi';

const SolutionSchema = new mongoose.Schema({
    question: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question',
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        maxlength: 200
    },
    body: {
        type: String,
        required: true
    },
    reasoning: {
        type: String,
        default: null
    },
    references: {
        type: String,
        default: null
    },
    domain: {
        type: String,
        default: null
    },
    anonymous: {
        type: Boolean,
        default: false
    },
    pinned: {
        type: Boolean,
        default: false
    },
    voteCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true, versionKey: false });

// Indexes
SolutionSchema.index({ question: 1, voteCount: -1 });
SolutionSchema.index({ question: 1, createdAt: -1 });
SolutionSchema.index({ author: 1 });

export default mongoose.model('Solution', SolutionSchema);

// Joi validation schema
export const createSolutionSchema = Joi.object({
    title: Joi.string().min(5).max(200).required(),
    body: Joi.string().min(10).max(10000).required(),
    reasoning: Joi.string().max(5000).allow('').allow(null),
    references: Joi.string().max(3000).allow('').allow(null),
    domain: Joi.string().max(100).allow('').allow(null),
    anonymous: Joi.boolean().default(false)
});
