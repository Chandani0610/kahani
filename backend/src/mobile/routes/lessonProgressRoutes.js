// src/mobile/routes/lessonProgressRoutes.js
const express = require('express');
const router = express.Router();
const LessonProgressController = require('../controllers/lessonProgressController');

// Get all users' progress (filtered by subscription status, class level, search)
router.get('/', LessonProgressController.getUsersProgress);

// Get overall analytics summary for classes
router.get('/analytics', LessonProgressController.getAnalytics);

// Get curriculum tree with total counts
router.get('/curriculum', LessonProgressController.getCurriculum);

// Get detailed progress for a specific user (Nursery through Class 5)
router.get('/user/:userId', LessonProgressController.getUserDetailedProgress);

// Record lesson progress from mobile app or admin
router.post('/', LessonProgressController.recordProgress);

// Admin: Toggle lesson completion (complete/incomplete)
router.post('/toggle', LessonProgressController.toggleLesson);

module.exports = router;
