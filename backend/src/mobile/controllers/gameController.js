// backend/src/mobile/controllers/gameController.js
const GameModel = require('../models/GameModel');

class GameController {
  // GET /api/games/progress
  static async getProgress(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const progress = await GameModel.getUserProgress(userId);
      res.status(200).json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/games/save-score
  static async saveScore(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { game_key, score, stars, level_unlocked } = req.body;
      if (!game_key) {
        return res.status(400).json({
          success: false,
          message: 'game_key is required (e.g. fruit_catch, balloon_pop, number_train)',
        });
      }

      const updatedProgress = await GameModel.saveScore({
        userId,
        gameKey: game_key,
        score,
        stars,
        levelUnlocked: level_unlocked,
      });

      res.status(200).json({
        success: true,
        message: 'Game score and stars saved successfully',
        data: updatedProgress,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = GameController;
