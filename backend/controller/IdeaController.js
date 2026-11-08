'use strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import ideaManager from '../managers/IdeaManager.js';
import { logger } from '../config/winstonLogger.js';
import Joi from 'joi';

const router = Router();

// Joi Schemas
const createIdeaSchema = Joi.object({
    title: Joi.string().max(100).required(),
    category: Joi.string().valid('Science', 'Technology', 'Philosophy', 'Future', 'Humanities', 'Society', 'Art', 'Other').required(),
    raw_submission: Joi.string().required(),
    summary: Joi.string().max(300).required()
});

const updateIdeaSchema = Joi.object({
    title: Joi.string().max(100),
    category: Joi.string().valid('Science', 'Technology', 'Philosophy', 'Future', 'Humanities', 'Society', 'Art', 'Other'),
    raw_submission: Joi.string(),
    summary: Joi.string().max(300)
});

/**
 * @openapi
 * /ideas:
 *   get:
 *     tags:
 *       - Ideas
 *     summary: Fetch Discover Feed
 *     responses:
 *       200:
 *         description: List of ideas
 */
router.get('/', async (req, res) => {
    try {
        // Extract userId from token if present (optional auth)
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split('Bearer ')[1].trim();
            try {
                const { verifyJWTToken } = await import('../utils/helpers.js');
                const result = await verifyJWTToken(token);
                if (!result.err && result.decoded) {
                    userId = result.decoded.id;
                }
            } catch (err) {
                // Token invalid/expired, but that's ok - just proceed without userId
            }
        }
        
        const result = await ideaManager.getAllIdeas(req.query, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas/top:
 *   get:
 *     tags:
 *       - Ideas
 *     summary: Get Top Ideas (by votes)
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         required: false
 *         description: Number of top ideas to return
 *     responses:
 *       200:
 *         description: Top ideas
 */
router.get('/top', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 3;
        
        // Extract userId from token if present (optional auth)
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split('Bearer ')[1].trim();
            try {
                const { verifyJWTToken } = await import('../utils/helpers.js');
                const result = await verifyJWTToken(token);
                if (!result.err && result.decoded) {
                    userId = result.decoded.id;
                }
            } catch (err) {
                // Token invalid/expired, but that's ok - just proceed without userId
            }
        }
        
        const result = await ideaManager.getTopIdeas(limit, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas:
 *   post:
 *     tags:
 *       - Ideas
 *     summary: Submit New Idea
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, category, raw_submission, summary]
 *             properties:
 *               title:
 *                 type: string
 *               category:
 *                 type: string
 *               raw_submission:
 *                 type: string
 *               summary:
 *                 type: string
 *     responses:
 *       200:
 *         description: Idea created
 */
router.post('/', async (req, res) => {
    try {
        const { error } = createIdeaSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST_CODE).json({ message: error.details[0].message });
        }

        const userId = res.locals.decoded.id;
        const result = await ideaManager.createIdea(userId, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas/{id}:
 *   get:
 *     tags:
 *       - Ideas
 *     summary: Get Single Idea
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Idea details
 */
router.get('/:id', async (req, res) => {
    try {
        // Extract userId from token if present (optional auth)
        let userId = null;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split('Bearer ')[1].trim();
            try {
                const { verifyJWTToken } = await import('../utils/helpers.js');
                const result = await verifyJWTToken(token);
                if (!result.err && result.decoded) {
                    userId = result.decoded.id;
                }
            } catch (err) {
                // Token invalid/expired, but that's ok - just proceed without userId
            }
        }
        
        const result = await ideaManager.getIdeaById(req.params.id, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});
/**
 * @openapi
 * /ideas/{id}:
 *   put:
 *     tags:
 *       - Ideas
 *     summary: Edit Idea
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               category:
 *                 type: string
 *               raw_submission:
 *                 type: string
 *               summary:
 *                 type: string
 *     responses:
 *       200:
 *         description: Idea updated
 */
router.put('/:id', async (req, res) => {
    try {
        const { error } = updateIdeaSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST_CODE).json({ message: error.details[0].message });
        }

        const userId = res.locals.decoded.id;
        const result = await ideaManager.updateIdea(req.params.id, userId, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas/{id}:
 *   delete:
 *     tags:
 *       - Ideas
 *     summary: Delete Idea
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
 *         description: Idea deleted
 */
router.delete('/:id', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await ideaManager.deleteIdea(req.params.id, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas/{id}/refine:
 *   post:
 *     tags:
 *       - Ideas
 *     summary: Trigger AI Refinement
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
 *         description: AI refinement started
 */
router.post('/:id/refine', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await ideaManager.refineIdea(req.params.id, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /ideas/top:
 *   get:
 *     tags:
 *       - Ideas
 *     summary: Get Top Ideas (by votes)
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         required: false
 *         description: Number of top ideas to return
 *     responses:
 *       200:
 *         description: Top ideas
 */
router.get('/top', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 3;
        const userId = res.locals.decoded?.id;
        const result = await ideaManager.getTopIdeas(limit, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});


// Note: /api/user/ideas & bookmarks is handled in UserController

export default router;
