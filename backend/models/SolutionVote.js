
import mongoose from 'mongoose';

const SolutionVoteSchema = new mongoose.Schema({
    solution: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Solution',
        required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true, versionKey: false });

// Compound index: one vote per user per solution
SolutionVoteSchema.index({ user: 1, solution: 1 }, { unique: true });

export default mongoose.model('SolutionVote', SolutionVoteSchema);
