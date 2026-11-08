
import mongoose from 'mongoose';

// --- 3. VOTE MODEL ---
const VoteSchema = new mongoose.Schema({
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

// Compound Index to enforce "One vote per user per idea"
VoteSchema.index({ user: 1, idea: 1 }, { unique: true });

export default mongoose.model('Vote', VoteSchema);
