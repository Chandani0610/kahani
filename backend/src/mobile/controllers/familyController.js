// backend/src/mobile/controllers/familyController.js
const FamilyModel = require('../models/FamilyModel');

class FamilyController {
  // GET /api/family/children
  static async getChildren(req, res, next) {
    try {
      const parentUserId = req.user?.id;
      if (!parentUserId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const children = await FamilyModel.getChildren(parentUserId);
      res.status(200).json({
        success: true,
        count: children.length,
        data: children,
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/family/children
  static async addChild(req, res, next) {
    try {
      const parentUserId = req.user?.id;
      if (!parentUserId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { name, avatar, class_level, age } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Child name is required',
        });
      }

      const child = await FamilyModel.addChild({
        parentUserId,
        name,
        avatar,
        classLevel: class_level,
        age,
      });

      res.status(201).json({
        success: true,
        message: 'Child profile added successfully',
        data: child,
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/family/children/:id
  static async updateChild(req, res, next) {
    try {
      const parentUserId = req.user?.id;
      if (!parentUserId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { id } = req.params;
      const { name, avatar, class_level, age, stars_earned } = req.body;

      const updated = await FamilyModel.updateChild(id, parentUserId, {
        name,
        avatar,
        classLevel: class_level,
        age,
        starsEarned: stars_earned,
      });

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Child profile not found',
        });
      }

      res.status(200).json({
        success: true,
        message: 'Child profile updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /api/family/children/:id
  static async deleteChild(req, res, next) {
    try {
      const parentUserId = req.user?.id;
      if (!parentUserId) {
        return res.status(401).json({
          success: false,
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        });
      }

      const { id } = req.params;
      const deleted = await FamilyModel.deleteChild(id, parentUserId);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: 'Child profile not found',
        });
      }

      res.status(200).json({
        success: true,
        message: 'Child profile removed',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = FamilyController;
