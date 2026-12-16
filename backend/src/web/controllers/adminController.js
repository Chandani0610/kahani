const WebUserModel = require('../models/WebUserModel');
const AppUserModel = require('../../mobile/models/AppUserModel');
const SubscriptionModel = require('../../mobile/models/SubscriptionModel');
const LessonProgressModel = require('../../mobile/models/LessonProgressModel');
const QuizModel = require('../../mobile/models/QuizModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { generateToken } = require('../../utils/jwt');

class AdminController {
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
      }

      const admin = await WebUserModel.findByEmail(email);
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      }

      const match = await bcrypt.compare(password, admin.password);
      if (!match) {
        return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
      }

      const token = generateToken(admin.id, admin.email, admin.role);

      const { password: _, ...adminData } = admin;
      res.status(200).json({
        success: true,
        message: 'Admin login successful',
        data: { user: adminData, token },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getOverviewStats(req, res, next) {
    try {
      const appStats = await AppUserModel.getStats();
      const subStats = await SubscriptionModel.getStats();
      const progressAnalytics = await LessonProgressModel.getProgressAnalytics();
      const quizSummary = await QuizModel.getProgressSummary();

      res.status(200).json({
        success: true,
        data: {
          app_users: appStats,
          subscriptions: subStats,
          lesson_progress: progressAnalytics,
          quiz_summary: quizSummary,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AdminController;
