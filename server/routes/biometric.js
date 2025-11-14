const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authenticateToken, requireOTPVerification } = require('../middleware/auth');
const biometricService = require('../services/biometricService');
const { createAuditLog } = require('../utils/auditLogger');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 2 // Max 2 files (ID and selfie)
  },
  fileFilter
});

// @route   POST /api/biometric/upload-id
// @desc    Upload and process ID document
// @access  Private
router.post('/upload-id', [
  body('documentType').isIn(['aadhaar', 'passport', 'driving_license', 'voter_id']).withMessage('Invalid document type'),
  body('idNumber').notEmpty().withMessage('ID number required')
], authenticateToken, requireOTPVerification, upload.single('idDocument'), async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'ID document file is required'
      });
    }

    const user = req.user;
    const { documentType, idNumber } = req.body;

    // Check if ID number already exists
    const existingId = await User.findOne({
      'idDocument.idNumber': idNumber,
      _id: { $ne: user._id }
    });

    if (existingId) {
      return res.status(409).json({
        success: false,
        error: 'This ID number is already registered in our system'
      });
    }

    try {
      // Validate ID document
      const validationResult = await biometricService.validateIdDocument(req.file.buffer, documentType);

      if (!validationResult.isValid) {
        return res.status(400).json({
          success: false,
          error: 'ID document validation failed',
          details: validationResult
        });
      }

      // Cross-reference with database
      const dbVerification = await biometricService.crossReferenceWithDatabase({
        type: documentType,
        idNumber
      });

      if (!dbVerification.isValid) {
        return res.status(400).json({
          success: false,
          error: 'ID verification with official database failed',
          details: dbVerification
        });
      }

      // Update user with ID document info
      user.idDocument = {
        type: documentType,
        idNumber: idNumber,
        ...validationResult.extractedData
      };

      // Save file info (in production, upload to cloud storage)
      const filename = `id_${user._id}_${Date.now()}.jpg`;
      user.idDocument.photo = {
        filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        uploadDate: new Date(),
        validation: validationResult,
        databaseVerification: dbVerification
      };

      user.addAuditEntry('id_document_uploaded', {
        documentType,
        idNumber: idNumber.replace(/.(?=.{4})/g, '*') // Mask partial ID
      }, 'success', req);

      await user.save();

      res.json({
        success: true,
        message: 'ID document uploaded and verified successfully',
        data: {
          documentType: user.idDocument.type,
          idNumber: user.idDocument.idNumber,
          fullName: user.idDocument.fullName,
          validation: {
            isValid: validationResult.isValid,
            confidence: validationResult.confidence,
            securityFeatures: validationResult.securityFeatures
          },
          databaseVerification: dbVerification,
          nextStep: 'upload_selfie'
        }
      });

      createAuditLog('ID_DOCUMENT_UPLOADED', {
        userId: user._id,
        documentType,
        confidence: validationResult.confidence
      }, 'success', req);

    } catch (processingError) {
      user.addAuditEntry('id_document_processing_failed', {
        error: processingError.message
      }, 'failed', req);
      await user.save();

      throw processingError;
    }

  } catch (error) {
    console.error('ID upload error:', error);
    res.status(500).json({
      success: false,
      error: 'ID document upload failed. Please try again.'
    });
  }
});

// @route   POST /api/biometric/upload-selfie
// @desc    Upload and process selfie for biometric verification
// @access  Private
router.post('/upload-selfie', authenticateToken, requireOTPVerification, upload.single('selfie'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Selfie file is required'
      });
    }

    const user = req.user;

    if (!user.idDocument || !user.idDocument.idNumber) {
      return res.status(400).json({
        success: false,
        error: 'Please upload ID document first'
      });
    }

    try {
      // Extract face features from selfie
      const faceFeatures = await biometricService.extractFaceFeatures(req.file.buffer);

      if (!faceFeatures.hasFace) {
        return res.status(400).json({
          success: false,
          error: 'No face detected in the selfie. Please ensure your face is clearly visible.'
        });
      }

      if (faceFeatures.confidence < 0.85) {
        return res.status(400).json({
          success: false,
          error: 'Low quality image detected. Please take a clearer photo with good lighting.'
        });
      }

      // Perform liveness detection
      const livenessResult = await biometricService.performLivenessDetection(req.file.buffer);

      if (!livenessResult.isLive) {
        return res.status(400).json({
          success: false,
          error: 'Liveness verification failed. Please ensure you are a live person and try again.',
          details: livenessResult.checks
        });
      }

      // Update user with biometric data
      user.biometricData = {
        facialFeatures: {
          descriptor: faceFeatures.descriptor,
          confidence: faceFeatures.confidence
        },
        selfiePhoto: {
          filename: `selfie_${user._id}_${Date.now()}.jpg`,
          originalName: req.file.originalname,
          size: req.file.size,
          mimeType: req.file.mimetype,
          uploadDate: new Date(),
          quality: faceFeatures.imageQuality
        },
        livenessCheck: {
          passed: livenessResult.isLive,
          confidence: livenessResult.confidence,
          testDate: new Date(),
          checks: livenessResult.checks,
          processingTime: livenessResult.processingTime
        }
      };

      user.addAuditEntry('selfie_uploaded', {
        confidence: faceFeatures.confidence,
        livenessPassed: livenessResult.isLive
      }, 'success', req);

      await user.save();

      res.json({
        success: true,
        message: 'Selfie uploaded and processed successfully',
        data: {
          faceDetected: true,
          confidence: faceFeatures.confidence,
          imageQuality: faceFeatures.imageQuality,
          livenessCheck: {
            passed: livenessResult.isLive,
            confidence: livenessResult.confidence,
            processingTime: livenessResult.processingTime
          },
          nextStep: 'face_matching'
        }
      });

      createAuditLog('SELFIE_UPLOADED', {
        userId: user._id,
        confidence: faceFeatures.confidence,
        livenessPassed: livenessResult.isLive
      }, 'success', req);

    } catch (processingError) {
      user.addAuditEntry('selfie_processing_failed', {
        error: processingError.message
      }, 'failed', req);
      await user.save();

      throw processingError;
    }

  } catch (error) {
    console.error('Selfie upload error:', error);
    res.status(500).json({
      success: false,
      error: 'Selfie upload failed. Please try again.'
    });
  }
});

// @route   POST /api/biometric/verify-match
// @desc    Verify face match between ID and selfie
// @access  Private
router.post('/verify-match', authenticateToken, requireOTPVerification, async (req, res) => {
  try {
    const user = req.user;

    if (!user.biometricData.facialFeatures.descriptor || !user.idDocument.photo) {
      return res.status(400).json({
        success: false,
        error: 'Both ID document and selfie must be uploaded first'
      });
    }

    // In production, we would extract features from ID photo too
    // For now, we'll simulate the comparison
    const idFaceFeatures = await biometricService.extractFaceFeatures(
      Buffer.from(user.idDocument.photo.buffer || 'mock-image-data')
    );

    // Compare faces
    const matchResult = biometricService.compareFaces(
      idFaceFeatures.descriptor,
      user.biometricData.facialFeatures.descriptor,
      0.6 // Standard threshold
    );

    // Update verification status based on match result
    if (matchResult.isMatch && user.biometricData.livenessCheck.passed) {
      user.verificationStatus = 'verified';
      user.verificationDate = new Date();

      // Generate blockchain hash
      const biometricHash = biometricService.generateBiometricHash({
        facialFeatures: user.biometricData,
        idDocument: user.idDocument
      });

      user.blockchainHash = {
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64), // Mock transaction hash
        blockNumber: Math.floor(Math.random() * 1000000),
        timestamp: new Date(),
        hash: biometricHash
      };

      user.addAuditEntry('verification_completed', {
        matchConfidence: matchResult.confidence,
        biometricHash
      }, 'success', req);

      await user.save();

      res.json({
        success: true,
        message: 'Biometric verification completed successfully',
        data: {
          verificationStatus: user.verificationStatus,
          verificationDate: user.verificationDate,
          faceMatch: {
            isMatch: matchResult.isMatch,
            confidence: matchResult.confidence,
            similarity: matchResult.similarity
          },
          livenessCheck: {
            passed: user.biometricData.livenessCheck.passed,
            confidence: user.biometricData.livenessCheck.confidence
          },
          blockchainHash: user.blockchainHash.hash,
          nextStep: 'registration_complete'
        }
      });

      createAuditLog('BIOMETRIC_VERIFICATION_COMPLETED', {
        userId: user._id,
        matchConfidence: matchResult.confidence,
        verificationStatus: 'verified'
      }, 'success', req);

    } else {
      user.verificationStatus = 'requires_manual_review';
      user.rejectionReason = matchResult.isMatch ?
        'Face matched but liveness check failed' :
        `Face match confidence too low: ${matchResult.confidence}`;

      user.addAuditEntry('verification_failed', {
        matchConfidence: matchResult.confidence,
        reason: user.rejectionReason
      }, 'failed', req);

      await user.save();

      res.status(400).json({
        success: false,
        error: 'Biometric verification could not be completed automatically',
        details: {
          faceMatch: matchResult,
          livenessCheck: user.biometricData.livenessCheck,
          nextStep: 'manual_review'
        }
      });

      createAuditLog('BIOMETRIC_VERIFICATION_FAILED', {
        userId: user._id,
        matchConfidence: matchResult.confidence,
        reason: user.rejectionReason
      }, 'failed', req);
    }

  } catch (error) {
    console.error('Face match verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Face verification failed. Please try again.'
    });
  }
});

// @route   GET /api/biometric/status
// @desc    Get biometric verification status
// @access  Private
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const user = req.user;

    const status = {
      verificationStatus: user.verificationStatus,
      verificationProgress: user.verificationProgress,
      verificationDate: user.verificationDate,
      stepsCompleted: {
        otpVerified: !!(user.otp && user.otp.isVerified),
        idUploaded: !!(user.idDocument && user.idDocument.idNumber),
        selfieUploaded: !!(user.biometricData && user.biometricData.facialFeatures.descriptor),
        livenessCheck: !!(user.biometricData && user.biometricData.livenessCheck && user.biometricData.livenessCheck.passed),
        faceMatch: user.verificationStatus === 'verified',
        requiresManualReview: user.verificationStatus === 'requires_manual_review'
      },
      dataQuality: {
        idDocumentQuality: user.idDocument.photo?.validation?.confidence || 0,
        selfieQuality: user.biometricData.facialFeatures.confidence || 0,
        livenessConfidence: user.biometricData.livenessCheck.confidence || 0
      },
      blockchainHash: user.blockchainHash?.hash || null,
      rejectionReason: user.rejectionReason || null
    };

    res.json({
      success: true,
      data: status
    });

  } catch (error) {
    console.error('Biometric status error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch biometric status'
    });
  }
});

module.exports = router;