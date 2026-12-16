const QuizModel = require('../models/QuizModel');

class QuizController {
  // ==========================================
  // Quiz Questions
  // ==========================================
  static async getQuizzes(req, res, next) {
    try {
      const { class_key, subject_key, level, all } = req.query;
      let questions;
      if (all === 'true') {
        questions = await QuizModel.getAllQuestions({ class_key, subject_key });
      } else {
        questions = await QuizModel.getQuestions(class_key, subject_key, level);
      }
      res.status(200).json({
        success: true,
        count: questions.length,
        data: questions,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getQuizById(req, res, next) {
    try {
      const { id } = req.params;
      const question = await QuizModel.getQuestionById(id);
      if (!question) {
        return res.status(404).json({
          success: false,
          message: 'Question not found',
        });
      }
      res.status(200).json({
        success: true,
        data: question,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createQuizQuestion(req, res, next) {
    try {
      const class_key = req.body.class_key || 'nursery';
      const subject_key = req.body.subject_key || 'quiz';
      const question = req.body.question || req.body.question_text;
      const options = req.body.options || (req.body.option_a ? [req.body.option_a, req.body.option_b, req.body.option_c, req.body.option_d] : null);

      if (!question || !options) {
        return res.status(400).json({
          success: false,
          message: 'question and options (or option_a..d) are required',
        });
      }

      const id = await QuizModel.createQuestion({
        ...req.body,
        class_key,
        subject_key,
        question,
        options,
      });
      const newQuestion = await QuizModel.getQuestionById(id);

      res.status(201).json({
        success: true,
        message: 'Question created successfully',
        data: newQuestion,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateQuizQuestion(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await QuizModel.updateQuestion(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Question updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteQuizQuestion(req, res, next) {
    try {
      const { id } = req.params;
      await QuizModel.deleteQuestion(id);
      res.status(200).json({
        success: true,
        message: 'Question deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // Progress
  // ==========================================
  static async saveProgress(req, res, next) {
    try {
      const app_user_id = req.body.app_user_id || req.body.user_id;
      let class_key = req.body.class_key;
      let subject_key = req.body.subject_key;
      const score = Number(req.body.score) || 0;
      const total_questions = Number(req.body.total_questions) || 1;

      if (!app_user_id) {
        return res.status(400).json({
          success: false,
          message: 'app_user_id is required',
        });
      }

      if (!class_key || !subject_key) {
        if (req.body.quiz_id) {
          const q = await QuizModel.getQuestionById(req.body.quiz_id);
          if (q) {
            class_key = class_key || q.class_key;
            subject_key = subject_key || q.subject_key;
          }
        }
      }

      class_key = class_key || 'nursery';
      subject_key = subject_key || 'general';

      const id = await QuizModel.saveProgress({
        app_user_id,
        class_key,
        subject_key,
        score,
        total_questions,
      });

      res.status(201).json({
        success: true,
        message: 'Progress recorded successfully',
        data: { id },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUserProgress(req, res, next) {
    try {
      const { userId } = req.params;
      const progress = await QuizModel.getUserProgress(userId);
      res.status(200).json({
        success: true,
        count: progress.length,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProgressSummary(req, res, next) {
    try {
      const summary = await QuizModel.getProgressSummary();
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = QuizController;
