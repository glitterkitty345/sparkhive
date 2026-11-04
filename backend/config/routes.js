'use strict';
import authController from '../controller/AuthController.js';
import userController from '../controller/UserController.js';
import ideaController from '../controller/IdeaController.js';
import voteController from '../controller/VoteController.js';
import bookmarkController from '../controller/BookmarkController.js';
import adminController from '../controller/AdminController.js';
import statsController from '../controller/StatsController.js';
import questionController from '../controller/QuestionController.js';
import solutionController from '../controller/SolutionController.js';
import uploadController from '../controller/UploadController.js';
import Base from '../middlewares/Base.js';

export default (app) => {
    app.use('/auth', authController);
    app.use('/user', userController);
    app.use('/ideas', ideaController);
    app.use('/ideas', voteController);
    app.use('/ideas', bookmarkController);
    app.use('/admin', Base.authenticateAdmin, adminController);
    app.use('/stats', statsController);
    app.use('/questions-fund', questionController);
    app.use('/questions-fund', solutionController);
    app.use('/upload', uploadController);
};
