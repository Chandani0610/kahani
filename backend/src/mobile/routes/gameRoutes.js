// backend/src/mobile/routes/gameRoutes.js
const express = require('express');
const router = express.Router();
const GameController = require('../controllers/gameController');
const { authMiddleware } = require('../../middleware/authMiddleware');

// Get current user mini-games progress, high scores and total stars
router.get('/progress', authMiddleware, GameController.getProgress);

// Save game score, stars, level completion
router.post('/save-score', authMiddleware, GameController.saveScore);

module.exports = router;
