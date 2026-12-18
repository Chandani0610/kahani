const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const { authMiddleware, isAdmin } = require('../../middleware/authMiddleware');

// Admin Login
router.post('/login', AdminController.login);

// Overview Dashboard Stats
router.get('/overview', authMiddleware, isAdmin, AdminController.getOverviewStats);

module.exports = router;
