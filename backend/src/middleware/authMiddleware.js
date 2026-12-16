// backend/src/middleware/authMiddleware.js
const { verifyTokenSafe } = require('../utils/jwt');
const UserModel = require('../web/models/User');
const AppUserModel = require('../mobile/models/AppUserModel');
const db = require('../config/db');

/**
 * Resolves the authenticated user record from either app_users (mobile)
 * or users (web/admin) based on the signed JWT payload.
 */
const resolveAuthenticatedUser = async (decoded) => {
  if (!decoded || !decoded.id) return null;

  if (decoded.type === 'app_user') {
    const appUser = await AppUserModel.findById(decoded.id);
    if (!appUser) return null;
    const { password: _, ...cleanAppUser } = appUser;
    return {
      ...cleanAppUser,
      role: cleanAppUser.role || 'app_user',
      userType: 'app_user',
    };
  }

  const webUser = await UserModel.findById(decoded.id);
  if (!webUser) return null;
  return {
    ...webUser,
    userType: 'web_user',
  };
};

/**
 * Authentication Middleware:
 * 1. Reads Authorization header
 * 2. Extracts Bearer token
 * 3. Verifies token signature & expiration
 * 4. Identifies user from database (users or app_users)
 * 5. Sets req.user (and req.userId, req.userRole, req.userType)
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: 'No token provided. Please log in.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: 'Authentication token missing.',
      });
    }

    const verification = verifyTokenSafe(token);

    if (!verification.valid) {
      if (verification.expired) {
        return res.status(401).json({
          success: false,
          code: 'TOKEN_EXPIRED',
          message: 'Session expired. Please login again.',
        });
      }
      return res.status(401).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Invalid token. Please log in again.',
      });
    }

    const decoded = verification.decoded;
    const user = await resolveAuthenticatedUser(decoded);

    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'USER_NOT_FOUND',
        message: 'User not found. Please log in again.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        code: 'ACCOUNT_INACTIVE',
        message: 'Your account is inactive. Contact support.',
      });
    }

    // Attach verified user to request
    req.user = user;
    req.userId = user.id;
    req.userRole = user.role;
    req.userType = user.userType;

    next();
  } catch (error) {
    console.error('Authentication Error:', error);
    return res.status(401).json({
      success: false,
      code: 'AUTH_FAILED',
      message: 'Authentication failed.',
    });
  }
};

/**
 * Optional Authentication Middleware:
 * Inspects Authorization header if present and attaches req.user without rejecting unauthenticated requests.
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    const token = authHeader.split(' ')[1];
    if (!token) return next();

    const verification = verifyTokenSafe(token);
    if (verification.valid) {
      const user = await resolveAuthenticatedUser(verification.decoded);
      if (user && user.status === 'active') {
        req.user = user;
        req.userId = user.id;
        req.userRole = user.role;
        req.userType = user.userType;
      }
    }
    next();
  } catch (_) {
    next();
  }
};

/**
 * Check if a user has an active, non-expired subscription for a given class.
 * Admins/superadmins automatically have full access.
 */
const checkClassAccess = async (userId, classId, userRole) => {
  if (userRole === 'admin' || userRole === 'superadmin') return true;
  if (!classId) return true;
  if (!userId) return false;

  const [rows] = await db.promise().query(`
    SELECT 1 FROM subscriptions
    WHERE user_id = ? 
      AND class_id = ?
      AND status = 'active'
      AND start_date <= NOW()
      AND end_date >= NOW()
    LIMIT 1
  `, [userId, classId]);

  return rows.length > 0;
};

/**
 * Role-based authorization
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        code: 'UNAUTHORIZED',
        message: 'Please log in first',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'You do not have permission to access this resource',
      });
    }

    next();
  };
};

module.exports = {
  authMiddleware,
  verifyTokenMiddleware: authMiddleware,
  optionalAuth,
  checkClassAccess,
  authorize,
  isSuperAdmin: authorize('superadmin'),
  isAdmin: authorize('admin', 'superadmin'),
  isAuthenticated: authMiddleware,
};
