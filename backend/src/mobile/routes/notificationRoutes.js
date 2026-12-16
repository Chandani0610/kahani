// backend/src/mobile/routes/notificationRoutes.js
const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notificationController');
const { authMiddleware } = require('../../middleware/authMiddleware');

// Get all notifications for current user (includes broadcast notifications)
router.get('/', authMiddleware, NotificationController.getNotifications);

// Mark single notification as read
router.patch('/:id/read', authMiddleware, NotificationController.markRead);

// Mark all notifications as read
router.patch('/read-all', authMiddleware, NotificationController.markAllRead);

// Delete single notification
router.delete('/:id', authMiddleware, NotificationController.deleteNotification);

// Create notification (admin / system)
router.post('/', NotificationController.createNotification);

module.exports = router;
