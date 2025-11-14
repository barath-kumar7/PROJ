const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const { createAuditLog } = require('../utils/auditLogger');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    res.json({
      success: true,
      data: {
        profile: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          applicationType: user.applicationType,
          specificService: user.specificService,
          verificationStatus: user.verificationStatus,
          verificationProgress: user.verificationProgress,
          verificationDate: user.verificationDate,
          lastLogin: user.lastLogin,
          registrationDate: user.registrationDate,
          lastUpdated: user.lastUpdated,
          isActive: user.isActive
        },
        verification: {
          hasIdDocument: !!(user.idDocument && user.idDocument.idNumber),
          hasBiometricData: !!(user.biometricData && user.biometricData.facialFeatures.descriptor),
          blockchainHash: user.blockchainHash?.hash || null,
          rejectionReason: user.rejectionReason || null
        },
        applications: {
          total: user.applications?.length || 0,
          pending: user.applications?.filter(app => app.status === 'pending').length || 0,
          inProgress: user.applications?.filter(app => app.status === 'in_progress').length || 0,
          completed: user.applications?.filter(app => app.status === 'completed').length || 0
        }
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('firstName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
  body('lastName').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
  body('specificService').optional().trim().isLength({ max: 100 }).withMessage('Specific service too long')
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
    const { firstName, lastName, specificService } = req.body;

    // Only allow updates if not verified (or certain fields can be updated even after verification)
    if (user.verificationStatus === 'verified' && (firstName || lastName)) {
      return res.status(400).json({
        success: false,
        error: 'Name cannot be updated after verification. Please contact support.'
      });
    }

    const updatedFields = [];
    if (firstName && firstName !== user.firstName) {
      user.firstName = firstName;
      updatedFields.push('firstName');
    }
    if (lastName && lastName !== user.lastName) {
      user.lastName = lastName;
      updatedFields.push('lastName');
    }
    if (specificService !== undefined && specificService !== user.specificService) {
      user.specificService = specificService;
      updatedFields.push('specificService');
    }

    if (updatedFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No fields to update'
      });
    }

    user.lastUpdated = new Date();
    user.addAuditEntry('profile_updated', {
      updatedFields,
      changedAt: new Date()
    }, 'success', req);

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          fullName: user.fullName,
          specificService: user.specificService,
          lastUpdated: user.lastUpdated
        }
      }
    });

    createAuditLog('PROFILE_UPDATED', {
      userId: user._id,
      updatedFields
    }, 'success', req);

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update profile'
    });
  }
});

// @route   PUT /api/users/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Password confirmation does not match');
    }
    return true;
  })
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
    const { currentPassword, newPassword } = req.body;

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      user.addAuditEntry('password_change_failed', {
        reason: 'invalid_current_password'
      }, 'failed', req);
      await user.save();

      return res.status(400).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    // Check if new password is same as current
    const isSamePassword = await user.comparePassword(newPassword);
    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        error: 'New password must be different from current password'
      });
    }

    // Update password
    user.password = newPassword;
    user.lastUpdated = new Date();
    user.addAuditEntry('password_changed', {
      changedAt: new Date(),
      ipAddress: req.ip
    }, 'success', req);

    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

    createAuditLog('PASSWORD_CHANGED', {
      userId: user._id,
      ipAddress: req.ip
    }, 'success', req);

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to change password'
    });
  }
});

// @route   GET /api/users/audit-trail
// @desc    Get user's audit trail
// @access  Private
router.get('/audit-trail', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const { limit = 20, page = 1 } = req.query;

    let auditTrail = user.auditTrail || [];

    // Sort by timestamp (newest first)
    auditTrail.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const paginatedTrail = auditTrail.slice(startIndex, endIndex);

    // Format audit trail entries
    const formattedTrail = paginatedTrail.map(entry => ({
      id: entry._id || entry.timestamp.getTime(),
      action: entry.action,
      status: entry.status,
      timestamp: entry.timestamp,
      ipAddress: entry.ipAddress,
      details: entry.details
    }));

    res.json({
      success: true,
      data: {
        auditTrail: formattedTrail,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(auditTrail.length / limit),
          totalEntries: auditTrail.length,
          hasNextPage: endIndex < auditTrail.length,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('Get audit trail error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch audit trail'
    });
  }
});

// @route   DELETE /api/users/account
// @desc    Delete user account
// @access  Private
router.delete('/account', [
  body('password').notEmpty().withMessage('Password required for account deletion'),
  body('confirmation').custom((value) => {
    if (value !== 'DELETE') {
      throw new Error('Type "DELETE" to confirm account deletion');
    }
    return true;
  })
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
    const { password } = req.body;

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      user.addAuditEntry('account_deletion_failed', {
        reason: 'invalid_password'
      }, 'failed', req);
      await user.save();

      return res.status(400).json({
        success: false,
        error: 'Password is incorrect'
      });
    }

    // Check if there are any active applications
    const activeApplications = user.applications?.filter(app =>
      ['pending', 'in_progress', 'requires_action'].includes(app.status)
    ) || [];

    if (activeApplications.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete account with active applications. Please withdraw all applications first.',
        activeApplications: activeApplications.length
      });
    }

    // Add final audit entry
    user.addAuditEntry('account_deleted', {
      deletedAt: new Date(),
      ipAddress: req.ip
    }, 'success', req);

    // Mark account as deleted (soft delete)
    user.isDeleted = true;
    user.isActive = false;
    user.email = `deleted_${user.email}_${Date.now()}`;
    user.phone = `deleted_${user.phone}_${Date.now()}`;
    user.lastUpdated = new Date();

    await user.save();

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

    createAuditLog('ACCOUNT_DELETED', {
      userId: user._id,
      originalEmail: user.email.replace(/deleted_.*?_/, ''),
      ipAddress: req.ip
    }, 'success', req);

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete account'
    });
  }
});

module.exports = router;