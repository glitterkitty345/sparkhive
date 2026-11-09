'use strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import bookmarkManager from '../managers/BookmarkManager.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();


/**
 * @openapi
 * /ideas/{id}/bookmark:
 *   post:
 *     tags:
 *       - Ideas
 *     summary: Toggle Bookmark
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Bookmark toggled
 */
router.post('/:id/bookmark', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await bookmarkManager.toggleBookmark(userId, req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;
