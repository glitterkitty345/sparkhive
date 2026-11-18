'use strict'
import Question from '../models/Question.js';
import Solution from '../models/Solution.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class QuestionManager {

    /**
     * Generate a URL-friendly slug from a title
     */
    static generateSlug(title) {
        let slug = title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim()
            .substring(0, 80);

        // Add a short random suffix to ensure uniqueness
        const suffix = Math.random().toString(36).substring(2, 7);
        return `${slug}-${suffix}`;
    }

    /**
     * Get all published/open questions for the landing page
     */
    static async getPublishedQuestions(query) {
        try {
            const { page = 1, limit = 12, category, subcategory } = query;
            const filter = {
                status: { $in: ['published', 'open', 'closing_soon'] }
            };

            if (category) filter.category = category;
            if (subcategory) filter.subcategory = subcategory;

            const questions = await Question.find(filter)
                .populate('author', 'username email imageUrl')
                .sort({ featured: -1, displayOrder: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            // For each question, get top 3 solutions
            const questionsWithSolutions = await Promise.all(
                questions.map(async (q) => {
                    const topSolutions = await Solution.find({ question: q._id })
                        .populate('author', 'username imageUrl')
                        .sort({ voteCount: -1 })
                        .limit(3)
                        .select('title author voteCount anonymous');

                    // Mask author info for anonymous solutions
                    const maskedSolutions = topSolutions.map(s => {
                        const sol = s.toObject();
                        if (sol.anonymous) {
                            sol.author = { username: 'Anonymous Contributor' };
                        }
                        return sol;
                    });

                    return {
                        ...q.toObject(),
                        topSolutions: maskedSolutions
                    };
                })
            );

            const total = await Question.countDocuments(filter);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Questions fetched successfully",
                data: questionsWithSolutions,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching questions"
            };
        }
    }

    /**
     * Get all questions authored by the given user
     */
    static async getMyQuestions(userId, query) {
        try {
            const { page = 1, limit = 12 } = query;
            const filter = { author: userId };

            const questions = await Question.find(filter)
                .populate('author', 'username email imageUrl')
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            const total = await Question.countDocuments(filter);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "My questions fetched successfully",
                data: questions,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching my questions"
            };
        }
    }

    /**
     * Get a single question by slug
     */
    static async getQuestionBySlug(slug, userId = null) {
        try {
            const question = await Question.findOne({
                slug,
                status: { $in: ['published', 'open', 'closing_soon', 'closed', 'archived'] }
            }).populate('author', 'username email imageUrl');

            if (!question) {
                return {
                    status: httpsCodes.NOT_FOUND,
                    message: "Question not found"
                };
            }

            const questionData = question.toObject();

            // Check if user has already submitted a solution
            if (userId) {
                const solution = await Solution.findOne({ question: question._id, author: userId });
                questionData.isSolutionSubmitted = !!solution;
            } else {
                questionData.isSolutionSubmitted = false;
            }

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Question fetched successfully",
                data: questionData
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching question"
            };
        }
    }

    /**
     * Create a new question (partner or admin)
     */
    static async createQuestion(userId, data) {
        try {
            const slug = QuestionManager.generateSlug(data.title);

            const question = await Question.create({
                ...data,
                slug,
                author: userId,
                status: 'submitted'
            });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Question submitted successfully. It will be reviewed by an admin.",
                data: question
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error creating question"
            };
        }
    }

    /**
     * Update a question (owner or admin)
     */
    static async updateQuestion(questionId, userId, userRole, data) {
        try {
            const question = await Question.findById(questionId);
            if (!question) {
                return { status: httpsCodes.NOT_FOUND, message: "Question not found" };
            }

            // Only owner or admin can edit
            if (question.author.toString() !== userId && userRole !== 'admin') {
                return { status: 403, message: "Not authorized to edit this question" };
            }

            // Non-admins can only edit draft/submitted/rejected questions
            if (userRole !== 'admin' && !['draft', 'submitted', 'rejected'].includes(question.status)) {
                return { status: 400, message: "Cannot edit a question that is already published or under review" };
            }

            Object.assign(question, data);
            if (question.status === 'rejected') {
                question.status = 'submitted'; // Re-submit after edit
            }
            await question.save();

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Question updated successfully",
                data: question
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error updating question" };
        }
    }

    /**
     * Delete a question (only drafts, owner or admin)
     */
    static async deleteQuestion(questionId, userId, userRole) {
        try {
            const question = await Question.findById(questionId);
            if (!question) {
                return { status: httpsCodes.NOT_FOUND, message: "Question not found" };
            }

            if (question.author.toString() !== userId && userRole !== 'admin') {
                return { status: 403, message: "Not authorized to delete this question" };
            }

            if (userRole !== 'admin' && !['draft', 'submitted', 'rejected'].includes(question.status)) {
                return { status: 400, message: "Cannot delete a published question" };
            }

            await Question.deleteOne({ _id: questionId });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Question deleted successfully"
            };
        } catch (error) {
            logger.error(error);
            return { status: httpsCodes.SERVER_ERROR_CODE, message: "Error deleting question" };
        }
    }

    /**
     * Migrate existing industry data to category/subcategory ignore if already migrated
     */
    static async migrateIndustryData() {
        try {
            // Find questions with industry but no category
            // We use lean() and cast to any to access industry even if not in schema
            const questions = await Question.find({
                $or: [
                    { category: { $exists: false } },
                    { category: null }
                ]
            });

            logger.info(`Migrating ${questions.length} questions from industry to category...`);

            let migratedCount = 0;
            for (const question of questions) {
                // Access 'industry' via toObject() or lean() since it might be removed from schema
                const rawDoc = question.toObject({ virtuals: false, transform: false });
                const industry = rawDoc.industry;

                if (industry) {
                    question.category = 'Others';
                    question.subcategory = industry; // Move old industry to subcategory as fallback
                    await question.save();
                    migratedCount++;
                }
            }

            return { status: 200, message: `Migrated ${migratedCount} questions.` };
        } catch (error) {
            logger.error('Migration error:', error);
            return { status: 500, message: 'Migration failed.' };
        }
    }
}

export default QuestionManager;
