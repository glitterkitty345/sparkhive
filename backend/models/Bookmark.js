
import mongoose from 'mongoose';

// --- 4. BOOKMARK MODEL ---
const BookmarkSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    idea: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Idea',
        required: true
    }
}, { timestamps: true, versionKey: false });

// Compound Index to enforce unique bookmarks per user per idea
BookmarkSchema.index({ user: 1, idea: 1 }, { unique: true });

export default mongoose.model('Bookmark', BookmarkSchema);
