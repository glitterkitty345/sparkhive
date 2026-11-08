
import mongoose from 'mongoose';

// --- 2. IDEA MODEL ---
const IdeaSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 100
    },
    category: {
        type: String,
        required: true,
        enum: ['Science', 'Technology', 'Philosophy', 'Future', 'Humanities', 'Society', 'Art', 'Other']
    },
    raw_submission: {
        type: String,
        required: true
    },
    summary: {
        type: String,
        required: true,
        maxlength: 300
    },
    hypothesis: {
        type: String,
        default: null
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    aiStatus: {
        type: String,
        enum: ['idle', 'pending', 'completed', 'failed'],
        default: 'idle'
    },
    aiAnalysis: {
        hypothesis: String,
        oneLiner: String,
        plausibility: String
    },
    visibility: {
        type: String,
        enum: ['pending', 'approved', 'denied', 'hidden'],
        default: 'pending' // Default to pending moderation
    }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Idea', IdeaSchema);
