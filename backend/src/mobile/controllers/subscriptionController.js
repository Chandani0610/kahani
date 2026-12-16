// src/mobile/controllers/subscriptionController.js
const SubscriptionModel = require('../models/SubscriptionModel');

class SubscriptionController {
  // Get all subscriptions with filters (status, plan_id, class_level, search)
  static async getSubscriptions(req, res, next) {
    try {
      const { status, plan_id, class_level, class_id, search } = req.query;
      const subscriptions = await SubscriptionModel.getAll({ status, plan_id, class_level, class_id, search });
      const stats = await SubscriptionModel.getStats();

      res.status(200).json({
        success: true,
        count: subscriptions.length,
        stats,
        data: subscriptions,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get subscription stats
  static async getStats(req, res, next) {
    try {
      const stats = await SubscriptionModel.getStats();
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get available plans (optionally filtered by class_id)
  static async getPlans(req, res, next) {
    try {
      const classId = req.query.class_id ? Number(req.query.class_id) : null;
      const plans = await SubscriptionModel.getPlans(classId);
      res.status(200).json({
        success: true,
        count: plans.length,
        data: plans,
      });
    } catch (error) {
      next(error);
    }
  }

  // Section 21: GET /api/my-subscriptions (Protected, uses req.user.id)
  static async getMySubscriptions(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const subscriptions = await SubscriptionModel.getUserSubscriptions(userId);
      res.status(200).json({
        success: true,
        count: subscriptions.length,
        subscriptions,
      });
    } catch (error) {
      next(error);
    }
  }

  // Section 22: GET /api/my-content (Protected, uses req.user.id)
  static async getMyContent(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const classes = await SubscriptionModel.getMyContent(userId);
      res.status(200).json({
        success: true,
        count: classes.length,
        classes,
      });
    } catch (error) {
      next(error);
    }
  }

  // Section 26 & 29: POST /api/subscriptions/purchase (Mobile Purchase with Transaction)
  static async purchaseSubscription(req, res, next) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { class_id, plan_id, payment_method, payment_details } = req.body;

      if (!class_id || !plan_id) {
        return res.status(400).json({
          success: false,
          message: 'class_id and plan_id are required for subscription purchase',
        });
      }

      const result = await SubscriptionModel.purchaseSubscriptionWithPayment({
        userId,
        classId: Number(class_id),
        planId: Number(plan_id),
        paymentMethod: payment_method || 'UPI',
        paymentDetails: payment_details || null,
        ip: req.ip,
      });

      res.status(201).json({
        success: true,
        message: 'Subscription purchased and activated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get single subscription by ID
  static async getSubscriptionById(req, res, next) {
    try {
      const { id } = req.params;
      const sub = await SubscriptionModel.findById(id);
      if (!sub) {
        return res.status(404).json({
          success: false,
          message: 'Subscription not found',
        });
      }
      res.status(200).json({
        success: true,
        data: sub,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get subscriptions for a specific user (Admin / internal)
  static async getUserSubscriptions(req, res, next) {
    try {
      const { userId } = req.params;
      const subs = await SubscriptionModel.findByUserId(userId);
      res.status(200).json({
        success: true,
        count: subs.length,
        data: subs,
      });
    } catch (error) {
      next(error);
    }
  }

  // Create/Assign new subscription (Admin)
  static async createSubscription(req, res, next) {
    try {
      const { user_id, plan_id, class_id } = req.body;
      if (!user_id || !plan_id) {
        return res.status(400).json({
          success: false,
          message: 'user_id and plan_id are required',
        });
      }

      const id = await SubscriptionModel.create(req.body);
      const newSub = await SubscriptionModel.findById(id);

      res.status(201).json({
        success: true,
        message: 'Subscription created successfully',
        data: newSub,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update subscription (status, dates, plan, notes)
  static async updateSubscription(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await SubscriptionModel.update(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Subscription updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Extend subscription
  static async extendSubscription(req, res, next) {
    try {
      const { id } = req.params;
      const { days = 30 } = req.body;
      const updated = await SubscriptionModel.extendSubscription(id, days);
      res.status(200).json({
        success: true,
        message: `Subscription extended by ${days} days`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // Cancel or Delete subscription
  static async deleteSubscription(req, res, next) {
    try {
      const { id } = req.params;
      await SubscriptionModel.delete(id);
      res.status(200).json({
        success: true,
        message: 'Subscription removed successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SubscriptionController;
