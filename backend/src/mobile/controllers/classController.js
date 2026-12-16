const ClassModel = require('../models/ClassModel');

class ClassController {
  // ==========================================
  // Classes
  // ==========================================
  static async getAllClasses(req, res, next) {
    try {
      const includeInactive = req.query.all === 'true';
      const classes = await ClassModel.getAllClasses(includeInactive);
      res.status(200).json({
        success: true,
        count: classes.length,
        data: classes,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getClassByKey(req, res, next) {
    try {
      const { classKey } = req.params;
      const classItem = await ClassModel.getClassByKey(classKey);
      if (!classItem) {
        return res.status(404).json({
          success: false,
          message: `Class '${classKey}' not found`,
        });
      }
      res.status(200).json({
        success: true,
        data: classItem,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createClass(req, res, next) {
    try {
      const { class_key, class_name } = req.body;
      if (!class_key || !class_name) {
        return res.status(400).json({
          success: false,
          message: 'class_key and class_name are required',
        });
      }

      const id = await ClassModel.createClass(req.body);
      const newClass = await ClassModel.getClassById(id);

      res.status(201).json({
        success: true,
        message: 'Class created successfully',
        data: newClass,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateClass(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await ClassModel.updateClass(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Class updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteClass(req, res, next) {
    try {
      const { id } = req.params;
      await ClassModel.deleteClass(id);
      res.status(200).json({
        success: true,
        message: 'Class deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // Subjects
  // ==========================================
  static async getSubjectsByClass(req, res, next) {
    try {
      const { classKey } = req.params;
      const includeInactive = req.query.all === 'true';
      const subjects = await ClassModel.getSubjectsByClass(classKey, includeInactive);
      res.status(200).json({
        success: true,
        count: subjects.length,
        data: subjects,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllSubjects(req, res, next) {
    try {
      const includeInactive = req.query.all === 'true';
      const subjects = await ClassModel.getAllSubjects(includeInactive);
      res.status(200).json({
        success: true,
        count: subjects.length,
        data: subjects,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createSubject(req, res, next) {
    try {
      const { class_id, subject_key, subject_name } = req.body;
      if (!class_id || !subject_key || !subject_name) {
        return res.status(400).json({
          success: false,
          message: 'class_id, subject_key, and subject_name are required',
        });
      }

      const id = await ClassModel.createSubject(req.body);
      const newSubject = await ClassModel.getSubjectById(id);

      res.status(201).json({
        success: true,
        message: 'Subject created successfully',
        data: newSubject,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSubject(req, res, next) {
    try {
      const { id } = req.params;
      const updated = await ClassModel.updateSubject(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Subject updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteSubject(req, res, next) {
    try {
      const { id } = req.params;
      await ClassModel.deleteSubject(id);
      res.status(200).json({
        success: true,
        message: 'Subject deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ClassController;
