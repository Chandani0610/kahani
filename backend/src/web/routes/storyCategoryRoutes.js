const express = require('express');
const router = express.Router();
const StoryCategoryController = require('../controllers/storyCategoryController');

// Public / Frontend / Admin: Get all story categories
router.get('/', StoryCategoryController.getAll);

// Get single story category by ID
router.get('/:id', StoryCategoryController.getById);

// Admin: Create story category
router.post('/', StoryCategoryController.create);

// Admin: Update story category
router.put('/:id', StoryCategoryController.update);

// Admin: Delete story category
router.delete('/:id', StoryCategoryController.delete);

module.exports = router;
