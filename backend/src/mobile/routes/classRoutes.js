const express = require('express');
const router = express.Router();
const ClassController = require('../controllers/classController');

// ==========================================
// Class Routes
// ==========================================
// Get all classes (Public / Mobile App / Admin)
router.get('/', ClassController.getAllClasses);

// Get single class by key (e.g. 'nursery', 'lkg', 'class1')
router.get('/:classKey', ClassController.getClassByKey);

// Admin: Create new class
router.post('/', ClassController.createClass);

// Admin: Update class
router.put('/:id', ClassController.updateClass);

// Admin: Delete class
router.delete('/:id', ClassController.deleteClass);

// ==========================================
// Class Subject Routes
// ==========================================
// Get all subjects across all classes
router.get('/all/subjects', ClassController.getAllSubjects);

// Get subjects of a specific class (e.g. /api/classes/nursery/subjects)
router.get('/:classKey/subjects', ClassController.getSubjectsByClass);

// Admin: Create subject
router.post('/subjects/new', ClassController.createSubject);

// Admin: Update subject
router.put('/subjects/:id', ClassController.updateSubject);

// Admin: Delete subject
router.delete('/subjects/:id', ClassController.deleteSubject);

module.exports = router;
