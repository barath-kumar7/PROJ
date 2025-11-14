import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  PlayIcon
} from '@heroicons/react/24/outline';

const HowItWorks = () => {
  const steps = [
    {
      number: 1,
      title: 'Start Registration',
      description: 'Go to the website or app, enter basic details like your name and phone number, and confirm your identity with an OTP.',
      details: [
        'Visit our secure portal or mobile app',
        'Fill in basic personal information',
        'Receive OTP on your registered mobile',
        'Verify your mobile number',
        'Create your secure profile'
      ]
    },
    {
      number: 2,
      title: 'Upload & Verify',
      description: 'Upload a picture of your official ID (like an Aadhaar card or Passport) and take a quick selfie or video.',
      details: [
        'Capture clear photo of government ID',
        'System guides you for optimal image quality',
        'Take real-time selfie or short video',
        'Liveness detection ensures you are present',
        'Automatic quality checks'
      ]
    },
    {
      number: 3,
      title: 'Automatic Matching',
      description: 'Our system securely checks that your face matches the photo on your ID.',
      details: [
        'AI-powered facial recognition',
        '99.9% accuracy in matching verification',
        'Cross-reference with official ID databases',
        'Instant verification results',
        'Manual review for edge cases'
      ]
    },
    {
      number: 4,
      title: 'Data Secured & Logged',
      description: 'All your data is encrypted to keep it safe. Every action is saved in a secure log for transparency.',
      details: [
        'End-to-end encryption protection',
        'Blockchain-based audit trail',
        'Immutable record of all actions',
        'Compliant data retention policies',
        'Easy access to your registration history'
      ]
    }
  ];

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Get Registered in 4 Simple Steps
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Complete your secure registration from anywhere in minutes, not days.
        </p>
      </motion.div>

      {/* Steps */}
      <div className="space-y-12 mb-16">
        {steps.map((step, index) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"
          >
            {/* Step Content */}
            <div className={`
              ${index % 2 === 1 ? 'lg:order-2' : ''
            }`}
            >
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold mr-4">
                  {step.number}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {step.title}
                </h2>
              </div>

              <p className="text-lg text-gray-600 mb-6">
                {step.description}
              </p>

              <ul className="space-y-3">
                {step.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircleIcon className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{detail}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual/Graphic */}
            <div className={`
              ${index % 2 === 1 ? 'lg:order-1' : ''
            }`}
            >
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-8 text-center">
                <div className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl font-bold text-white">
                    {step.number}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step {step.number}
                </h3>
                <p className="text-gray-600">
                  {step.title.split(' ')[0]}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Features Highlight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-blue-50 rounded-2xl p-8 mb-16"
      >
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          Why Our Process Works Better
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircleIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              99.9% Accuracy
            </h3>
            <p className="text-gray-600 text-sm">
              AI-powered verification with unmatched accuracy
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <PlayIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Under 10 Minutes
            </h3>
            <p className="text-gray-600 text-sm">
              Complete verification in minutes, not days
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircleIcon className="w-8 h-8 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">
              Bank-Level Security
            </h3>
            <p className="text-gray-600 text-sm">
              Military-grade encryption and blockchain audit trails
            </p>
          </div>
        </div>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Ready to Get Started?
        </h2>
        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands who have completed secure registration in minutes.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            Start Registration
            <ArrowRightIcon className="ml-2 w-5 h-5" />
          </Link>

          <Link
            to="/security"
            className="inline-flex items-center px-8 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200"
          >
            Learn About Security
            <ArrowRightIcon className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default HowItWorks;