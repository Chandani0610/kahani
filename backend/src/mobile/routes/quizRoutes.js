const express = require('express');
const router = express.Router();
const QuizController = require('../controllers/quizController');

// ==========================================
// Quiz Question Routes
// ==========================================
// Get quiz questions (filtered by ?class_key=class1&subject_key=english)
router.get('/', QuizController.getQuizzes);

// Get single question by ID
router.get('/:id', QuizController.getQuizById);

// Admin: Create question
router.post('/', QuizController.createQuizQuestion);

// Admin: Update question
router.put('/:id', QuizController.updateQuizQuestion);

// Admin: Delete question
router.delete('/:id', QuizController.deleteQuizQuestion);

// ==========================================
// Progress Routes
// ==========================================
// Save student progress from mobile app
router.post('/progress', QuizController.saveProgress);

// Get progress of a specific student
router.get('/progress/user/:userId', QuizController.getUserProgress);

// Admin: Get overall progress analytics
router.get('/progress/summary', QuizController.getProgressSummary);

module.exports = router;
