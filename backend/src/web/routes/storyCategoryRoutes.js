const express = require('express');
const router = express.Router();
const StoryCategoryController = require('../controllers/storyCategoryController');
const { authMiddleware, isAdmin } = require('../../middleware/authMiddleware');

// Public / Frontend / Admin: Get all story categories
router.get('/', StoryCategoryController.getAll);

// Get single story category by ID
router.get('/:id', StoryCategoryController.getById);

// Admin: Create story category
router.post('/', authMiddleware, isAdmin, StoryCategoryController.create);

// Admin: Update story category
router.put('/:id', authMiddleware, isAdmin, StoryCategoryController.update);

// Admin: Delete story category
router.delete('/:id', authMiddleware, isAdmin, StoryCategoryController.delete);

module.exports = router;
