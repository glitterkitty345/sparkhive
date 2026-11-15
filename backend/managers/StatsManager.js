'use strict'
import Idea from '../models/Idea.js';
import User from '../models/User.js';
import Vote from '../models/Vote.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class StatsManager {

    static async getPlatformStats() {
        try {
            const [totalIdeas, totalCreators, totalUpvotes, weeklyIdeas] = await Promise.all([
                // Count all approved ideas
                Idea.countDocuments({ visibility: 'approved' }),

                // Count distinct authors who have at least one approved idea
                Idea.distinct('author', { visibility: 'approved' }).then(authors => authors.length),

                // Count all votes (each vote doc = 1 upvote)
                Vote.countDocuments(),

                // Count ideas created in the last 7 days (approved)
                Idea.countDocuments({
                    visibility: 'approved',
                    createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
                })
            ]);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: 'Platform stats fetched successfully',
                data: {
                    totalIdeas,
                    totalCreators,
                    totalUpvotes,
                    weeklyIdeas
                }
            };
        } catch (error) {
            logger.error('Error fetching platform stats:', error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: 'Error fetching platform stats'
            };
        }
    }
}

export default StatsManager;
