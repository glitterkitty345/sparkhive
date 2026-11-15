'use strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import StatsManager from '../managers/StatsManager.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();

/**
 * @openapi
 * /stats:
 *   get:
 *     tags:
 *       - Stats
 *     summary: Get platform-wide statistics
 *     description: Returns total ideas, creators, upvotes, and weekly ideas count
 *     responses:
 *       200:
 *         description: Platform statistics
 */
router.get('/', async (req, res) => {
    try {
        const result = await StatsManager.getPlatformStats();
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;
