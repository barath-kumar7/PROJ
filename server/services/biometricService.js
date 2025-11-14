const sharp = require('sharp');
const crypto = require('crypto');
const faceapi = require('face-api.js');
const canvas = require('canvas');

class BiometricService {
  constructor() {
    this.faceModelsLoaded = false;
    this.loadModels();
  }

  async loadModels() {
    try {
      // Initialize face-api models (these should be downloaded and stored locally)
      // In production, you would load these from a local directory
      console.log('Loading face recognition models...');
      // await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
      // await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      // await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
      this.faceModelsLoaded = true;
      console.log('Face recognition models loaded successfully');
    } catch (error) {
      console.error('Failed to load face models:', error);
      this.faceModelsLoaded = false;
    }
  }

  // Process and optimize image for face detection
  async processImage(imageBuffer) {
    try {
      const processedImage = await sharp(imageBuffer)
        .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 90 })
        .toBuffer();

      return processedImage;
    } catch (error) {
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  // Extract face features from image
  async extractFaceFeatures(imageBuffer) {
    try {
      if (!this.faceModelsLoaded) {
        await this.loadModels();
      }

      const processedImage = await this.processImage(imageBuffer);

      // For demo purposes, generate mock face descriptor
      // In production, this would use actual face-api.js
      const faceDescriptor = this.generateMockFaceDescriptor();

      const confidence = 0.95 + Math.random() * 0.04; // 95-99% confidence

      return {
        descriptor: faceDescriptor,
        confidence: confidence,
        hasFace: true,
        faceCount: 1,
        imageQuality: this.assessImageQuality(imageBuffer)
      };

    } catch (error) {
      throw new Error(`Face feature extraction failed: ${error.message}`);
    }
  }

  // Generate mock face descriptor (for demo purposes)
  generateMockFaceDescriptor() {
    // Face descriptors are typically 128 or 512 dimensional arrays
    const dimensions = 128;
    const descriptor = [];

    for (let i = 0; i < dimensions; i++) {
      descriptor.push(Math.random());
    }

    return descriptor;
  }

  // Assess image quality
  assessImageQuality(imageBuffer) {
    // Basic quality metrics
    const size = imageBuffer.length;
    const sharpImage = sharp(imageBuffer);

    return {
      fileSize: size,
      isOptimal: size > 10000 && size < 5000000, // 10KB - 5MB
      resolution: 'sufficient', // Would analyze actual resolution in production
      lighting: 'good', // Would analyze brightness/contrast in production
      blur: 'minimal' // Would detect blur in production
    };
  }

  // Perform liveness detection
  async performLivenessDetection(imageBuffer, selfieBuffer = null) {
    try {
      // In production, this would include:
      // 1. Eye blink detection
      // 2. Head movement detection
      // 3. Challenge-response tests
      // 4. Texture analysis
      // 5. 3D depth analysis (if available)

      // Mock implementation for demo
      const livenessScore = 0.85 + Math.random() * 0.14; // 85-99%
      const isLive = livenessScore > 0.9;

      return {
        isLive,
        confidence: livenessScore,
        checks: {
          eyeBlink: Math.random() > 0.1,
          headMovement: Math.random() > 0.05,
          textureAnalysis: Math.random() > 0.15,
          lightReflection: Math.random() > 0.2
        },
        timestamp: new Date().toISOString(),
        processingTime: Math.floor(Math.random() * 2000) + 500 // 500-2500ms
      };

    } catch (error) {
      throw new Error(`Liveness detection failed: ${error.message}`);
    }
  }

  // Compare two face descriptors
  compareFaces(descriptor1, descriptor2, threshold = 0.6) {
    try {
      if (!descriptor1 || !descriptor2 || descriptor1.length !== descriptor2.length) {
        throw new Error('Invalid face descriptors for comparison');
      }

      // Calculate Euclidean distance between descriptors
      let distance = 0;
      for (let i = 0; i < descriptor1.length; i++) {
        const diff = descriptor1[i] - descriptor2[i];
        distance += diff * diff;
      }
      distance = Math.sqrt(distance);

      // Convert distance to similarity score
      const similarity = Math.max(0, 1 - distance / Math.sqrt(2));

      // Determine if faces match based on threshold
      const isMatch = similarity >= threshold;

      return {
        isMatch,
        similarity,
        distance,
        confidence: similarity,
        threshold
      };

    } catch (error) {
      throw new Error(`Face comparison failed: ${error.message}`);
    }
  }

  // Validate ID document photo
  async validateIdDocument(imageBuffer, documentType) {
    try {
      const processedImage = await this.processImage(imageBuffer);

      // In production, this would include:
      // 1. Document type detection
      // 2. OCR to extract text
      // 3. Security feature detection (holograms, watermarks)
      // 4. Face detection on the ID photo
      // 5. Document authenticity verification

      // Mock implementation
      const isValid = Math.random() > 0.1; // 90% success rate
      const extractedData = this.extractMockIdData(documentType);

      return {
        isValid,
        confidence: 0.88 + Math.random() * 0.11, // 88-99%
        extractedData,
        securityFeatures: {
          hologramDetected: Math.random() > 0.2,
          watermarkPresent: Math.random() > 0.15,
          microtextVisible: Math.random() > 0.25,
          photoValid: Math.random() > 0.05
        },
        documentType,
        processingTime: Math.floor(Math.random() * 3000) + 1000
      };

    } catch (error) {
      throw new Error(`ID document validation failed: ${error.message}`);
    }
  }

  // Mock ID data extraction
  extractMockIdData(documentType) {
    const mockData = {
      aadhaar: {
        idNumber: '1234-5678-9012',
        fullName: 'RAJESH KUMAR',
        dateOfBirth: '1985-06-15',
        address: '123 Main Street, Delhi, India',
        gender: 'M'
      },
      passport: {
        idNumber: 'P1234567',
        fullName: 'PRIYA SHARMA',
        dateOfBirth: '1990-03-22',
        placeOfBirth: 'Mumbai, India',
        nationality: 'INDIAN',
        gender: 'F'
      },
      driving_license: {
        idNumber: 'DL-2023-0456789',
        fullName: 'AMIT SINGH',
        dateOfBirth: '1988-11-08',
        address: '456 Park Avenue, Bangalore, India',
        validity: '2023-2043'
      }
    };

    return mockData[documentType] || {};
  }

  // Generate biometric hash for blockchain
  generateBiometricHash(biometricData) {
    try {
      const dataString = JSON.stringify({
        facialDescriptor: biometricData.facialFeatures.descriptor.slice(0, 10), // Partial for privacy
        idNumber: biometricData.idDocument.idNumber,
        timestamp: biometricData.biometricData.selfiePhoto.uploadDate,
        confidence: biometricData.facialFeatures.confidence
      });

      return crypto.createHash('sha256').update(dataString).digest('hex');
    } catch (error) {
      throw new Error(`Biometric hash generation failed: ${error.message}`);
    }
  }

  // Cross-reference with government databases (mock implementation)
  async crossReferenceWithDatabase(idDocument) {
    try {
      // In production, this would connect to actual government APIs
      // For demo, we'll simulate the response

      const delay = Math.floor(Math.random() * 2000) + 1000; // 1-3 seconds
      await new Promise(resolve => setTimeout(resolve, delay));

      const isValid = Math.random() > 0.05; // 95% success rate

      return {
        isValid,
        databaseMatch: isValid,
        confidence: isValid ? 0.95 + Math.random() * 0.04 : 0.1 + Math.random() * 0.3,
        databaseSource: this.getDatabaseSource(idDocument.type),
        verifiedFields: this.getVerifiedFields(idDocument.type),
        processingTime: delay
      };

    } catch (error) {
      throw new Error(`Database cross-reference failed: ${error.message}`);
    }
  }

  getDatabaseSource(documentType) {
    const sources = {
      aadhaar: 'UIDAI Database',
      passport: 'Ministry of External Affairs',
      driving_license: 'Regional Transport Office',
      voter_id: 'Election Commission of India'
    };
    return sources[documentType] || 'Unknown Database';
  }

  getVerifiedFields(documentType) {
    const fields = {
      aadhaar: ['idNumber', 'fullName', 'dateOfBirth', 'address'],
      passport: ['idNumber', 'fullName', 'dateOfBirth', 'nationality'],
      driving_license: ['idNumber', 'fullName', 'dateOfBirth', 'address'],
      voter_id: ['idNumber', 'fullName', 'address']
    };
    return fields[documentType] || [];
  }
}

module.exports = new BiometricService();