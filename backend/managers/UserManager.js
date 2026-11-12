'use strict'
import { httpsCodes } from '../config/constants.js';
import User from '../models/User.js';
import TempUser from '../models/TempUser.js';
import { hashPassword, generateVerificationCode, sendTemplatedEmail, generateJWTToken, verifyHashParams } from '../utils/helpers.js';
import { logger } from '../config/winstonLogger.js';
import { language } from '../language/en/language.js';

class UserManager {

    static async registerTempUser(reqObj) {
        try {
            // Validation (simplified, expecting valid fields from controller)

            // Check if user already exists
            const existingUser = await User.findOne({ email: reqObj.email.toLowerCase().trim() });
            if (existingUser) {
                return {
                    status: httpsCodes.CONFLICT_CODE,
                    message: "User already exists"
                };
            }

            const hashedPassword = await hashPassword(reqObj.password);
            const existingTempUser = await TempUser.findOne({ email: reqObj.email.toLowerCase().trim() });

            let tempUserToEmail;

            if (existingTempUser) {
                const { newCode, newCodeExpiry } = generateVerificationCode();

                existingTempUser.username = reqObj.username;
                existingTempUser.password = hashedPassword;
                existingTempUser.status = 'inactive';
                existingTempUser.verificationCode = newCode;
                existingTempUser.verificationCodeExpiresAt = newCodeExpiry;
                if (reqObj.imageUrl) existingTempUser.imageUrl = reqObj.imageUrl;

                await existingTempUser.save();

                tempUserToEmail = existingTempUser;
            } else {
                const { newCode, newCodeExpiry } = generateVerificationCode();

                const newTempUser = await TempUser.create({
                    ...reqObj,
                    email: reqObj.email.toLowerCase().trim(),
                    password: hashedPassword,
                    status: 'inactive',
                    verificationCode: newCode,
                    verificationCodeExpiresAt: newCodeExpiry
                });
                tempUserToEmail = newTempUser;
            }

            await sendTemplatedEmail(tempUserToEmail.email, `[${tempUserToEmail.verificationCode}] Sparkhive 2FA Code`, 'verificationCode', {
                username: tempUserToEmail.username,
                verificationCode: tempUserToEmail.verificationCode
            });
            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "User verification email sent.",
                tempUser: {
                    email: tempUserToEmail.email,
                    username: tempUserToEmail.username
                }
            };
        } catch (error) {
            logger.error(error);
            console.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: 'Internal server error during registration.'
            };
        }
    }

    static async verifyTempUserCode(reqObj) {
        try {
            const { email, verificationCode } = reqObj;
            const tempUser = await TempUser.findOne({ email: email.toLowerCase().trim() }).select('+password');

            if (!tempUser) {
                return { status: httpsCodes.NOT_FOUND_CODE, message: 'User not found in temporary registry.' };
            }

            // Verify Code
            if (tempUser.verificationCode !== verificationCode) {
                return {
                    status: httpsCodes.UNAUTHORIZE_CODE,
                    message: "Incorrect verification code"
                };
            }
            if (new Date() > tempUser.verificationCodeExpiresAt) {
                return { status: httpsCodes.UNAUTHORIZE_CODE, message: "Verification code expired" };
            }

            const userData = {
                username: tempUser.username,
                email: tempUser.email,
                password: tempUser.password,
                imageUrl: tempUser.imageUrl,
                role: tempUser.role || 'user',
                status: 'active',
                approvalStatus: 'pending' // New users must be approved by admin
            };

            const newUser = await User.create(userData);

            // Delete from TempUser collection
            await TempUser.deleteOne({ _id: tempUser._id });

            // Generate token for auto-login
            const payload = { 
                id: newUser._id.toString(),
                role: newUser.role,
                approvalStatus: newUser.approvalStatus
            };
            const token = generateJWTToken(payload);

            await sendTemplatedEmail(newUser.email, 'Welcome to Sparkhive!', 'welcome', {
                username: newUser.username
            });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "User verified successfully.",
                token,
                user: newUser
            };
        } catch (error) {
            logger.error(error);
            console.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: 'Internal server error during verification.'
            };
        }
    }

    static async resendVerificationCode(reqObj) {
        try {
            const { email } = reqObj;
            const tempUser = await TempUser.findOne({ email: email.toLowerCase().trim() });

            if (!tempUser) {
                return { status: httpsCodes.NOT_FOUND_CODE, message: 'User not found.' };
            }

            const { newCode, newCodeExpiry } = generateVerificationCode();
            tempUser.verificationCode = newCode;
            tempUser.verificationCodeExpiresAt = newCodeExpiry;

            await tempUser.save();

            await sendTemplatedEmail(tempUser.email, `[${newCode}] Sparkhive 2FA Code`, 'verificationCode', {
                username: tempUser.username,
                verificationCode: newCode
            });
            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Verification code re-sent successfully.",
                tempUser: {
                    email: tempUser.email
                }
            };
        } catch (error) {
            logger.error(error);
            console.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: 'Internal server error.'
            };
        }
    }

    static async updateUserProfile(userId, data) {
        try {
            // Filter allowed fields
            const updateFields = {};
            if (data.username) updateFields.username = data.username.trim();
            if (data.imageUrl) updateFields.imageUrl = data.imageUrl.trim(); // Assuming URL string

            if (Object.keys(updateFields).length === 0) {
                return {
                    status: httpsCodes.BAD_REQUEST_CODE,
                    message: "No valid fields provided for update"
                };
            }

            // Check if username is taken (if being updated) for future*
            // if (updateFields.username) {
            //     const existingUser = await User.findOne({
            //         username: updateFields.username,
            //         _id: { $ne: userId } // Exclude current user
            //     });
            //     if (existingUser) {
            //         return {
            //             status: httpsCodes.CONFLICT_CODE,
            //             message: "Username already taken"
            //         };
            //     }
            // }

            const updatedUser = await User.findByIdAndUpdate(
                userId,
                { $set: updateFields },
                { new: true, runValidators: true }
            );

            if (!updatedUser) {
                return {
                    status: httpsCodes.NOT_FOUND_CODE,
                    message: "User not found"
                };
            }

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Profile updated successfully",
                data: updatedUser
            };

        } catch (error) {
            logger.error(error);
            // Handle duplicate key error from Mongo just in case
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error updating profile"
            };
        }
    }
}

export default UserManager;
