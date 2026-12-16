const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');

// Admin Login
router.post('/login', AdminController.login);

// Overview Dashboard Stats
router.get('/overview', AdminController.getOverviewStats);

module.exports = router;
