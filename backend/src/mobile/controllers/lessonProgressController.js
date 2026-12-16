// src/mobile/controllers/lessonProgressController.js
const LessonProgressModel = require('../models/LessonProgressModel');

class LessonProgressController {
  // Get all users (subscribers by default) with progress metrics
  static async getUsersProgress(req, res, next) {
    try {
      const { status, class_level, subscription_only, search } = req.query;
      const users = await LessonProgressModel.getAllUsersProgress({
        status,
        class_level,
        subscription_only,
        search,
      });
      const analytics = await LessonProgressModel.getProgressAnalytics();

      res.status(200).json({
        success: true,
        count: users.length,
        analytics,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get detailed progress breakdown for a single user (Nursery through Class 5)
  static async getUserDetailedProgress(req, res, next) {
    try {
      const { userId } = req.params;
      const progress = await LessonProgressModel.getUserDetailedProgress(userId);

      if (!progress) {
        return res.status(404).json({
          success: false,
          message: 'Student progress record not found',
        });
      }

      res.status(200).json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  // Record lesson progress from mobile app or admin
  static async recordProgress(req, res, next) {
    try {
      const user_id = req.body.user_id || req.user?.id;
      const { class_key, subject_key, lesson_title, lesson_id, status, score } = req.body;

      if (!user_id || !class_key || !subject_key || !lesson_title) {
        return res.status(400).json({
          success: false,
          message: 'user_id, class_key, subject_key, and lesson_title are required',
        });
      }

      const id = await LessonProgressModel.recordProgress({
        user_id,
        class_key: class_key.toLowerCase(),
        subject_key: subject_key.toLowerCase(),
        lesson_title,
        lesson_id,
        status: status || 'completed',
        score: score !== undefined ? score : 100,
      });

      res.status(201).json({
        success: true,
        message: 'Lesson completion recorded successfully',
        data: { id },
      });
    } catch (error) {
      next(error);
    }
  }

  // Toggle lesson complete / incomplete from admin panel
  static async toggleLesson(req, res, next) {
    try {
      const { user_id, class_key, subject_key, lesson_title, mark_complete } = req.body;

      if (!user_id || !class_key || !subject_key || !lesson_title) {
        return res.status(400).json({
          success: false,
          message: 'user_id, class_key, subject_key, and lesson_title are required',
        });
      }

      const isComplete = mark_complete !== false && mark_complete !== 'false';
      await LessonProgressModel.toggleLesson(
        user_id,
        class_key.toLowerCase(),
        subject_key.toLowerCase(),
        lesson_title,
        isComplete
      );

      res.status(200).json({
        success: true,
        message: isComplete ? 'Lesson marked as completed' : 'Lesson marked as incomplete',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get overall analytics summary for classes
  static async getAnalytics(req, res, next) {
    try {
      const analytics = await LessonProgressModel.getProgressAnalytics();
      res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get full curriculum definitions
  static async getCurriculum(req, res, next) {
    try {
      const curriculum = LessonProgressModel.getCurriculumDefinition();
      const totals = LessonProgressModel.getClassTotalLessons();
      res.status(200).json({
        success: true,
        totals,
        data: curriculum,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = LessonProgressController;
