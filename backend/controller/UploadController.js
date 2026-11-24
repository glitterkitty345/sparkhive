'use strict';
import { Router } from 'express';
import multer from 'multer';
import Base from '../middlewares/Base.js';
import { uploadToS3, ALLOWED_MIME_TYPES, MAX_SIZE_BYTES } from '../utils/s3.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();

// Multer config — store in memory, we'll stream straight to S3
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_SIZE_BYTES, // 1 MB hard limit enforced by multer
    },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`));
        }
    },
});

/**
 * @openapi
 * /upload/sponsor-logo:
 *   post:
 *     tags:
 *       - Upload
 *     summary: Upload a sponsor logo image
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Upload successful, returns public URL
 *       400:
 *         description: Invalid file type or file too large
 */
router.post(
    '/sponsor-logo',
    Base.authenticate,
    (req, res, next) => {
        upload.single('logo')(req, res, (err) => {
            if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ message: 'File is too large. Maximum size is 1 MB.' });
            }
            if (err) {
                return res.status(400).json({ message: err.message || 'File upload failed.' });
            }
            next();
        });
    },
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ message: 'No file provided.' });
            }

            const url = await uploadToS3(
                req.file.buffer,
                req.file.originalname,
                req.file.mimetype
            );

            return res.status(200).json({
                message: 'Logo uploaded successfully.',
                url,
            });
        } catch (error) {
            logger.error('S3 upload error:', error);
            return res.status(500).json({ message: 'Failed to upload image. Please try again.' });
        }
    }
);

export default router;
