'use strict'
import Solution from '../models/Solution.js';
import SolutionVote from '../models/SolutionVote.js';
import Question from '../models/Question.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class SolutionManager {

    /**
     * Get solutions for a question
     */
    static async getSolutions(questionId, query, userId = null) {
        try {
            const { page = 1, limit = 20, sort = 'top' } = query;

            let sortOption = {};
            if (sort === 'top') {
                sortOption = { pinned: -1, voteCount: -1, createdAt: -1 };
            } else if (sort === 'newest') {
                sortOption = { pinned: -1, createdAt: -1 };
            } else {
                sortOption = { pinned: -1, voteCount: -1, createdAt: -1 };
            }

            const solutions = await Solution.find({ question: questionId })
                .populate('author', 'username imageUrl')
                .sort(sortOption)
                .skip((page - 1) * limit)
                .limit(parseInt(limit));

            // Mask anonymous authors
            const processedSolutions = await Promise.all(
                solutions.map(async (s) => {
                    const sol = s.toObject();
                    if (sol.anonymous) {
                        sol.author = { username: 'Anonymous Contributor', imageUrl: null };
                    }

                    // Check if current user has voted on this solution
                    if (userId) {
                        const existingVote = await SolutionVote.findOne({ user: userId, solution: sol._id });
                        sol.hasVoted = !!existingVote;
                    } else {
                        sol.hasVoted = false;
                    }

                    return sol;
                })
            );

            const total = await Solution.countDocuments({ question: questionId });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Solutions fetched successfully",
                data: processedSolutions,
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
                message: "Error fetching solutions"
            };
        }
    }

    /**
     * Submit a hypothesis/solution
     */
    static async createSolution(questionId, userId, data) {
        try {
            const question = await Question.findById(questionId);
            if (!question) {
                return { status: httpsCodes.NOT_FOUND, message: "Question not found" };
            }

            const questionStatus = String(question.status || '').toLowerCase();
            const isClosedByStatus = ['closed', 'archived'].includes(questionStatus);
            const isClosedByDate =
                !!question.closingDate && new Date(question.closingDate).getTime() <= Date.now();

            // If closing date has passed, mark question as closed and block submissions.
            if (isClosedByDate && !isClosedByStatus) {
                question.status = 'closed';
                await question.save();
            }

            if (isClosedByStatus || isClosedByDate) {
                return {
                    status: httpsCodes.BAD_REQUEST,
                    message: "This question is closed and no longer accepting hypotheses"
                };
            }

            const acceptingStatuses = ['published', 'open', 'closing_soon'];
            if (!acceptingStatuses.includes(questionStatus)) {
                return {
                    status: httpsCodes.BAD_REQUEST,
                    message: "This question is not accepting submissions"
                };
            }
            // Prevent question author from submitting hypotheses
            if (question.author.toString() === userId) {
                return { status: httpsCodes.FEATURE_BLOCKED, message: "You cannot submit a hypothesis to your own question" };
            }
            // Prevent duplicate submissions by the same user
            const existingSolution = await Solution.findOne({ question: questionId, author: userId });
            if (existingSolution) {
                return {
                    status: httpsCodes.BAD_REQUEST,
                    message: "You have already submitted a hypothesis for this question"
                };
            }


            const solution = await Solution.create({
                ...data,
                question: questionId,
                author: userId
            });

            // Increment solution count on question
            await Question.findByIdAndUpdate(questionId, { $inc: { solutionCount: 1 } });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Hypothesis submitted successfully",
                data: solution
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error submitting solution"
            };
        }
    }

    /**
     * Toggle vote on a solution
     */
    static async toggleVote(solutionId, userId) {
        try {
            const solution = await Solution.findById(solutionId);
            if (!solution) {
                return { status: httpsCodes.NOT_FOUND, message: "Solution not found" };
            }

            // Don't allow voting on own solution (unless anonymous)
            if (!solution.anonymous && solution.author.toString() === userId) {
                return { status: 403, message: "You cannot vote on your own hypothesis" };
            }

            // Also don't allow voting if the user is the author of the question
            const question = await Question.findById(solution.question);
            if (question && question.author.toString() === userId) {
                return { status: httpsCodes.FEATURE_BLOCKED, message: "You cannot vote on hypotheses for your own question" };
            }

            const existingVote = await SolutionVote.findOne({ user: userId, solution: solutionId });

            if (existingVote) {
                await SolutionVote.deleteOne({ _id: existingVote._id });
                await Solution.findByIdAndUpdate(solutionId, { $inc: { voteCount: -1 } });
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "Vote removed",
                    data: { voted: false }
                };
            } else {
                await SolutionVote.create({ user: userId, solution: solutionId });
                await Solution.findByIdAndUpdate(solutionId, { $inc: { voteCount: 1 } });
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "Vote added",
                    data: { voted: true }
                };
            }
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error toggling vote"
            };
        }
    }
}

export default SolutionManager;
