'use strict'
import Bookmark from '../models/Bookmark.js';
import Idea from '../models/Idea.js';
import Vote from '../models/Vote.js';
import { httpsCodes } from '../config/constants.js';
import { logger } from '../config/winstonLogger.js';

class BookmarkManager {

    static async toggleBookmark(userId, ideaId) {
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
                    message: "You cannot bookmark your own idea"
                };
            }

            const existingBookmark = await Bookmark.findOne({ user: userId, idea: ideaId });

            if (existingBookmark) {
                // Delete
                await Bookmark.deleteOne({ _id: existingBookmark._id });
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "Bookmark removed",
                    data: { bookmarked: false }
                };
            } else {
                // Create
                await Bookmark.create({ user: userId, idea: ideaId });
                return {
                    status: httpsCodes.SUCCESS_CODE,
                    message: "Bookmark added",
                    data: { bookmarked: true }
                };
            }

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error toggling bookmark"
            };
        }
    }

    static async getUserBookmarks(userId) {
        try {
            const bookmarks = await Bookmark.find({ user: userId }).populate({
                path: 'idea',
                populate: { path: 'author', select: 'username imageUrl' }
            });

            // Extract ideas and add stats
            const ideasWithStats = await Promise.all(bookmarks.map(async (b) => {
                if (!b.idea) return null; // Handle case where idea was deleted

                const idea = b.idea;
                const voteCount = await Vote.countDocuments({ idea: idea._id });
                const vote = await Vote.findOne({ idea: idea._id, user: userId });
                const bookmarkCount = await Bookmark.countDocuments({ idea: idea._id });
                // We know it is bookmarked because we are in user bookmarks

                return {
                    ...idea.toObject(),
                    voteCount,
                    hasVoted: !!vote,
                    isBookmarked: true,
                    bookmarks: bookmarkCount
                };
            }));

            // Filter out nulls
            const filteredIdeas = ideasWithStats.filter(i => i !== null);

            return {
                status: httpsCodes.SUCCESS_CODE,
                message: "User bookmarks fetched successfully",
                data: filteredIdeas
            };

        } catch (error) {
            logger.error(error);
            return {
                status: httpsCodes.SERVER_ERROR_CODE,
                message: "Error fetching user bookmarks"
            };
        }
    }
}

export default BookmarkManager;
