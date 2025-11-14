const express = require('express');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const { addSubscriber, isConfigured } = require('../utils/mailchimp');
const { trackDownload, trackSubscriber, getAnalytics } = require('../utils/analytics');

const router = express.Router();

// Email validation rules
const emailValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .custom((value) => {
      // Block common disposable email domains
      const disposableDomains = [
        'tempmail.com',
        'throwaway.email',
        'guerrillamail.com',
        '10minutemail.com',
        'mailinator.com'
      ];

      const domain = value.split('@')[1];
      if (disposableDomains.includes(domain)) {
        throw new Error('Disposable email addresses are not allowed');
      }
      return true;
    }),
  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('First name must be less than 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters')
];

/**
 * POST /api/subscribe
 * Submit email and get PDF download link
 */
router.post('/subscribe', emailValidation, async (req, res) => {
  // Validate input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => err.msg)
    });
  }

  const { email, firstName, lastName } = req.body;

  try {
    // Add to Mailchimp if configured
    if (isConfigured()) {
      await addSubscriber(email, firstName, lastName);
    } else {
      console.warn('⚠️  Mailchimp not configured, email not added to list');
    }

    // Track subscriber
    trackSubscriber(email);

    // Generate download token (simple approach - you can enhance this)
    const downloadToken = Buffer.from(`${email}-${Date.now()}`).toString('base64');

    res.json({
      success: true,
      message: 'Thank you for subscribing! Your download is ready.',
      downloadUrl: `/api/download?token=${encodeURIComponent(downloadToken)}`
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to process subscription'
    });
  }
});

/**
 * GET /api/download
 * Download the PDF file
 */
router.get('/download', (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: 'Download token is required'
    });
  }

  try {
    // Decode token to get email
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const email = decoded.split('-')[0];

    // Path to PDF file
    const pdfPath = path.join(__dirname, '../../public/assets/pdf/free-guide.pdf');

    // Check if PDF exists
    if (!fs.existsSync(pdfPath)) {
      return res.status(404).json({
        success: false,
        message: 'PDF file not found. Please upload your PDF to public/assets/pdf/free-guide.pdf'
      });
    }

    // Track download
    trackDownload(email, 'free-guide');

    // Send file
    res.download(pdfPath, 'Your-Free-Guide.pdf', (err) => {
      if (err) {
        console.error('Download error:', err);
        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: 'Failed to download file'
          });
        }
      }
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Invalid download token'
    });
  }
});

/**
 * GET /api/analytics
 * Get analytics data (protected - add authentication in production)
 */
router.get('/analytics', (req, res) => {
  // In production, add authentication middleware here
  const analytics = getAnalytics();
  res.json({
    success: true,
    data: analytics
  });
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    mailchimp: isConfigured() ? 'configured' : 'not configured',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
