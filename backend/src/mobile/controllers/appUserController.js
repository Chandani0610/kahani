const AppUserModel = require('../models/AppUserModel');
const UserModel = require('../../web/models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { generateAppUserToken } = require('../../utils/jwt');

class AppUserController {
  // ==========================================
  // Admin Endpoints for App Users
  // ==========================================
  static async getAppUsers(req, res, next) {
    try {
      const { status, class_level, search } = req.query;
      const users = await AppUserModel.getAll({ status, class_level, search });
      const stats = await AppUserModel.getStats();

      res.status(200).json({
        success: true,
        count: users.length,
        stats,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAppUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await AppUserModel.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'App user not found',
        });
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createAppUser(req, res, next) {
    try {
      const studentName = req.body.name || req.body.student_name;
      const { phone, email, password, class_level, parent_name, parent_phone, age } = req.body;

      if (!studentName || !studentName.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Student name is required',
        });
      }

      const identifier = phone || email;
      if (identifier) {
        const existing = await AppUserModel.findByPhoneOrEmail(identifier);
        if (existing) {
          return res.status(409).json({
            success: false,
            message: 'A student with this phone or email already exists',
          });
        }
      }

      const id = await AppUserModel.create({
        name: studentName.trim(),
        phone: phone || null,
        email: email || null,
        password: password || '123456',
        class_level: class_level || 'nursery',
        parent_name: parent_name || null,
        parent_phone: parent_phone || null,
        age: age || 4,
      });

      const user = await AppUserModel.findById(id);

      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAppUser(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await AppUserModel.update(id, req.body);
      res.status(200).json({
        success: true,
        message: 'App user updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!['active', 'inactive', 'banned'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status. Choose active, inactive, or banned',
        });
      }

      const updated = await AppUserModel.updateStatus(id, status);
      res.status(200).json({
        success: true,
        message: `App user marked as ${status}`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAppUser(req, res, next) {
    try {
      const { id } = req.params;
      await AppUserModel.delete(id);
      res.status(200).json({
        success: true,
        message: 'App user deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // Mobile App Client Endpoints (Auth)
  // ==========================================
  static async register(req, res, next) {
    try {
      const studentName = req.body.name || req.body.student_name;
      const { phone, email, password, class_level, parent_name, parent_phone, age, avatar } = req.body;

      if (!studentName || !studentName.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Student name is required',
        });
      }

      if (!password || String(password).trim().length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password is required and must be at least 6 characters long',
        });
      }

      if (!phone && !email) {
        return res.status(400).json({
          success: false,
          message: 'Please provide either a mobile number or email address',
        });
      }

      if (phone) {
        const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
        if (cleanPhone.length < 10) {
          return res.status(400).json({
            success: false,
            message: 'Please enter a valid 10-digit mobile number',
          });
        }
        const existingPhone = await AppUserModel.findByPhoneOrEmail(cleanPhone);
        if (existingPhone) {
          return res.status(409).json({
            success: false,
            message: 'A student account with this mobile number already exists. Please log in.',
          });
        }
      }

      if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          return res.status(400).json({
            success: false,
            message: 'Please provide a valid email address',
          });
        }
        const existingEmail = await AppUserModel.findByPhoneOrEmail(email);
        if (existingEmail) {
          return res.status(409).json({
            success: false,
            message: 'A student account with this email already exists. Please log in.',
          });
        }
      }

      const id = await AppUserModel.create({
        name: studentName.trim(),
        phone: phone ? String(phone).replace(/\D/g, '').slice(-10) : null,
        email: email ? String(email).trim().toLowerCase() : null,
        password: String(password).trim(),
        class_level: class_level || 'nursery',
        parent_name: parent_name ? parent_name.trim() : null,
        parent_phone: parent_phone ? String(parent_phone).replace(/\D/g, '').slice(-10) : null,
        age: age || 4,
        avatar: avatar || '🐼',
      });

      const user = await AppUserModel.findById(id);

      const token = generateAppUserToken(user);

      // Record successful registration log & session
      UserModel.logLogin({
        userId: user.id,
        email: user.email || phone,
        platform: 'app',
        status: 'success',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });
      UserModel.createSession({
        userId: user.id,
        token,
        platform: 'app',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });

      const { password: _, ...cleanUser } = user;

      res.status(201).json({
        success: true,
        message: 'Student profile registered successfully',
        token,
        user: cleanUser,
        data: {
          user: cleanUser,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { identifier, phone, email, password } = req.body;
      const targetId = identifier || phone || email;
      if (!targetId || !String(targetId).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Mobile number or email is required',
        });
      }

      if (!password || !String(password).trim()) {
        return res.status(400).json({
          success: false,
          message: 'Password is required',
        });
      }

      const user = await AppUserModel.findByPhoneOrEmail(targetId);
      if (!user) {
        UserModel.logLogin({
          email: targetId,
          platform: 'app',
          status: 'failed',
          failureReason: 'Student account not found',
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
        return res.status(404).json({
          success: false,
          message: 'No student account found with this mobile number or email. Please register.',
        });
      }

      if (user.status !== 'active') {
        UserModel.logLogin({
          userId: user.id,
          email: user.email || targetId,
          platform: 'app',
          status: 'failed',
          failureReason: `Account status is ${user.status}`,
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
        return res.status(403).json({
          success: false,
          message: `Your account is ${user.status}. Please contact support.`,
        });
      }

      const cleanPassword = String(password).trim();

      if (!user.password) {
        // Auto-set initial password if account was created without one
        const hashedPassword = await bcrypt.hash(cleanPassword, 10);
        await AppUserModel.updatePassword(user.id, hashedPassword);
        user.password = hashedPassword;
      }

      let match = await bcrypt.compare(cleanPassword, user.password);
      if (!match) {
        // Try comparing lowercased password in case of mobile auto-capitalization
        match = await bcrypt.compare(cleanPassword.toLowerCase(), user.password);
      }

      if (!match) {
        UserModel.logLogin({
          userId: user.id,
          email: user.email || targetId,
          platform: 'app',
          status: 'failed',
          failureReason: 'Incorrect password',
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
        return res.status(401).json({
          success: false,
          message: 'Incorrect password. Please check your password and try again.',
        });
      }

      await AppUserModel.updateLastLogin(user.id);

      const token = generateAppUserToken(user);

      // Record successful app login & session
      UserModel.logLogin({
        userId: user.id,
        email: user.email || targetId,
        platform: 'app',
        status: 'success',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });
      UserModel.createSession({
        userId: user.id,
        token,
        platform: 'app',
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });

      const { password: _, ...cleanUser } = user;

      res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: cleanUser,
        data: {
          user: cleanUser,
          token,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // Client Authenticated Profile & Avatar
  // ==========================================
  static async getProfile(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const user = await AppUserModel.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          code: 'NOT_FOUND',
          message: 'Student profile not found',
        });
      }

      const { password: _, ...cleanUser } = user;
      res.status(200).json({
        success: true,
        data: cleanUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { name, avatar, class_level, age, parent_name, parent_phone, stars_earned } = req.body;
      const updated = await AppUserModel.update(userId, {
        name: name ? String(name).trim() : undefined,
        avatar,
        class_level,
        age: age ? Number(age) : undefined,
        parent_name,
        parent_phone,
        stars_earned: stars_earned !== undefined ? Number(stars_earned) : undefined,
      });

      const { password: _, ...cleanUser } = updated || {};
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: cleanUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async uploadAvatar(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file uploaded',
        });
      }

      const avatarUrl = '/uploads/avatars/' + req.file.filename;
      await AppUserModel.update(userId, { avatar: avatarUrl });

      res.status(200).json({
        success: true,
        message: 'Avatar uploaded successfully',
        avatar: avatarUrl,
      });
    } catch (error) {
      next(error);
    }
  }
}
module.exports = AppUserController;
