// backend/src/mobile/controllers/rewardController.js
const RewardModel = require('../models/RewardModel');

class RewardController {
  // GET /api/rewards/balance
  static async getBalance(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const balance = await RewardModel.getOrCreate(userId);
      res.status(200).json({
        success: true,
        data: balance,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/rewards/claim-spin
  static async claimSpin(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { coins, gems } = req.body;
      const result = await RewardModel.claimDailySpin(userId, { coins, gems });

      res.status(200).json({
        success: true,
        message: 'Daily reward claimed successfully! 🎉',
        awarded_coins: result.awardedCoins,
        awarded_gems: result.awardedGems,
        data: result.wallet,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message || 'Could not claim daily spin',
      });
    }
  }

  // POST /api/rewards/add
  static async addRewards(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { coins, gems, badge } = req.body;
      const wallet = await RewardModel.addRewards(userId, { coins, gems, badge });

      res.status(200).json({
        success: true,
        message: 'Rewards added successfully! ⭐',
        data: wallet,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = RewardController;
