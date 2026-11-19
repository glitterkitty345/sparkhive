'use strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import solutionManager from '../managers/SolutionManager.js';
import { createSolutionSchema } from '../models/Solution.js';
import Question from '../models/Question.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();

/**
 * @openapi
 * /questions-fund/{slug}/solutions:
 *   get:
 *     tags:
 *       - Questions Fund
 *     summary: Get solutions for a question
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [top, newest] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: List of solutions
 */
router.get('/:slug/solutions', async (req, res) => {
    try {
        // Get question by slug first
        const question = await Question.findOne({ slug: req.params.slug });
        if (!question) {
            return res.status(httpsCodes.NOT_FOUND).json({ message: 'Question not found' });
        }

        // Use userId from middleware if present, otherwise extract from token manually (for public routes)
        let userId = res.locals.decoded?.id;

        const result = await solutionManager.getSolutions(question._id, req.query, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/{slug}/solutions:
 *   post:
 *     tags:
 *       - Questions Fund
 *     summary: Submit a hypothesis for a question
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, body]
 *             properties:
 *               title: { type: string }
 *               body: { type: string }
 *               reasoning: { type: string }
 *               references: { type: string }
 *               domain: { type: string }
 *               anonymous: { type: boolean }
 *     responses:
 *       200:
 *         description: Hypothesis submitted
 */
router.post('/:slug/solutions', async (req, res) => {
    try {
        const { error } = createSolutionSchema.validate(req.body);
        if (error) {
            return res.status(httpsCodes.BAD_REQUEST).json({ message: error.details[0].message });
        }

        // Get question by slug
        const question = await Question.findOne({ slug: req.params.slug });
        if (!question) {
            return res.status(httpsCodes.NOT_FOUND).json({ message: 'Question not found' });
        }

        const userId = res.locals.decoded.id;
        const result = await solutionManager.createSolution(question._id, userId, req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /questions-fund/solutions/{solutionId}/vote:
 *   post:
 *     tags:
 *       - Questions Fund
 *     summary: Toggle vote on a solution
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: solutionId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Vote toggled
 */
router.post('/solutions/:solutionId/vote', async (req, res) => {
    try {
        const userId = res.locals.decoded.id;
        const result = await solutionManager.toggleVote(req.params.solutionId, userId);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;
