
import mongoose from 'mongoose';
import Joi from 'joi';

const QuestionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 250
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Embedded sponsor information
    sponsorName: {
        type: String,
        required: true,
        trim: true
    },
    sponsorLogoUrl: {
        type: String,
        default: null
    },
    sponsorWebsite: {
        type: String,
        default: null
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    subcategory: {
        type: String,
        trim: true,
        default: null
    },
    problemDescription: {
        type: String,
        required: true
    },
    constraints: [{
        type: String
    }],
    timeHorizon: {
        type: String,
        default: null
    },
    futureApplications: {
        type: String,
        default: null
    },
    status: {
        type: String,
        enum: ['draft', 'submitted', 'under_review', 'approved', 'rejected', 'published', 'open', 'closing_soon', 'closed', 'archived'],
        default: 'submitted'
    },
    closingDate: {
        type: Date,
        default: null
    },
    featured: {
        type: Boolean,
        default: false
    },
    displayOrder: {
        type: Number,
        default: 0
    },
    solutionCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true, versionKey: false });

// Indexes
QuestionSchema.index({ status: 1, displayOrder: 1 });
QuestionSchema.index({ author: 1 });

export default mongoose.model('Question', QuestionSchema);

// Joi validation schemas
export const createQuestionSchema = Joi.object({
    title: Joi.string().min(10).max(250).required(),
    sponsorName: Joi.string().min(2).max(100).trim().required(),
    sponsorLogoUrl: Joi.string().uri().allow('').allow(null),
    sponsorWebsite: Joi.string().uri().allow('').allow(null),
    category: Joi.string().required(),
    subcategory: Joi.string().when('category', {
        is: 'Others',
        then: Joi.string().allow('').allow(null),
        otherwise: Joi.string().required()
    }),
    problemDescription: Joi.string().min(50).max(5000).required(),
    constraints: Joi.array().items(Joi.string().max(500)).max(20),
    timeHorizon: Joi.string().max(100).allow('').allow(null),
    futureApplications: Joi.string().max(3000).allow('').allow(null),
    closingDate: Joi.date().greater('now').allow(null)
});

export const updateQuestionSchema = Joi.object({
    title: Joi.string().min(10).max(250),
    sponsorName: Joi.string().min(2).max(100).trim(),
    sponsorLogoUrl: Joi.string().uri().allow('').allow(null),
    sponsorWebsite: Joi.string().uri().allow('').allow(null),
    category: Joi.string(),
    subcategory: Joi.string().allow('').allow(null),
    problemDescription: Joi.string().min(50).max(5000),
    constraints: Joi.array().items(Joi.string().max(500)).max(20),
    timeHorizon: Joi.string().max(100).allow('').allow(null),
    futureApplications: Joi.string().max(3000).allow('').allow(null),
    closingDate: Joi.date().allow(null)
});
