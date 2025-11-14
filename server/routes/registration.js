const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, requireVerification } = require('../middleware/auth');
const { createAuditLog } = require('../utils/auditLogger');

const router = express.Router();

// @route   POST /api/registration/application
// @desc    Submit service application
// @access  Private
router.post('/application', [
  body('serviceName').notEmpty().withMessage('Service name required'),
  body('serviceCategory').isIn(['property', 'business', 'education', 'passport', 'pan', 'aadhaar', 'other']).withMessage('Invalid service category'),
  body('applicationData').isObject().withMessage('Application data is required')
], authenticateToken, requireVerification, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const user = req.user;
    const { serviceName, serviceCategory, applicationData } = req.body;

    // Create application record
    const application = {
      id: 'APP_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      serviceName,
      serviceCategory,
      applicationData,
      submittedAt: new Date(),
      status: 'pending',
      userId: user._id,
      userInfo: {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        verificationStatus: user.verificationStatus
      }
    };

    // Store application (in production, this would be in a separate collection)
    if (!user.applications) {
      user.applications = [];
    }

    user.applications.push(application);
    user.addAuditEntry('application_submitted', {
      applicationId: application.id,
      serviceName,
      serviceCategory
    }, 'success', req);

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: {
        applicationId: application.id,
        serviceName,
        serviceCategory,
        status: application.status,
        submittedAt: application.submittedAt,
        estimatedProcessingTime: this.getEstimatedProcessingTime(serviceCategory)
      }
    });

    createAuditLog('APPLICATION_SUBMITTED', {
      userId: user._id,
      applicationId: application.id,
      serviceName,
      serviceCategory
    }, 'success', req);

  } catch (error) {
    console.error('Application submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Application submission failed. Please try again.'
    });
  }
});

// @route   GET /api/registration/applications
// @desc    Get user's applications
// @access  Private
router.get('/applications', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const { status, limit = 10, page = 1 } = req.query;

    let applications = user.applications || [];

    // Filter by status if provided
    if (status) {
      applications = applications.filter(app => app.status === status);
    }

    // Sort by submission date (newest first)
    applications.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedApplications = applications.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: {
        applications: paginatedApplications,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(applications.length / limit),
          totalApplications: applications.length,
          hasNextPage: endIndex < applications.length,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch applications'
    });
  }
});

// @route   GET /api/registration/application/:id
// @desc    Get specific application details
// @access  Private
router.get('/application/:id', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const applicationId = req.params.id;

    const application = user.applications?.find(app => app.id === applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    res.json({
      success: true,
      data: application
    });

  } catch (error) {
    console.error('Get application error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch application details'
    });
  }
});

// @route   PUT /api/registration/application/:id
// @desc    Update application (if allowed)
// @access  Private
router.put('/application/:id', [
  body('applicationData').isObject().withMessage('Application data is required')
], authenticateToken, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const user = req.user;
    const applicationId = req.params.id;
    const { applicationData } = req.body;

    const application = user.applications?.find(app => app.id === applicationId);

    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    // Check if application can be updated
    if (!['pending', 'requires_action'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        error: 'Application cannot be updated in current status'
      });
    }

    // Update application
    application.applicationData = { ...application.applicationData, ...applicationData };
    application.lastUpdated = new Date();

    user.addAuditEntry('application_updated', {
      applicationId,
      updatedFields: Object.keys(applicationData)
    }, 'success', req);

    await user.save();

    res.json({
      success: true,
      message: 'Application updated successfully',
      data: application
    });

    createAuditLog('APPLICATION_UPDATED', {
      userId: user._id,
      applicationId
    }, 'success', req);

  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update application'
    });
  }
});

// @route   DELETE /api/registration/application/:id
// @desc    Withdraw/delete application
// @access  Private
router.delete('/application/:id', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const applicationId = req.params.id;

    const applicationIndex = user.applications?.findIndex(app => app.id === applicationId);

    if (applicationIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }

    const application = user.applications[applicationIndex];

    // Check if application can be withdrawn
    if (!['pending', 'requires_action'].includes(application.status)) {
      return res.status(400).json({
        success: false,
        error: 'Application cannot be withdrawn in current status'
      });
    }

    // Remove application
    user.applications.splice(applicationIndex, 1);

    user.addAuditEntry('application_withdrawn', {
      applicationId,
      serviceName: application.serviceName,
      originalStatus: application.status
    }, 'success', req);

    await user.save();

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });

    createAuditLog('APPLICATION_WITHDRAWN', {
      userId: user._id,
      applicationId,
      serviceName: application.serviceName
    }, 'success', req);

  } catch (error) {
    console.error('Withdraw application error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to withdraw application'
    });
  }
});

// Helper method to get estimated processing time
function getEstimatedProcessingTime(serviceCategory) {
  const processingTimes = {
    property: '7-10 working days',
    business: '3-5 working days',
    education: '5-7 working days',
    passport: '15-20 working days',
    pan: '10-15 working days',
    aadhaar: '2-3 working days',
    other: '5-7 working days'
  };

  return processingTimes[serviceCategory] || processingTimes.other;
}

module.exports = router;