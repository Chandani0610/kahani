const express = require('express');
const router = express.Router();
const SettingsController = require('../controllers/settingsController');

// Get all settings (Public / Admin)
router.get('/', SettingsController.getAll);

// Get single setting by key
router.get('/:key', SettingsController.getByKey);

// Update single setting key
router.put('/:key', SettingsController.updateKey);

// Batch update settings (e.g. site_name, theme, etc.)
router.put('/', SettingsController.batchUpdate);

module.exports = router;
