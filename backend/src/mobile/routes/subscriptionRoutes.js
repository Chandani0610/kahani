// src/mobile/routes/subscriptionRoutes.js
const express = require('express');
const router = express.Router();
const SubscriptionController = require('../controllers/subscriptionController');
const { authMiddleware } = require('../../middleware/authMiddleware');

// Get all subscriptions with filters (status, plan_id, class_level, search)
router.get('/', SubscriptionController.getSubscriptions);

// Get subscription stats overview
router.get('/stats', SubscriptionController.getStats);

// Get available subscription plans (supports ?class_id=...)
router.get('/plans', SubscriptionController.getPlans);

// Section 21: Get current user's subscriptions (protected)
router.get('/my-subscriptions', authMiddleware, SubscriptionController.getMySubscriptions);

// Section 22: Get current user's authorized content (protected)
router.get('/my-content', authMiddleware, SubscriptionController.getMyContent);

// Section 26 & 29: Mobile App Subscription Purchase & Payment verification
router.post('/purchase', authMiddleware, SubscriptionController.purchaseSubscription);

// Get user specific subscriptions (admin / internal)
router.get('/user/:userId', SubscriptionController.getUserSubscriptions);

// Get single subscription
router.get('/:id', SubscriptionController.getSubscriptionById);

// Create new subscription (admin)
router.post('/', SubscriptionController.createSubscription);

// Update subscription (admin)
router.put('/:id', SubscriptionController.updateSubscription);

// Extend subscription by days (admin)
router.post('/:id/extend', SubscriptionController.extendSubscription);

// Delete / Cancel subscription (admin)
router.delete('/:id', SubscriptionController.deleteSubscription);

module.exports = router;
