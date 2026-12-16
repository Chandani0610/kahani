const express = require('express');
const router = express.Router();
const AppUserController = require('../controllers/appUserController');
const { authMiddleware } = require('../../middleware/authMiddleware');
const avatarUpload = require('../../middleware/avatarUpload');

// ==========================================
// Mobile App Client Auth
// ==========================================
// Register new student/parent from mobile app
router.post('/register', AppUserController.register);

// Mobile app student login
router.post('/login', AppUserController.login);

// ==========================================
// Client Authenticated Profile & Avatar
// ==========================================
// Get current logged-in student profile
router.get('/profile', authMiddleware, AppUserController.getProfile);

// Update current student profile (name, avatar, class_level, age, etc.)
router.put('/profile', authMiddleware, AppUserController.updateProfile);

// Upload custom profile picture avatar
router.post('/avatar', authMiddleware, avatarUpload.single('avatar'), AppUserController.uploadAvatar);

// ==========================================
// Admin App User Management
// ==========================================
// Get all mobile app users
router.get('/', AppUserController.getAppUsers);

// Admin: Create new mobile app user (student)
router.post('/', AppUserController.createAppUser);

// Get single mobile app user details
router.get('/:id', AppUserController.getAppUserById);

// Update mobile app user (profile, grade, stars)
router.put('/:id', AppUserController.updateAppUser);

// Toggle user status (active / inactive / banned)
router.put('/:id/status', AppUserController.toggleStatus);

// Delete mobile app user
router.delete('/:id', AppUserController.deleteAppUser);

module.exports = router;
