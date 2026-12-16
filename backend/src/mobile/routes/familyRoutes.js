// backend/src/mobile/routes/familyRoutes.js
const express = require('express');
const router = express.Router();
const FamilyController = require('../controllers/familyController');
const { authMiddleware } = require('../../middleware/authMiddleware');

// Get all children for logged in parent user
router.get('/children', authMiddleware, FamilyController.getChildren);

// Add new child profile
router.post('/children', authMiddleware, FamilyController.addChild);

// Update child profile
router.put('/children/:id', authMiddleware, FamilyController.updateChild);

// Delete / deactivate child profile
router.delete('/children/:id', authMiddleware, FamilyController.deleteChild);

module.exports = router;
