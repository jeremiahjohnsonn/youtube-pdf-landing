const express = require('express');
const router = express.Router();
const templateGenerator = require('../services/templateGenerator');

/**
 * GET /api/templates
 * Get all available templates
 */
router.get('/', async (req, res) => {
  try {
    const templates = await templateGenerator.getTemplates();
    res.json({
      success: true,
      templates
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch templates'
    });
  }
});

/**
 * GET /api/templates/:id
 * Get specific template details
 */
router.get('/:id', async (req, res) => {
  try {
    const template = await templateGenerator.getTemplateConfig(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found'
      });
    }

    res.json({
      success: true,
      template
    });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch template'
    });
  }
});

module.exports = router;
