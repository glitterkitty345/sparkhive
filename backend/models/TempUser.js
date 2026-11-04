import mongoose from 'mongoose';

const tempUserSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        username: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 64
        },
        password: {
            type: String,
            required: true,
            select: false
        },
        imageUrl: {
            type: String,
            default: null,
            required: false
        },
        verificationCode: {
            type: String,
            required: false,
            minLength: 6,
            maxLength: 6
        },
        verificationCodeExpiresAt: {
            type: Date,
            required: false
        },
        role: {
            type: String,
            enum: ['user', 'partner'],
            default: 'user'
        },
        status: {
            type: String,
            enum: ['inactive', 'active'],
            default: 'inactive'
        }
    },
    { versionKey: false, timestamps: true }
);

export default mongoose.model('TempUser', tempUserSchema);
