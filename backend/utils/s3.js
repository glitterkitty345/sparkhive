'use strict';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import path from 'path';

const s3 = new S3Client({
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION || 'auto',
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true, // Required for many S3-compatible providers
});

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE_BYTES = 1 * 1024 * 1024; // 1 MB

/**
 * Upload a file buffer to S3-compatible storage
 * @param {Buffer} buffer - File buffer from multer
 * @param {string} originalName - Original filename for extension detection
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<string>} - Public URL of the uploaded file
 */
export async function uploadToS3(buffer, originalName, mimeType) {
    const ext = path.extname(originalName) || '.jpg';
    const key = `sponsor-logos/${randomUUID()}${ext}`;
    const bucket = process.env.S3_BUCKET;

    await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
        ACL: 'public-read',
    }));

    // Build the public URL
    const endpoint = process.env.S3_ENDPOINT.replace(/\/$/, '');
    return `${endpoint}/${bucket}/${key}`;
}

export { ALLOWED_MIME_TYPES, MAX_SIZE_BYTES };
