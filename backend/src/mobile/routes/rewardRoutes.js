// backend/src/mobile/routes/rewardRoutes.js
const express = require('express');
const router = express.Router();
const RewardController = require('../controllers/rewardController');
const { authMiddleware } = require('../../middleware/authMiddleware');

// Get current user coin/gem wallet balance and streak
router.get('/balance', authMiddleware, RewardController.getBalance);

// Claim daily spin wheel rewards
router.post('/claim-spin', authMiddleware, RewardController.claimSpin);

// Add rewards after game/quiz completion
router.post('/add', authMiddleware, RewardController.addRewards);

module.exports = router;
