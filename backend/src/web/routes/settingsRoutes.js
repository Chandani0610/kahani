const express = require('express');
const router = express.Router();
const SettingsController = require('../controllers/settingsController');
const { authMiddleware, isAdmin } = require('../../middleware/authMiddleware');

// Get all settings (Public / Admin)
router.get('/', SettingsController.getAll);

// Get single setting by key
router.get('/:key', SettingsController.getByKey);

// Update single setting key
router.put('/:key', authMiddleware, isAdmin, SettingsController.updateKey);

// Batch update settings (e.g. site_name, theme, etc.)
router.put('/', authMiddleware, isAdmin, SettingsController.batchUpdate);

module.exports = router;
