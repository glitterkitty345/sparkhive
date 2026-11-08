
import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
    maxIdeasPerUserPerDay: {
        type: Number,
        default: 5,
        min: 1
    },
    homepageSpotlight: {
        activeMode: {
            type: String,
            enum: ['auto', 'manual'],
            default: 'auto'
        },
        manualIdeaIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Idea'
        }],
        limit: {
            type: Number,
            default: 5
        }
    }
}, { timestamps: true, versionKey: false });

// Ensure only one document exists
SettingsSchema.statics.getSettings = async function() {
    const settings = await this.findOne();
    if (settings) {
        return settings;
    }
    return await this.create({});
};

export default mongoose.model('Settings', SettingsSchema);
