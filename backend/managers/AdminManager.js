'use strict'
import User from '../models/User.js';
import Idea from '../models/Idea.js';
import Settings from '../models/Settings.js';
import Vote from '../models/Vote.js';
import Bookmark from '../models/Bookmark.js';
import Question from '../models/Question.js';
import Solution from '../models/Solution.js';
import SolutionVote from '../models/SolutionVote.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class AdminManager {

    // --- USER MANAGEMENT ---

    static async getAllUsers(query) {
        try {
            const { status, approvalStatus, search, page = 1, limit = 20 } = query;
            const filter = {};
            
            if (status) filter.status = status;
            if (approvalStatus) filter.approvalStatus = approvalStatus;
            
            if (search) {
                filter.$or = [
                    { username: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } }
                ];
            }

            const users = await User.find(filter)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            const total = await User.countDocuments(filter);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Users fetched successfully",
                data: users,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error fetching users" };
        }
    }

    static async approveUser(userId) {
        try {
            const user = await User.findByIdAndUpdate(
                userId, 
                { approvalStatus: 'approved', status: 'active' },
                { new: true }
            );
            if (!user) return { status: httpsCodes.NOT_FOUND_CODE, message: "User not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "User approved successfully", data: user };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error approving user" };
        }
    }

    static async denyUser(userId) {
        try {
            const user = await User.findByIdAndUpdate(
                userId, 
                { approvalStatus: 'denied', status: 'blocked' },
                { new: true }
            );
            if (!user) return { status: httpsCodes.NOT_FOUND_CODE, message: "User not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "User denied successfully", data: user };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error denying user" };
        }
    }

    // --- IDEA MODERATION ---

    static async getAllIdeasForAdmin(query) {
        try {
            const { visibility, search, page = 1, limit = 20 } = query;
            const filter = {};
            if (visibility) filter.visibility = visibility;
            if (search) {
                filter.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { raw_submission: { $regex: search, $options: 'i' } }
                ];
            }

            const ideas = await Idea.find(filter)
                .populate('author', 'username email')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            const total = await Idea.countDocuments(filter);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Ideas fetched successfully",
                data: ideas,
                pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error fetching ideas" };
        }
    }

    static async approveIdea(ideaId) {
        try {
            const idea = await Idea.findByIdAndUpdate(ideaId, { visibility: 'approved' }, { new: true });
            if (!idea) return { status: httpsCodes.NOT_FOUND_CODE, message: "Idea not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Idea approved", data: idea };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error approving idea" };
        }
    }

    static async denyIdea(ideaId) {
        try {
            const idea = await Idea.findByIdAndUpdate(ideaId, { visibility: 'denied' }, { new: true });
            if (!idea) return { status: httpsCodes.NOT_FOUND_CODE, message: "Idea not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Idea denied", data: idea };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error denying idea" };
        }
    }

    static async hideIdea(ideaId) {
        try {
            const idea = await Idea.findByIdAndUpdate(ideaId, { visibility: 'hidden' }, { new: true });
            if (!idea) return { status: httpsCodes.NOT_FOUND_CODE, message: "Idea not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Idea hidden", data: idea };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error hiding idea" };
        }
    }

    static async deleteIdeaPermanently(ideaId) {
        try {
            const idea = await Idea.findById(ideaId);
            if (!idea) return { status: httpsCodes.NOT_FOUND_CODE, message: "Idea not found" };
            await Idea.deleteOne({ _id: ideaId });
            await Vote.deleteMany({ idea: ideaId });
            await Bookmark.deleteMany({ idea: ideaId });
            return { status: httpsCodes.SUCCESS_CODE, message: "Idea deleted permanently" };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error deleting idea" };
        }
    }

    // --- SETTINGS MANAGEMENT ---

    static async getGlobalSettings() {
        try {
            const settings = await Settings.getSettings();
            return { status: httpsCodes.SUCCESS_CODE, message: "Settings fetched", data: settings };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error fetching settings" };
        }
    }

    static async updateGlobalSettings(data) {
        try {
            const settings = await Settings.getSettings();
            
            if (data.maxIdeasPerUserPerDay !== undefined) {
                settings.maxIdeasPerUserPerDay = data.maxIdeasPerUserPerDay;
            }

            if (data.homepageSpotlight) {
                if (data.homepageSpotlight.limit !== undefined) {
                    if (data.homepageSpotlight.limit < 1) {
                        return { status: httpsCodes.BAD_REQUEST, message: "Number of ideas to display must be at least 1" };
                    }
                    settings.homepageSpotlight.limit = data.homepageSpotlight.limit;
                }
                if (data.homepageSpotlight.activeMode) {
                    settings.homepageSpotlight.activeMode = data.homepageSpotlight.activeMode;
                }
                if (data.homepageSpotlight.manualIdeaIds !== undefined) {
                    settings.homepageSpotlight.manualIdeaIds = data.homepageSpotlight.manualIdeaIds;
                }
                const finalMode = data.homepageSpotlight.activeMode || settings.homepageSpotlight.activeMode;
                const finalIdeaIds = data.homepageSpotlight.manualIdeaIds !== undefined 
                    ? data.homepageSpotlight.manualIdeaIds 
                    : settings.homepageSpotlight.manualIdeaIds;
                if (finalMode === 'manual' && (!finalIdeaIds || finalIdeaIds.length === 0)) {
                    return { status: httpsCodes.BAD_REQUEST, message: "At least one idea must be selected for manual spotlight mode" };
                }
            }

            await settings.save();
            return { status: httpsCodes.SUCCESS_CODE, message: "Settings updated", data: settings };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error updating settings" };
        }
    }

    // --- QUESTIONS FUND MANAGEMENT ---

    static async getAllQuestionsForAdmin(query) {
        try {
            const { status, search, page = 1, limit = 20 } = query;
            const filter = {};

            if (status) filter.status = status;

            if (search) {
                filter.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { sponsorName: { $regex: search, $options: 'i' } },
                    { industry: { $regex: search, $options: 'i' } }
                ];
            }

            const questions = await Question.find(filter)
                .populate('author', 'username email')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            const total = await Question.countDocuments(filter);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Questions fetched successfully",
                data: questions,
                pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error fetching questions" };
        }
    }

    static async approveQuestion(questionId) {
        try {
            const question = await Question.findByIdAndUpdate(questionId, { status: 'published' }, { new: true });
            if (!question) return { status: httpsCodes.NOT_FOUND_CODE, message: "Question not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Question approved and published", data: question };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error approving question" };
        }
    }

    static async rejectQuestion(questionId) {
        try {
            const question = await Question.findByIdAndUpdate(questionId, { status: 'rejected' }, { new: true });
            if (!question) return { status: httpsCodes.NOT_FOUND_CODE, message: "Question not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Question rejected", data: question };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error rejecting question" };
        }
    }

    static async updateQuestionStatus(questionId, newStatus) {
        try {
            const validStatuses = ['open', 'closing_soon', 'closed', 'archived'];
            if (!validStatuses.includes(newStatus)) {
                return { status: httpsCodes.BAD_REQUEST, message: "Invalid status" };
            }
            const question = await Question.findByIdAndUpdate(questionId, { status: newStatus }, { new: true });
            if (!question) return { status: httpsCodes.NOT_FOUND_CODE, message: "Question not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: `Question status updated to ${newStatus}`, data: question };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error updating question status" };
        }
    }

    static async toggleQuestionFeatured(questionId) {
        try {
            const question = await Question.findById(questionId);
            if (!question) return { status: httpsCodes.NOT_FOUND_CODE, message: "Question not found" };
            question.featured = !question.featured;
            await question.save();
            return {
                status: httpsCodes.SUCCESS_CODE,
                message: question.featured ? "Question featured" : "Question unfeatured",
                data: question
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error toggling featured" };
        }
    }

    static async setQuestionOrder(questionId, displayOrder) {
        try {
            const question = await Question.findByIdAndUpdate(questionId, { displayOrder: displayOrder || 0 }, { new: true });
            if (!question) return { status: httpsCodes.NOT_FOUND, message: "Question not found" };
            return { status: httpsCodes.SUCCESS_CODE, message: "Display order updated", data: question };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error setting display order" };
        }
    }

    static async removeSolution(solutionId) {
        try {
            const solution = await Solution.findById(solutionId);
            if (!solution) return { status: httpsCodes.NOT_FOUND, message: "Solution not found" };
            await Question.findByIdAndUpdate(solution.question, { $inc: { solutionCount: -1 } });
            await SolutionVote.deleteMany({ solution: solutionId });
            await Solution.deleteOne({ _id: solutionId });
            return { status: httpsCodes.SUCCESS_CODE, message: "Solution removed" };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error removing solution" };
        }
    }

    static async togglePinSolution(solutionId) {
        try {
            const solution = await Solution.findById(solutionId);
            if (!solution) return { status: httpsCodes.NOT_FOUND, message: "Solution not found" };
            solution.pinned = !solution.pinned;
            await solution.save();
            return {
                status: httpsCodes.SUCCESS_CODE,
                message: solution.pinned ? "Solution pinned" : "Solution unpinned",
                data: solution
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error toggling pin" };
        }
    }
}

export default AdminManager;
