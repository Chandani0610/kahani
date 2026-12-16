// backend/src/mobile/controllers/notificationController.js
const NotificationModel = require('../models/NotificationModel');

class NotificationController {
  // GET /api/notifications
  static async getNotifications(req, res, next) {
    try {
      const userId = req.user?.id || null;
      const data = await NotificationModel.getForUser(userId);

      res.status(200).json({
        success: true,
        count: data.notifications.length,
        unread_count: data.unreadCount,
        data: data.notifications,
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/notifications/:id/read
  static async markRead(req, res, next) {
    try {
      const userId = req.user?.id || null;
      const { id } = req.params;

      await NotificationModel.markAsRead(id, userId);

      res.status(200).json({
        success: true,
        message: 'Notification marked as read',
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/notifications/read-all
  static async markAllRead(req, res, next) {
    try {
      const userId = req.user?.id || null;
      await NotificationModel.markAllAsRead(userId);

      res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/notifications/:id
  static async deleteNotification(req, res, next) {
    try {
      const userId = req.user?.id || null;
      const { id } = req.params;

      await NotificationModel.delete(id, userId);

      res.status(200).json({
        success: true,
        message: 'Notification removed',
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/notifications (Admin or internal trigger)
  static async createNotification(req, res, next) {
    try {
      const { user_id, title, message, category, icon, action_route } = req.body;

      if (!title || !message) {
        return res.status(400).json({
          success: false,
          message: 'title and message are required',
        });
      }

      const id = await NotificationModel.create({
        userId: user_id || null,
        title,
        message,
        category: category || 'general',
        icon: icon || 'notifications',
        actionRoute: action_route || null,
      });

      res.status(201).json({
        success: true,
        message: 'Notification created successfully',
        id,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = NotificationController;
