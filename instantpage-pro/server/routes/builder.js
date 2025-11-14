const express = require('express');
const router = express.Router();
const templateGenerator = require('../services/templateGenerator');

/**
 * POST /api/builder/generate
 * Generate a new landing page from template
 */
router.post('/generate', async (req, res) => {
  try {
    const { templateId, customizations, userId } = req.body;

    if (!templateId) {
      return res.status(400).json({
        success: false,
        message: 'Template ID is required'
      });
    }

    // Generate project from template
    const result = await templateGenerator.generateFromTemplate(
      templateId,
      customizations || {},
      userId || req.session.userId || 'guest'
    );

    // Emit progress via WebSocket
    const io = req.app.get('io');
    io.to(result.projectId).emit('generation-complete', result);

    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate landing page'
    });
  }
});

/**
 * POST /api/builder/customize
 * Update customizations for existing project
 */
router.post('/customize/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { customizations } = req.body;

    const project = await templateGenerator.getProject(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Apply new customizations
    await templateGenerator.applyCustomizations(project.path, customizations);

    // Emit update via WebSocket
    const io = req.app.get('io');
    io.to(projectId).emit('customization-updated', { projectId, customizations });

    res.json({
      success: true,
      message: 'Customizations applied successfully'
    });
  } catch (error) {
    console.error('Customization error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to apply customizations'
    });
  }
});

/**
 * GET /api/builder/preview/:projectId
 * Get preview data for project
 */
router.get('/preview/:projectId', async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await templateGenerator.getProject(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error('Preview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load preview'
    });
  }
});

module.exports = router;
