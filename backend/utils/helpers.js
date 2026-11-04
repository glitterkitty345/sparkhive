'use strict'
import { logger } from '../config/winstonLogger.js';
import { verify as _verify, hash as _hash } from 'argon2';
import jwt from 'jsonwebtoken';
import { redisClient } from './redis_client.js';
import nodemailer from 'nodemailer';

const templateStrings = {
    verificationCode: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
        <h2 style="color: #333333; text-align: center;">Verify Your Account</h2>
        <p style="font-size: 16px; color: #555555;">Hello <strong>{{username}}</strong>,</p>
        <p style="font-size: 16px; color: #555555;">Use the code below to complete your verification process for Sparkhive:</p>
        <div style="background-color: #f7f9fa; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #007bff;">{{verificationCode}}</span>
        </div>
        <p style="font-size: 14px; color: #777777;">This code expires in <b>10 minutes</b>. Do not share it with anyone.</p>
        <p style="font-size: 14px; color: #777777;">If you did not request this, you can safely ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999999; text-align: center;">The Sparkhive Team</p>
    </div>
  `,
    welcome: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #ffffff;">
        <h2 style="color: #333333; text-align: center;">Welcome to Sparkhive!</h2>
        <p style="font-size: 16px; color: #555555;">Hello <strong>{{username}}</strong>,</p>
        <p style="font-size: 16px; color: #555555;">We are thrilled to define the future of exploration with you.</p>
        <p style="font-size: 16px; color: #555555; line-height: 1.5;">
            Sparkhive is an early-stage platform designed to help surface and explore speculative, incomplete, and exploratory ideas across science, technology, social sciences, environmental studies, art, and related domains.
        </p>
        <p style="font-size: 16px; color: #555555; line-height: 1.5;">
            Our goal is to create a clean, stable foundation that allows you to submit ideas, explore them publicly, and signal which ones are worth further exploration through voting and bookmarking.
        </p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="#" style="background-color: #007bff; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Explore Sparkhive</a>
        </div>
        <hr style="border: 0; border-top: 1px solid #eeeeee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999999; text-align: center;">The Sparkhive Team</p>
    </div>
  `
};

export function errorHandler(err, req, res, next) {
    res.status(err.status).json(err.message)
}

export async function verifyJWTToken(token) {

    return jwt.verify(token, process.env.JWT_SECRETE_KEY, (err, decoded) => {
        return { err: err, decoded: decoded };
    })
}



/* Argon2 Hash Verification */
export async function verifyHashParams(hashedParams, plainParams) {
    try {
        const match = await _verify(hashedParams, plainParams);
        const result = (match) ? true : false;
        return result;

    } catch (error) {
        logger.info('Error comparing parameters:', error);
        console.error('Error comparing parameters:', error);
    }
}

/* Argon2 Converting to Hash */
export async function convertToHash(plainParams) {
    try {
        return await _hash(plainParams);
    } catch (error) {
        logger.info('Error converting to hash:', error);
        console.error('Error converting to hash:', error);
    }
}
// Alias for consistency with user request
export const hashPassword = convertToHash;


export function generateJWTToken(userData) {

    const payLoad = {
        id: userData.id,
        role: userData.role,
        approvalStatus: userData.approvalStatus
    }
    return jwt.sign(payLoad, process.env.JWT_SECRETE_KEY, { expiresIn: "10h" })
}

export function generateVerificationCode() {
    const newCode = Math.floor(100000 + Math.random() * 900000).toString();
    const newCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    return { newCode, newCodeExpiry };
}

const getEmailTemplate = (templateName, replacements) => {
    const template = templateStrings[templateName];
    if (!template) {
        logger.error(`Email template ${templateName} not found.`);
        throw new Error(`Failed to load email template: ${templateName}`);
    }

    let htmlContent = template;
    for (const key in replacements) {
        htmlContent = htmlContent.replace(new RegExp(`{{${key}}}`, 'g'), replacements[key]);
    }
    return htmlContent;
};

export const sendTemplatedEmail = async (email, subject, templateName, replacements) => {
    try {
        const transporter = nodemailer.createTransport({
            host: "smtp.resend.com",
            port: 465,
            secure: true,
            auth: {
                user: "resend",
                pass: process.env.RESEND_API_KEY
            }
        });

        const htmlContent = getEmailTemplate(templateName, replacements);

        const msg = {
            to: email,
            from: {
                name: 'Sparkhive Team',
                address: process.env.RESEND_FROM_EMAIL
            },
            subject: subject,
            html: htmlContent
        };

        await transporter.sendMail(msg);
        logger.info(`Email sent to ${email} with template ${templateName}`);
    } catch (error) {
        logger.error(`Error sending email to ${email} with template ${templateName}: ${error.message}`);
        console.error(error);
        // throw new Error('Failed to send email.'); // Optional: rethrow if you want to fail the request
    }
};

