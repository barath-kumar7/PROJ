const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, requireOTPVerification } = require('../middleware/auth');
const { sendOTP } = require('../services/notificationService');
const { createAuditLog } = require('../utils/auditLogger');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', [
  body('firstName').trim().isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
  body('lastName').trim().isLength({ min: 2, max: 50 }).withMessage('Last name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('phone').isMobilePhone().withMessage('Valid phone number required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('applicationType').isIn(['government_service', 'educational_admission', 'business_registration', 'general']).withMessage('Invalid application type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { firstName, lastName, email, phone, password, applicationType, specificService } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'User with this email or phone number already exists'
      });
    }

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      phone,
      password,
      applicationType,
      specificService
    });

    // Generate and send OTP
    const otp = user.generateOTP();
    await user.save();

    try {
      await sendOTP(phone, otp);
    } catch (otpError) {
      console.error('OTP sending failed:', otpError);
      // Don't fail registration if OTP fails, just log it
    }

    // Add audit entry
    user.addAuditEntry('registration_initiated', { applicationType }, 'success', req);

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your OTP.',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          applicationType: user.applicationType,
          verificationStatus: user.verificationStatus,
          verificationProgress: user.verificationProgress
        },
        token,
        otpSent: true,
        otpExpiry: user.otp.expiresAt
      }
    });

    createAuditLog('USER_REGISTRATION', {
      userId: user._id,
      email: user.email,
      phone: user.phone,
      applicationType
    }, 'success', req);

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Registration failed. Please try again.'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('emailOrPhone').trim().notEmpty().withMessage('Email or phone number required'),
  body('password').notEmpty().withMessage('Password required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { emailOrPhone, password } = req.body;

    // Find user by email or phone
    const user = await User.findOne({
      $or: [
        { email: emailOrPhone.toLowerCase() },
        { phone: emailOrPhone }
      ]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        error: 'Account is temporarily locked due to multiple failed attempts'
      });
    }

    if (!user.isActive || user.isDeleted) {
      return res.status(403).json({
        success: false,
        error: 'Account is not active'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      user.incFailedLogin();
      user.addAuditEntry('login_failed', { reason: 'invalid_password' }, 'failed', req);
      await user.save();

      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Reset failed login attempts
    user.resetFailedLogin();
    user.lastLoginIP = req.ip;
    user.addAuditEntry('login_success', {}, 'success', req);
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          applicationType: user.applicationType,
          verificationStatus: user.verificationStatus,
          verificationProgress: user.verificationProgress,
          lastLogin: user.lastLogin
        },
        token
      }
    });

    createAuditLog('USER_LOGIN', {
      userId: user._id,
      email: user.email
    }, 'success', req);

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed. Please try again.'
    });
  }
});

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP
// @access  Private
router.post('/verify-otp', [
  body('otp').isLength({ min: 6, max: 6 }).isNumeric().withMessage('Valid 6-digit OTP required')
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

    const { otp } = req.body;
    const user = req.user;

    if (user.otp && user.otp.isVerified) {
      return res.status(400).json({
        success: false,
        error: 'OTP already verified'
      });
    }

    const isValidOTP = user.validateOTP(otp);

    if (!isValidOTP) {
      if (user.otp && user.otp.attempts >= 3) {
        user.addAuditEntry('otp_verification_failed', { reason: 'max_attempts' }, 'failed', req);
        await user.save();

        return res.status(429).json({
          success: false,
          error: 'Maximum OTP attempts exceeded. Please request a new OTP.'
        });
      }

      user.addAuditEntry('otp_verification_failed', { attempt: user.otp.attempts }, 'failed', req);
      await user.save();

      return res.status(400).json({
        success: false,
        error: 'Invalid OTP',
        attemptsRemaining: 3 - (user.otp.attempts || 0)
      });
    }

    user.otp.isVerified = true;
    user.verificationStatus = 'in_progress';
    user.addAuditEntry('otp_verified', {}, 'success', req);
    await user.save();

    res.json({
      success: true,
      message: 'OTP verified successfully',
      data: {
        verificationStatus: user.verificationStatus,
        nextStep: 'biometric_verification'
      }
    });

    createAuditLog('OTP_VERIFIED', {
      userId: user._id
    }, 'success', req);

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      error: 'OTP verification failed. Please try again.'
    });
  }
});

// @route   POST /api/auth/resend-otp
// @desc    Resend OTP
// @access  Private
router.post('/resend-otp', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    // Check if user can request new OTP (rate limiting)
    const lastOTPRequest = user.otp && user.otp.expiresAt;
    const cooldownPeriod = 2 * 60 * 1000; // 2 minutes

    if (lastOTPRequest && new Date(lastOTPRequest) > new Date(Date.now() - cooldownPeriod)) {
      return res.status(429).json({
        success: false,
        error: 'Please wait before requesting a new OTP',
        cooldownSeconds: Math.ceil((lastOTPRequest - (Date.now() - cooldownPeriod)) / 1000)
      });
    }

    // Generate new OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP
    try {
      await sendOTP(user.phone, otp);
    } catch (otpError) {
      console.error('OTP sending failed:', otpError);
      return res.status(500).json({
        success: false,
        error: 'Failed to send OTP. Please try again.'
      });
    }

    user.addAuditEntry('otp_resent', {}, 'success', req);
    await user.save();

    res.json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        otpExpiry: user.otp.expiresAt
      }
    });

    createAuditLog('OTP_RESENT', {
      userId: user._id,
      phone: user.phone
    }, 'success', req);

  } catch (error) {
    console.error('OTP resend error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to resend OTP. Please try again.'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    res.json({
      success: true,
      data: {
        user: {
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
          hasIdDocument: !!user.idDocument.idNumber,
          hasBiometricData: !!(user.biometricData.facialFeatures.descriptor && user.biometricData.facialFeatures.descriptor.length > 0)
        }
      }
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user information'
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    user.addAuditEntry('logout', {}, 'success', req);
    await user.save();

    res.json({
      success: true,
      message: 'Logout successful'
    });

    createAuditLog('USER_LOGOUT', {
      userId: user._id
    }, 'success', req);

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Logout failed'
    });
  }
});

module.exports = router;