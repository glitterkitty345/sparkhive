'use strict'
import Idea from '../models/Idea.js';
import Vote from '../models/Vote.js';
import Bookmark from '../models/Bookmark.js';
import Settings from '../models/Settings.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class IdeaManager {

    static async createIdea(userId, data) {
        try {
            // Check daily limit
            const settings = await Settings.getSettings();
            const startOfDay = new Date();
            startOfDay.setHours(0, 0, 0, 0);
            
            const todayCount = await Idea.countDocuments({
                author: userId,
                createdAt: { $gte: startOfDay }
            });

            if (todayCount >= settings.maxIdeasPerUserPerDay) {
                return {
                    status: httpsCodes.FEATURE_BLOCKED_CODE || 403, // Use 403 or specific blocked code
                    message: `Daily submission limit reached (${settings.maxIdeasPerUserPerDay} ideas/day)`
                };
            }

            const idea = await Idea.create({
                ...data,
                author: userId,
                visibility: 'pending' // Default visibility
            });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Idea created successfully",
                data: idea
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error creating idea"
            };
        }
    }

    static async getTopIdeas(limit = 3, userId) {
        try {
            // Fetch global settings for spotlight
            const settings = await Settings.findOne(); // Use direct findOne as we need the raw doc or just use getSettings if available (it is static)
            // Actually Settings.getSettings() is available
            const globalSettings = await Settings.getSettings();
            
            let ideas = [];
            const spotlight = globalSettings.homepageSpotlight;

            // Determine effective limit: Admin settings take precedence over query param if set
            let effectiveLimit = limit;
            if (spotlight && spotlight.limit) {
                effectiveLimit = spotlight.limit;
            }

            if (spotlight && spotlight.activeMode === 'manual' && spotlight.manualIdeaIds && spotlight.manualIdeaIds.length > 0) {
                 // Manual Mode
                 ideas = await Idea.find({ 
                     _id: { $in: spotlight.manualIdeaIds },
                     visibility: 'approved' 
                 }).populate('author', 'username imageUrl');

                 // Maintain the order of manualIdeaIds
                 ideas.sort((a, b) => {
                     return spotlight.manualIdeaIds.indexOf(a._id) - spotlight.manualIdeaIds.indexOf(b._id);
                 });
                 
                 // Apply effective limit
                 if (effectiveLimit) {
                     ideas = ideas.slice(0, effectiveLimit);
                 }

            } else {
                // Auto Mode (Default)
                // Use effective limit
                
                ideas = await Idea.find({ visibility: 'approved' })
                    .populate('author', 'username imageUrl');

                // We need to calculate votes before sorting for "Auto" mode
            }

            const ideasWithStats = await Promise.all(ideas.map(async (idea) => {
                const voteCount = await Vote.countDocuments({ idea: idea._id });
                let hasVoted = false;
                let isBookmarked = false;

                if (userId) {
                    const vote = await Vote.findOne({ idea: idea._id, user: userId });
                    hasVoted = !!vote;
                    const bookmark = await Bookmark.findOne({ idea: idea._id, user: userId });
                    isBookmarked = !!bookmark;
                }

                return {
                    ...idea.toObject(),
                    voteCount,
                    hasVoted,
                    isBookmarked,
                    bookmarks: await Bookmark.countDocuments({ idea: idea._id })
                };
            }));

            let sorted = ideasWithStats;

            // correct: Only sort by votes if we are in AUTO mode. 
            // If manual, we already sorted by manual order (or just kept them).
            if (!spotlight || spotlight.activeMode !== 'manual') {
                 sorted = ideasWithStats.sort((a, b) => (b.voteCount ?? 0) - (a.voteCount ?? 0)).slice(0, effectiveLimit);
            }

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Top ideas fetched successfully",
                data: sorted
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching top ideas"
            };
        }
    }

    static async getAllIdeas(query, userId) {
        try {
            const filter = {
                visibility: 'approved' 
            };

            const sort = { createdAt: -1 }; // Newest first

            const ideas = await Idea.find(filter)
                .sort(sort)
                .populate('author', 'username imageUrl');

            // Requirement: "Perf: Should return voteCount"
            // Also: "Auth Check: If user is logged in, response must include hasVoted: true/false and isBookmarked: true/false"

            const ideasWithStats = await Promise.all(ideas.map(async (idea) => {
                const voteCount = await Vote.countDocuments({ idea: idea._id });
                let hasVoted = false;
                let isBookmarked = false;

                if (userId) {
                    const vote = await Vote.findOne({ idea: idea._id, user: userId });
                    hasVoted = !!vote;
                    const bookmark = await Bookmark.findOne({ idea: idea._id, user: userId });
                    isBookmarked = !!bookmark;
                }

                return {
                    ...idea.toObject(),
                    voteCount,
                    hasVoted,
                    isBookmarked,
                    bookmarks: await Bookmark.countDocuments({ idea: idea._id })
                };
            }));

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Ideas fetched successfully",
                data: ideasWithStats
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching ideas"
            };
        }
    }

    static async getIdeaById(id, userId) {
        try {
            const idea = await Idea.findById(id).populate('author', 'username imageUrl');
            if (!idea) {
                return {
                    status: httpsCodes.NOT_FOUND_CODE,
                    message: "Idea not found"
                };
            }

            // AI Content Logic: "Display: Show hypothesis (AI) only if it exists."
            // Handled automatically as we return the object.

            const voteCount = await Vote.countDocuments({ idea: idea._id });
            let hasVoted = false;
            let isBookmarked = false;

            if (userId) {
                const vote = await Vote.findOne({ idea: idea._id, user: userId });
                hasVoted = !!vote;
                const bookmark = await Bookmark.findOne({ idea: idea._id, user: userId });
                isBookmarked = !!bookmark;
            }

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Idea fetched successfully",
                data: {
                    ...idea.toObject(),
                    voteCount,
                    hasVoted,
                    isBookmarked,
                    bookmarks: await Bookmark.countDocuments({ idea: idea._id })
                }
            };

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching idea"
            };
        }
    }

    static async getUserIdeas(userId) {
        try {
            const ideas = await Idea.find({ author: userId })
                .sort({ createdAt: -1 })
                .populate('author', 'username imageUrl');

            const ideasWithStats = await Promise.all(ideas.map(async (idea) => {
                const voteCount = await Vote.countDocuments({ idea: idea._id });
                const bookmarkCount = await Bookmark.countDocuments({ idea: idea._id });
                // Since it's user's own idea, hasVoted/isBookmarked might be relevant too
                const vote = await Vote.findOne({ idea: idea._id, user: userId });
                const bookmark = await Bookmark.findOne({ idea: idea._id, user: userId });

                return {
                    ...idea.toObject(),
                    voteCount,
                    hasVoted: !!vote,
                    isBookmarked: !!bookmark,
                    bookmarks: bookmarkCount
                }
            }));

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "User ideas fetched successfully",
                data: ideasWithStats
            };
        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching user ideas"
            };
        }
    }

    static async updateIdea(id, userId, data) {
        try {
            const idea = await Idea.findById(id);
            if (!idea) {
                return {
                    status: httpsCodes.NOT_FOUND_CODE,
                    message: "Idea not found"
                };
            }

            if (idea.author.toString() !== userId) {
                return {
                    status: httpsCodes.FORBIDDEN_CODE,
                    message: "You are not authorized to edit this idea"
                };
            }

            // Ensure author field cannot be changed
            delete data.author;

            const updatedIdea = await Idea.findByIdAndUpdate(id, data, { new: true });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Idea updated successfully",
                data: updatedIdea
            };

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error updating idea"
            };
        }
    }

    static async deleteIdea(id, userId) {
        try {
            const idea = await Idea.findById(id);
            if (!idea) {
                return {
                    status: httpsCodes.NOT_FOUND_CODE,
                    message: "Idea not found"
                };
            }

            if (idea.author.toString() !== userId) {
                return {
                    status: httpsCodes.FORBIDDEN_CODE,
                    message: "You are not authorized to delete this idea"
                };
            }

            await Idea.deleteOne({ _id: id });
            // Cleanup related votes and bookmarks??
            // Ideally yes, but not explicitly requested. 
            // Good practice:
            await Vote.deleteMany({ idea: id });
            await Bookmark.deleteMany({ idea: id });

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "Idea deleted successfully"
            };

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error deleting idea"
            };
        }
    }

    static async refineIdea(id, userId) {
        try {
            const idea = await Idea.findById(id);
            if (!idea) {
                return { status: httpsCodes.NOT_FOUND_CODE, message: "Idea not found" };
            }

            if (idea.author.toString() !== userId) {
                return { status: httpsCodes.FORBIDDEN_CODE, message: "Unauthorized" };
            }

            if (idea.aiStatus === 'completed') {
                return {
                    status: httpsCodes.BAD_REQUEST_CODE,
                    message: "Idea already refined"
                };
            }

            if (!idea.raw_submission) {
                return { status: httpsCodes.BAD_REQUEST_CODE, message: "Raw submission required for refinement" };
            }

            // Set pending status
            idea.aiStatus = 'pending';
            await idea.save();

            try {
                // Synchronous await for AI
                const updatedIdea = await this.processAiRefinement(idea);
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "AI refinement completed",
                    data: updatedIdea
                };
            } catch (aiError) {
                console.error("AI Refinement Error:", aiError);
                idea.aiStatus = 'failed';
                await idea.save();
                return {
                    status: httpsCodes.SERVER_ERROR_CODE,
                    message: "AI refinement failed. Please try again later."
                };
            }

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error starting refinement"
            };
        }
    }

    static async processAiRefinement(idea) {
        try {
            const OpenAI = (await import('openai')).default;
            const openai = new OpenAI({
                apiKey: process.env.OPENAI_API_KEY
            });

            const prompt = `
            Analyze and refine the following idea:
            "${idea.raw_submission}"
            
            Return ONLY a valid JSON object with these 3 keys:
            1. "hypothesis": A clearer, more structured hypothesis of the idea.
            2. "oneLiner": A short, catchy summary (1 sentence).
            3. "plausibility": A brief assessment of its scientific or logical feasibility (1-2 sentences).
            
            Do not include any markdown formatting like \`\`\`json. Just the raw JSON string.
            `;

            const completion = await openai.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                // model: "gpt-3.5-turbo",
                model: "gpt-4o",
            });

            const content = completion.choices[0].message.content.trim();

            // Clean up potentially dirty JSON (e.g. if model ignores "no markdown" rule)
            const jsonString = content.replace(/^```json/, '').replace(/```$/, '');

            const analysis = JSON.parse(jsonString);

            // Update idea
            const updatedIdea = await Idea.findByIdAndUpdate(idea._id, {
                aiAnalysis: {
                    hypothesis: analysis.hypothesis,
                    oneLiner: analysis.oneLiner,
                    plausibility: analysis.plausibility
                },
                hypothesis: analysis.hypothesis, // Fallback/Legacy support if needed or to show as main hypothesis
                aiStatus: 'completed'
            }, { new: true });

            return updatedIdea;

        } catch (error) {
            throw error;
        }
    }
}

export default IdeaManager;
