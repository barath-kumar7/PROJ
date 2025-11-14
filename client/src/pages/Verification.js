import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { biometricAPI, authAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
  CheckCircleIcon,
  DocumentTextIcon,
  CameraIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ArrowRightIcon,
  CloudArrowUpIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';
import { useDropzone } from 'react-dropzone';

const Verification = () => {
  const { user, updateUser } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [documentType, setDocumentType] = useState('aadhaar');
  const [idNumber, setIdNumber] = useState('');
  const [idFile, setIdFile] = useState(null);
  const [selfieFile, setSelfieFile] = useState(null);

  const verificationSteps = [
    { id: 1, name: 'OTP Verification', icon: LockClosedIcon, status: 'completed' },
    { id: 2, name: 'ID Document', icon: DocumentTextIcon, status: user?.idDocument?.idNumber ? 'completed' : 'pending' },
    { id: 3, name: 'Selfie Upload', icon: CameraIcon, status: 'pending' },
    { id: 4, name: 'Face Matching', icon: ShieldCheckIcon, status: 'pending' },
  ];

  useEffect(() => {
    fetchVerificationStatus();
  }, []);

  const fetchVerificationStatus = async () => {
    try {
      const response = await biometricAPI.getStatus();
      setVerificationStatus(response.data);
    } catch (error) {
      console.error('Failed to fetch verification status:', error);
    }
  };

  // ID Document Upload
  const { getRootProps: getIdRootProps, getInputProps: getIdInputProps } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setIdFile(acceptedFiles[0]);
      }
    }
  });

  // Selfie Upload
  const { getRootProps: getSelfieRootProps, getInputProps: getSelfieInputProps } = useDropzone({
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setSelfieFile(acceptedFiles[0]);
      }
    }
  });

  const handleIdUpload = async () => {
    if (!idFile || !idNumber) {
      toast.error('Please select ID document and enter ID number');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('idDocument', idFile);
      formData.append('documentType', documentType);
      formData.append('idNumber', idNumber);

      const response = await biometricAPI.uploadIdDocument(formData);
      toast.success('ID document uploaded successfully');
      setCurrentStep(3);
      await fetchVerificationStatus();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload ID document');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelfieUpload = async () => {
    if (!selfieFile) {
      toast.error('Please select a selfie');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('selfie', selfieFile);

      const response = await biometricAPI.uploadSelfie(formData);
      toast.success('Selfie uploaded successfully');
      setCurrentStep(4);
      await fetchVerificationStatus();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload selfie');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFaceMatching = async () => {
    setIsLoading(true);
    try {
      const response = await biometricAPI.verifyMatch();

      if (response.data.verificationStatus === 'verified') {
        toast.success('Biometric verification completed successfully!');
        updateUser({ verificationStatus: 'verified' });
        setCurrentStep(5); // Completed
      } else {
        toast.info('Verification requires manual review');
        setCurrentStep(5); // Manual review
      }

      await fetchVerificationStatus();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Face matching failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Biometric Verification
        </h1>
        <p className="text-gray-600 mt-2">
          Complete the verification process to unlock all features
        </p>
      </motion.div>

      {/* Progress Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 mb-8"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {verificationSteps.map((step) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + step.id * 0.1 }}
              className={`
                flex items-center p-4 rounded-lg border-2 transition-colors
                ${step.status === 'completed' ? 'bg-green-50 border-green-300' :
                  step.id === currentStep ? 'bg-blue-50 border-blue-300' :
                  'bg-gray-50 border-gray-200'}
              `}
            >
              <step.icon className={`
                h-8 w-8 mr-3
                ${step.status === 'completed' ? 'text-green-600' :
                  step.id === currentStep ? 'text-blue-600' : 'text-gray-400'}
              `} />
              <div>
                <div className={`
                  font-medium
                  ${step.status === 'completed' ? 'text-green-800' :
                    step.id === currentStep ? 'text-blue-800' : 'text-gray-600'}
                `}>
                  {step.name}
                </div>
                {step.status === 'completed' && (
                  <CheckCircleIcon className="h-4 w-4 text-green-600 mt-1" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Step Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl shadow-sm p-8 border border-gray-200"
      >
        {/* Step 2: ID Document Upload */}
        {currentStep === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <DocumentTextIcon className="h-6 w-6 mr-3 text-blue-600" />
              Upload ID Document
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Document Type
                </label>
                <select
                  value={documentType}
                  onChange={(e) => setDocumentType(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="aadhaar">Aadhaar Card</option>
                  <option value="passport">Passport</option>
                  <option value="driving_license">Driving License</option>
                  <option value="voter_id">Voter ID</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ID Number
                </label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Enter your ID number"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Upload ID Document (Clear photo required)
                </label>
                <div
                  {...getIdRootProps()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <input {...getIdInputProps()} />
                  <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    {idFile ? idFile.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleIdUpload}
                disabled={isLoading || !idFile || !idNumber}
                className={`
                  w-full py-3 px-4 rounded-lg font-medium text-white transition-colors
                  ${isLoading || !idFile || !idNumber
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'}
                `}
              >
                {isLoading ? 'Uploading...' : 'Upload ID Document'}
              </motion.button>
            </div>
          </div>
        )}

        {/* Step 3: Selfie Upload */}
        {currentStep === 3 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <CameraIcon className="h-6 w-6 mr-3 text-blue-600" />
              Take a Selfie
            </h2>

            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <ExclamationTriangleIcon className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-blue-900 mb-2">Photo Guidelines:</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• Face should be clearly visible</li>
                      <li>• Good lighting required</li>
                      <li>• No filters or effects</li>
                      <li>• Look directly at camera</li>
                      <li>• Plain background preferred</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Upload Your Selfie
                </label>
                <div
                  {...getSelfieRootProps()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <input {...getSelfieInputProps()} />
                  <CameraIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">
                    {selfieFile ? selfieFile.name : 'Click to upload or drag and drop'}
                  </p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG up to 5MB
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSelfieUpload}
                disabled={isLoading || !selfieFile}
                className={`
                  w-full py-3 px-4 rounded-lg font-medium text-white transition-colors
                  ${isLoading || !selfieFile
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'}
                `}
              >
                {isLoading ? 'Processing...' : 'Upload Selfie'}
              </motion.button>
            </div>
          </div>
        )}

        {/* Step 4: Face Matching */}
        {currentStep === 4 && (
          <div className="text-center py-12">
            <ShieldCheckIcon className="h-16 w-16 text-blue-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Ready for Face Matching
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              We'll now verify that your selfie matches your ID document photo using our secure AI-powered system.
            </p>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleFaceMatching}
              disabled={isLoading}
              className={`
                px-8 py-4 rounded-lg font-medium text-white transition-colors
                ${isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'}
              `}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Matching...
                </>
              ) : (
                <>
                  Start Face Matching
                  <ArrowRightIcon className="ml-2 h-5 w-5" />
                </>
              )}
            </motion.button>
          </div>
        )}

        {/* Step 5: Verification Complete */}
        {currentStep === 5 && verificationStatus && (
          <div className="text-center py-12">
            {verificationStatus.verificationStatus === 'verified' ? (
              <>
                <CheckCircleIcon className="h-16 w-16 text-green-600 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Verification Complete!
                </h2>
                <p className="text-gray-600 mb-8">
                  Your biometric verification has been completed successfully. You now have full access to all features.
                </p>
              </>
            ) : (
              <>
                <ExclamationTriangleIcon className="h-16 w-16 text-yellow-600 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Manual Review Required
                </h2>
                <p className="text-gray-600 mb-8">
                  Our system couldn't complete verification automatically. Our team will review your application within 24 hours.
                </p>
              </>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.location.href = '/dashboard'}
              className="px-8 py-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Dashboard
            </motion.button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Verification;