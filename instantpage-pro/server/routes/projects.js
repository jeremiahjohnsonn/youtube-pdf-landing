const express = require('express');
const router = express.Router();
const templateGenerator = require('../services/templateGenerator');

/**
 * GET /api/projects/:projectId
 * Get project details
 */
router.get('/:projectId', async (req, res) => {
  try {
    const project = await templateGenerator.getProject(req.params.projectId);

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
    console.error('Error fetching project:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch project'
    });
  }
});

/**
 * GET /api/projects/:projectId/export
 * Export project as ZIP
 */
router.get('/:projectId/export', async (req, res) => {
  try {
    const zipPath = await templateGenerator.exportProject(req.params.projectId);

    res.download(zipPath, `instantpage-pro-${req.params.projectId}.zip`, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up zip file after download
      const fs = require('fs-extra');
      fs.remove(zipPath).catch(console.error);
    });
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to export project'
    });
  }
});

module.exports = router;
