'use strict'
import Vote from '../models/Vote.js';
import Idea from '../models/Idea.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class VoteManager {

    static async toggleVote(userId, ideaId) {
        try {
            const idea = await Idea.findById(ideaId);
            if (!idea) {
                return {
                    status: httpsCodes.NOT_FOUND_CODE,
                    message: "Idea not found"
                };
            }

            if (idea.author.toString() === userId) {
                return {
                    status: httpsCodes.FORBIDDEN_CODE,
                    message: "You cannot vote for your own idea"
                };
            }

            const existingVote = await Vote.findOne({ user: userId, idea: ideaId });

            if (existingVote) {
                // Delete it (Unvote)
                await Vote.deleteOne({ _id: existingVote._id });
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "Vote removed",
                    data: { voted: false }
                };
            } else {
                // Create it (Vote)
                await Vote.create({ user: userId, idea: ideaId });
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

export default VoteManager;
