'use-strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import adminManager from '../managers/AdminManager.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();

// --- USER MANAGEMENT ENDPOINTS ---

/**
 * @openapi
 * /admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: List all users (Admin only)
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: approvalStatus
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: List of users }
 */
router.get('/users', async (req, res) => {
    try {
        const result = await adminManager.getAllUsers(req.query);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/users/{id}/approve:
 *   put:
 *     tags: [Admin]
 *     summary: Approve user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200: { description: User approved }
 */
router.put('/users/:id/approve', async (req, res) => {
    try {
        const result = await adminManager.approveUser(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/users/{id}/deny:
 *   put:
 *     tags: [Admin]
 *     summary: Deny user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200: { description: User denied }
 */
router.put('/users/:id/deny', async (req, res) => {
    try {
        const result = await adminManager.denyUser(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

// --- IDEA MODERATION ENDPOINTS ---

/**
 * @openapi
 * /admin/ideas:
 *   get:
 *     tags: [Admin]
 *     summary: List all ideas (Admin only)
 *     parameters:
 *       - in: query
 *         name: visibility
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: List of ideas }
 */
router.get('/ideas', async (req, res) => {
    try {
        const result = await adminManager.getAllIdeasForAdmin(req.query);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/ideas/{id}/approve:
 *   put:
 *     tags: [Admin]
 *     summary: Approve idea
 *     responses:
 *       200: { description: Idea approved }
 */
router.put('/ideas/:id/approve', async (req, res) => {
    try {
        const result = await adminManager.approveIdea(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/ideas/{id}/deny:
 *   put:
 *     tags: [Admin]
 *     summary: Deny idea
 *     responses:
 *       200: { description: Idea denied }
 */
router.put('/ideas/:id/deny', async (req, res) => {
    try {
        const result = await adminManager.denyIdea(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/ideas/{id}/hide:
 *   put:
 *     tags: [Admin]
 *     summary: Hide idea
 *     responses:
 *       200: { description: Idea hidden }
 */
router.put('/ideas/:id/hide', async (req, res) => {
    try {
        const result = await adminManager.hideIdea(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/ideas/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Delete idea permanently
 *     responses:
 *       200: { description: Idea deleted }
 */
router.delete('/ideas/:id', async (req, res) => {
    try {
        const result = await adminManager.deleteIdeaPermanently(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

// --- SETTINGS ENDPOINTS ---

/**
 * @openapi
 * /admin/settings:
 *   get:
 *     tags: [Admin]
 *     summary: Get global settings
 *     responses:
 *       200: { description: Global settings }
 */
router.get('/settings', async (req, res) => {
    try {
        const result = await adminManager.getGlobalSettings();
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/settings:
 *   put:
 *     tags: [Admin]
 *     summary: Update global settings
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               maxIdeasPerUserPerDay: { type: integer }
 *     responses:
 *       200: { description: Settings updated }
 */
router.put('/settings', async (req, res) => {
    try {
        const result = await adminManager.updateGlobalSettings(req.body);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

// --- QUESTIONS FUND MANAGEMENT ENDPOINTS ---

/**
 * @openapi
 * /admin/questions-fund:
 *   get:
 *     tags: [Admin]
 *     summary: List all questions (Admin only)
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: List of questions }
 */
router.get('/questions-fund', async (req, res) => {
    try {
        const result = await adminManager.getAllQuestionsForAdmin(req.query);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/{id}/approve:
 *   put:
 *     tags: [Admin]
 *     summary: Approve a submitted question
 *     responses:
 *       200: { description: Question approved }
 */
router.put('/questions-fund/:id/approve', async (req, res) => {
    try {
        const result = await adminManager.approveQuestion(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/{id}/reject:
 *   put:
 *     tags: [Admin]
 *     summary: Reject a submitted question
 *     responses:
 *       200: { description: Question rejected }
 */
router.put('/questions-fund/:id/reject', async (req, res) => {
    try {
        const result = await adminManager.rejectQuestion(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/{id}/status:
 *   put:
 *     tags: [Admin]
 *     summary: Update question lifecycle status
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [open, closing_soon, closed, archived] }
 *     responses:
 *       200: { description: Status updated }
 */
router.put('/questions-fund/:id/status', async (req, res) => {
    try {
        const result = await adminManager.updateQuestionStatus(req.params.id, req.body.status);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/{id}/feature:
 *   put:
 *     tags: [Admin]
 *     summary: Toggle featured status
 *     responses:
 *       200: { description: Featured status toggled }
 */
router.put('/questions-fund/:id/feature', async (req, res) => {
    try {
        const result = await adminManager.toggleQuestionFeatured(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/{id}/order:
 *   put:
 *     tags: [Admin]
 *     summary: Set display order
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayOrder: { type: integer }
 *     responses:
 *       200: { description: Display order updated }
 */
router.put('/questions-fund/:id/order', async (req, res) => {
    try {
        const result = await adminManager.setQuestionOrder(req.params.id, req.body.displayOrder);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/solutions/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Remove a solution
 *     responses:
 *       200: { description: Solution removed }
 */
router.delete('/questions-fund/solutions/:id', async (req, res) => {
    try {
        const result = await adminManager.removeSolution(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

/**
 * @openapi
 * /admin/questions-fund/solutions/{id}/pin:
 *   put:
 *     tags: [Admin]
 *     summary: Pin/unpin a solution
 *     responses:
 *       200: { description: Solution pin toggled }
 */
router.put('/questions-fund/solutions/:id/pin', async (req, res) => {
    try {
        const result = await adminManager.togglePinSolution(req.params.id);
        return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
    } catch (error) {
        logger.error(error);
        return res.status(httpsCodes.SERVER_ERROR_CODE).json({ message: 'Internal server error' });
    }
});

export default router;
