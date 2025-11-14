const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT Authentication Middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password -otp');

    if (!user || user.isDeleted) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token or user not found'
      });
    }

    if (user.isLocked) {
      return res.status(423).json({
        success: false,
        error: 'Account is temporarily locked. Please try again later.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account is deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired'
      });
    }

    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

// Verification Status Middleware
const requireVerification = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required'
    });
  }

  if (req.user.verificationStatus !== 'verified') {
    return res.status(403).json({
      success: false,
      error: 'Account not verified',
      verificationStatus: req.user.verificationStatus
    });
  }

  next();
};

// OTP Verification Middleware
const requireOTPVerification = (req, res, next) => {
  if (!req.user || !req.user.otp || !req.user.otp.isVerified) {
    return res.status(403).json({
      success: false,
      error: 'OTP verification required'
    });
  }

  next();
};

// Admin Middleware (for admin operations)
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }

  next();
};

// Rate Limiting for sensitive operations
const sensitiveOperationLimiter = (req, res, next) => {
  // Check if user has performed too many sensitive operations
  const recentOperations = req.user.auditTrail.filter(
    entry => entry.action.includes('login') || entry.action.includes('verification')
  ).filter(
    entry => new Date(entry.timestamp) > new Date(Date.now() - 60 * 60 * 1000) // Last hour
  );

  if (recentOperations.length > 10) {
    return res.status(429).json({
      success: false,
      error: 'Too many sensitive operations. Please try again later.'
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  requireVerification,
  requireOTPVerification,
  requireAdmin,
  sensitiveOperationLimiter
};