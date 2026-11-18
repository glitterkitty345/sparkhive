'use strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import questionManager from '../managers/QuestionManager.js';
import { createQuestionSchema, updateQuestionSchema } from '../models/Question.js';
import Base from '../middlewares/Base.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();

/**
 * @openapi
 * /questions-fund:
 *   get:
 *     tags:
 *       - Questions Fund
 *     summary: Get all published questions
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: subcategory
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of published questions with top solutions
 */
router.get('/', async (req, res) => {
    try {
        const result = await questionManager.getPublishedQuestions(req.query);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/my-questions:
 *   get:
 *     tags:
 *       - Questions Fund
 *     summary: Get questions created by the current user
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: List of user's questions
 */
router.get('/my-questions', Base.authenticatePartner, async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await questionManager.getMyQuestions(userId, req.query);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/{slug}:
 *   get:
 *     tags:
 *       - Questions Fund
 *     summary: Get question detail by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Question details
 */
router.get('/:slug', async (req, res) => {
    try {
        // Skip if slug looks like a MongoDB ObjectId (let other routes handle it)
        if (/^[a-fA-F0-9]{24}$/.test(req.params.slug)) {
            return res.status(httpsCodes.NOT_FOUND).json({ message: 'Question not found' });
        }

        // Use userId from middleware if present, otherwise extract from token manually (for public routes)
        let userId = res.locals.decoded?.id;
        if (!userId) {
            const authHeader = req.headers.authorization;
            if (authHeader && authHeader.startsWith('Bearer ')) {
                const token = authHeader.split('Bearer ')[1]?.trim();
                if (token) {
                    try {
                        const { verifyJWTToken } = await import('../utils/helpers.js');
                        const result = await verifyJWTToken(token);
                        if (!result.err && result.decoded) {
                            userId = result.decoded.id;
                        }
                    } catch (err) {
                        // ignore
                    }
                }
            }
        }

        const result = await questionManager.getQuestionBySlug(req.params.slug, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund:
 *   post:
 *     tags:
 *       - Questions Fund
 *     summary: Submit a new sponsored question (Partner/Admin only)
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, sponsorName, industry, problemDescription]
 *             properties:
 *               title: { type: string }
 *               sponsorName: { type: string }
 *               sponsorLogoUrl: { type: string }
 *               sponsorWebsite: { type: string }
 *               category: { type: string }
 *               subcategory: { type: string }
 *               problemDescription: { type: string }
 *               constraints: { type: array, items: { type: string } }
 *               timeHorizon: { type: string }
 *               futureApplications: { type: string }
 *               closingDate: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Question submitted for review
 */
router.post('/', Base.authenticatePartner, async (req, res) => {
    try {
        const { error } = createQuestionSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST).json({ message: error.details[0].message });
        }

        const userId = res.locals.decoded.id;
        const result = await questionManager.createQuestion(userId, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/{id}:
 *   put:
 *     tags:
 *       - Questions Fund
 *     summary: Edit a question (Owner/Admin)
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Question updated
 */
router.put('/:id', Base.authenticatePartner, async (req, res) => {
    try {
        const { error } = updateQuestionSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST).json({ message: error.details[0].message });
        }

        const userId = res.locals.decoded.id;
        const userRole = res.locals.decoded.role;
        const result = await questionManager.updateQuestion(req.params.id, userId, userRole, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/{id}:
 *   delete:
 *     tags:
 *       - Questions Fund
 *     summary: Delete a draft question (Owner/Admin)
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Question deleted
 */
router.delete('/:id', Base.authenticatePartner, async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const userRole = res.locals.decoded.role;
        const result = await questionManager.deleteQuestion(req.params.id, userId, userRole);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/migrate-categories:
 *   post:
 *     tags:
 *       - Questions Fund
 *     summary: Migrate industry to category/subcategory (Admin only)
 *     security:
 *       - Bearer: []
 *     responses:
 *       200:
 *         description: Migration completed
 */
router.post('/migrate-categories', Base.authenticateAdmin, async (req, res) => {
    try {
        const result = await questionManager.migrateIndustryData();
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;