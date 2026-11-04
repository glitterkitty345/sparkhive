'use-strict'
import { generateJWTToken, verifyHashParams, convertToHash } from '../utils/helpers.js';
import { logger } from '../config/winstonLogger.js';
import { httpsCodes } from '../config/constants.js';
import User from '../models/User.js';

class AuthManager {
  /**
 * Authenticate user and return { status, message, token, user }
 * @param {{email: string, password: string}} reqObj
 */
  static async authenticateUser(reqObj) {

    try {
      const { email, password } = reqObj;
      const lookup = { email: String(email).toLowerCase().trim() };

      const user = await User.findOne(lookup).select('+password +role +approvalStatus'); // returns a Mongoose doc
      if (!user || !user.password) {
        return { status: httpsCodes.UNAUTHORIZE_CODE, message: 'Invalid credentials' };
      }

      // 3) Verify password with argon2
      const ok = await verifyHashParams(user.password, password);
      if (!ok) {
        return { status: httpsCodes.UNAUTHORIZE_CODE, message: 'Invalid credentials' };
      }

      // 4) Check approval status
      if (user.approvalStatus === 'pending') {
          return { status: httpsCodes.UNAUTHORIZE_CODE, message: 'Your account is pending admin approval' };
      }
      if (user.approvalStatus === 'denied') {
          return { status: httpsCodes.UNAUTHORIZE_CODE, message: 'Your account has been denied by an admin' };
      }



      const payload = { 
          id: user._id.toString(),
          role: user.role,
          approvalStatus: user.approvalStatus
      };
      const token = generateJWTToken(payload);
      (logger?.info || console.log)(`User ${user.email} authenticated`);
      return {
        status: httpsCodes.SUCCESS_CODE,
        message: 'Logged in',
        token,
        user: user
      };
    }
    catch (error) {
      (logger?.error || console.error)(error);
      console.error(error);
      return { status: httpsCodes.SERVER_ERROR_CODE, message: 'Internal Server Error' };
    }
  }
}
export default AuthManager;