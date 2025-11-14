const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },

  // Authentication
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  otp: {
    code: String,
    expiresAt: Date,
    attempts: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false }
  },

  // Biometric Data
  biometricData: {
    facialFeatures: {
      descriptor: [Number], // Face API descriptor
      confidence: Number
    },
    idPhoto: {
      url: String,
      filename: String,
      uploadDate: { type: Date, default: Date.now }
    },
    selfiePhoto: {
      url: String,
      filename: String,
      uploadDate: { type: Date, default: Date.now }
    },
    livenessCheck: {
      passed: { type: Boolean, default: false },
      confidence: Number,
      testDate: Date
    }
  },

  // Verification Status
  verificationStatus: {
    type: String,
    enum: ['pending', 'in_progress', 'verified', 'rejected', 'requires_manual_review'],
    default: 'pending'
  },
  verificationDate: Date,
  rejectionReason: String,

  // ID Information
  idDocument: {
    type: {
      type: String,
      enum: ['aadhaar', 'passport', 'driving_license', 'voter_id'],
      required: true
    },
    idNumber: {
      type: String,
      required: true,
      unique: true
    },
    fullName: String,
    dateOfBirth: Date,
    address: String,
    issuingAuthority: String,
    expiryDate: Date
  },

  // Application Context
  applicationType: {
    type: String,
    enum: ['government_service', 'educational_admission', 'business_registration', 'general'],
    required: true
  },
  specificService: String,

  // Blockchain & Audit Trail
  blockchainHash: {
    transactionHash: String,
    blockNumber: Number,
    timestamp: Date
  },
  auditTrail: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String,
    status: String,
    details: mongoose.Schema.Types.Mixed
  }],

  // Security
  failedLoginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  lastLogin: Date,
  lastLoginIP: String,

  // Metadata
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  registrationDate: { type: Date, default: Date.now },
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.virtual('isLocked').get(function() {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

userSchema.virtual('verificationProgress').get(function() {
  const steps = ['pending', 'in_progress', 'verified'];
  const currentIndex = steps.indexOf(this.verificationStatus);
  return ((currentIndex + 1) / steps.length) * 100;
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ 'idDocument.idNumber': 1 });
userSchema.index({ verificationStatus: 1 });
userSchema.index({ applicationType: 1 });
userSchema.index({ registrationDate: 1 });

// Password hashing middleware
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Password validation method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// OTP generation method
userSchema.methods.generateOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    attempts: 0,
    isVerified: false
  };
  return otp;
};

// OTP validation method
userSchema.methods.validateOTP = function(candidateOTP) {
  if (!this.otp || this.otp.isVerified) return false;
  if (this.otp.expiresAt < new Date()) return false;
  if (this.otp.attempts >= 3) return false;

  this.otp.attempts += 1;
  if (this.otp.code === candidateOTP) {
    this.otp.isVerified = true;
    return true;
  }
  return false;
};

// Add audit trail entry method
userSchema.methods.addAuditEntry = function(action, details = {}, status = 'success', req = {}) {
  this.auditTrail.push({
    action,
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    status,
    details
  });
  this.lastUpdated = new Date();
};

// Security lock method
userSchema.methods.lockAccount = function(hours = 24) {
  this.lockUntil = new Date(Date.now() + hours * 60 * 60 * 1000);
  this.failedLoginAttempts = 0;
};

// Increment failed login attempts
userSchema.methods.incFailedLogin = function() {
  this.failedLoginAttempts += 1;
  if (this.failedLoginAttempts >= 5 && !this.isLocked) {
    this.lockAccount();
  }
};

// Reset failed login attempts
userSchema.methods.resetFailedLogin = function() {
  this.failedLoginAttempts = 0;
  this.lastLogin = new Date();
  this.lastLoginIP = this.lastLoginIP || '';
};

module.exports = mongoose.model('User', userSchema);