import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BuildingOfficeIcon,
  AcademicCapIcon,
  DocumentTextIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const UseCases = () => {
  const governmentServices = [
    {
      title: 'Secure Property and Land Records Registration',
      description: 'Prevent fraudulent property transfers with blockchain-based immutable records.',
      benefits: [
        'Prevent fraudulent property transfers',
        'Remote verification for buyers and sellers',
        'Immutable blockchain records',
        'Instant title verification',
        'Reduced paperwork and processing time'
      ]
    },
    {
      title: 'Streamlined Business License and GST Registration',
      description: 'Register your business remotely with digital KYC verification.',
      benefits: [
        'Remote business registration',
        'Digital KYC verification',
        'Real-time validation with government databases',
        'Faster business onboarding',
        'Secure document storage'
      ]
    },
    {
      title: 'Remote Applications for Passports, PAN Cards, and Aadhaar Services',
      description: 'Apply for essential government documents from anywhere.',
      benefits: [
        'Apply from anywhere, anytime',
        'Biometric verification replaces physical visits',
        'Real-time application tracking',
        'Digital document submission',
        'Reduced processing times by 80%'
      ]
    }
  ];

  const educationalServices = [
    {
      title: 'Online Admissions and Remote Student Verification',
      description: 'Complete educational admissions remotely with secure verification.',
      benefits: [
        'Remote student onboarding',
        'Verify student credentials securely',
        'Prevent admission fraud',
        'Digital document verification',
        'Streamlined admission process'
      ]
    },
    {
      title: 'Secure Digital Submission and Verification of Documents',
      description: 'Submit academic documents digitally with verified credentials.',
      benefits: [
        'Paperless document submission',
        'Verified academic credentials',
        'Secure transcript requests',
        'Digital certificate verification',
        'Centralized student records'
      ]
    },
    {
      title: 'Real-time Tracking of Application Status',
      description: 'Track your educational applications with complete transparency.',
      benefits: [
        'Live status updates',
        'Transparent processing stages',
        'SMS/email notifications',
        'Complete audit trail',
        'Reduced student anxiety'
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
          Who Can Use This System?
        </h1>
        <p className="text-xl text-gray-600 max-w-4xl mx-auto">
          Our secure registration platform serves diverse needs across government and educational sectors.
        </p>
      </motion.div>

      {/* Government Services */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-16"
      >
        <div className="flex items-center mb-8">
          <BuildingOfficeIcon className="h-8 w-8 text-blue-600 mr-4" />
          <h2 className="text-3xl font-bold text-gray-900">
            For Government Services
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {governmentServices.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300"
            >
              <div className="mb-6">
                <DocumentTextIcon className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-bold text-gray-900">
                  {service.title}
                </h3>
              </div>

              <p className="text-gray-600 mb-6">
                {service.description}
              </p>

              <ul className="space-y-3">
                {service.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-sm text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Educational Services */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-16"
      >
        <div className="flex items-center mb-8">
          <AcademicCapIcon className="h-8 w-8 text-blue-600 mr-4" />
          <h2 className="text-3xl font-bold text-gray-900">
            For Educational Institutions
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {educationalServices.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300"
            >
              <div className="mb-6">
                <DocumentTextIcon className="h-8 w-8 text-blue-600 mb-4" />
                <h3 className="text-xl font-bold text-gray-900">
                  {service.title}
                </h3>
              </div>

              <p className="text-gray-600 mb-6">
                {service.description}
              </p>

              <ul className="space-y-3">
                {service.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start">
                    <div className="w-4 h-4 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-sm text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* CTA Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-12 text-center"
      >
        <h2 className="text-3xl font-bold text-white mb-4">
          Ready to Transform Your Registration Process?
        </h2>
        <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
          Join government agencies and educational institutions using our secure biometric system.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200"
          >
            Start Using Our System
            <ArrowRightIcon className="ml-2 w-5 h-5" />
          </Link>

          <Link
            to="/about"
            className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            Learn More
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default UseCases;