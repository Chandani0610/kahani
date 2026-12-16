const SettingsModel = require('../models/settingsModel');

class SettingsController {
  static async getAll(req, res, next) {
    try {
      const result = await SettingsModel.getAll();
      res.status(200).json({
        success: true,
        data: result.map,
        list: result.list,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getByKey(req, res, next) {
    try {
      const { key } = req.params;
      const setting = await SettingsModel.getByKey(key);
      if (!setting) {
        return res.status(404).json({
          success: false,
          message: `Setting ${key} not found`,
        });
      }
      res.status(200).json({
        success: true,
        data: setting,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateKey(req, res, next) {
    try {
      const { key } = req.params;
      const { value } = req.body;
      const updated = await SettingsModel.set(key, value);
      res.status(200).json({
        success: true,
        message: 'Setting updated successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async batchUpdate(req, res, next) {
    try {
      const settings = req.body;
      if (!settings || typeof settings !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Invalid settings payload',
        });
      }

      const result = await SettingsModel.batchUpdate(settings);
      res.status(200).json({
        success: true,
        message: 'Settings updated successfully',
        data: result.map,
        list: result.list,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SettingsController;
