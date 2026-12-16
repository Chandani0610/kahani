const StoryCategoryModel = require('../models/storyCategoryModel');

class StoryCategoryController {
  static async getAll(req, res, next) {
    try {
      const { status, search } = req.query;
      const categories = await StoryCategoryModel.getAll({ status, search });
      res.status(200).json({
        success: true,
        count: categories.length,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const category = await StoryCategoryModel.getById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }
      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req, res, next) {
    try {
      const { name, description, icon, status } = req.body;
      if (!name || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Category name is required',
        });
      }

      const existing = await StoryCategoryModel.getByName(name.trim());
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Category with this name already exists',
        });
      }

      const category = await StoryCategoryModel.create({
        name: name.trim(),
        description: description ? description.trim() : null,
        icon: icon || null,
        status: status || 'active',
      });

      res.status(201).json({
        success: true,
        message: 'Category created successfully',
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name, description, icon, status } = req.body;

      const category = await StoryCategoryModel.getById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      const updated = await StoryCategoryModel.update(id, {
        name: name !== undefined ? name.trim() : category.name,
        description: description !== undefined ? description : category.description,
        icon: icon !== undefined ? icon : category.icon,
        status: status !== undefined ? status : category.status,
      });

      res.status(200).json({
        success: true,
        message: 'Category updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const category = await StoryCategoryModel.getById(id);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      await StoryCategoryModel.delete(id);
      res.status(200).json({
        success: true,
        message: 'Category deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = StoryCategoryController;
