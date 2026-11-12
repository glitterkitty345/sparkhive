'use-strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import User, { updateProfileSchema } from '../models/User.js'; // Import schema
import userManager from '../managers/UserManager.js';
import ideaManager from '../managers/IdeaManager.js';
import bookmarkManager from '../managers/BookmarkManager.js';
import { logger } from '../config/winstonLogger.js';
import Joi from 'joi';

const router = Router();

/**
 * @openapi
 * /user/register:
 *   post:
 *     tags:
 *       - User
 *     summary: Register a new user (Temp Step)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, username, password]
 *             properties:
 *               username:
 *                 type: string
 *                 example: john_doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: Passw0rd!
 *               imageUrl:
 *                 type: string
 *                 example: http://example.com/img.png
 *     responses:
 *       200:
 *         description: Verification email sent
 *       409:
 *         description: User already exists
 */
router.post('/register', async (req, res) => {
    try {
        const result = await userManager.registerTempUser(req.body);
        logger.info(result.message);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /user/verify:
 *   post:
 *     tags:
 *       - User
 *     summary: Verify email code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, verificationCode]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               verificationCode:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: Verified and activated
 *       401:
 *         description: Invalid/Expired code
 */
router.post('/verify', async (req, res) => {
    try {
        const result = await userManager.verifyTempUserCode(req.body);
        logger.info(result.message);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /user/resend-code:
 *   post:
 *     tags:
 *       - User
 *     summary: Resend verification code
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Code resent
 */
router.post('/resend-code', async (req, res) => {
    try {
        const result = await userManager.resendVerificationCode(req.body);
        logger.info(result.message);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /user/ideas:
 *   get:
 *     tags:
 *       - User
 *     summary: Get My Ideas
 *     security:
 *       - Bearer: []
 *     responses:
 *       200:
 *         description: List of user's ideas
 */
router.get('/ideas', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await ideaManager.getUserIdeas(userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /user/bookmarks:
 *   get:
 *     tags:
 *       - User
 *     summary: Get My Bookmarks
 *     security:
 *       - Bearer: []
 *     responses:
 *       200:
 *         description: List of user's bookmarks
 */
router.get('/bookmarks', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await bookmarkManager.getUserBookmarks(userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

// Joi Schema imported from Model

/**
 * @openapi
 * /user/profile:
 *   put:
 *     tags:
 *       - User
 *     summary: Update User Profile
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/profile', async (req, res) => {
    try {
        const { error } = updateProfileSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST_CODE).json({ message: error.details[0].message });
        }

        const userId = res.locals.decoded.id;
        const result = await userManager.updateUserProfile(userId, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;
