'use-strict'
import { Router } from 'express';
import { httpsCodes } from '../config/constants.js';
import authManager from '../managers/AuthManager.js';
import { logger } from '../config/winstonLogger.js';

const router = Router();
/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Login with email and password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: Passw0rd!
 *     responses:
 *       200:
 *         description: Authenticated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status: { type: integer, example: 200 }
 *                 message: { type: string, example: "Logged in" }
 *                 token: { type: string, example: "eyJhbGciOi..." }
 *                 user: { type: object }
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: "Invalid credentials" }
 */
router.post("/login",
    async (req, res, next) => {

        try {
            const result = await authManager.authenticateUser(req.body);
            logger.info(result.message);
            return res.status(result.status ?? httpsCodes.SUCCESS_CODE).json(result);
        } catch (error) {
            logger.error(error);
            console.error((error));
            return res
                .status(httpsCodes.SERVER_ERROR_CODE)
                .json({ message: 'Internal server error' });
        }
    });




export default router;
