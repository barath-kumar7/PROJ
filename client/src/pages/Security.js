import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ShieldCheckIcon,
  LockClosedIcon,
  ServerIcon,
  EyeIcon,
  CheckCircleIcon,
  CpuChipIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const Security = () => {
  const securityFeatures = [
    {
      icon: ShieldCheckIcon,
      title: 'Biometric Verification',
      description: 'We use facial recognition to confirm you are who you say you are, preventing duplicates.',
      details: [
        '99.9% accurate facial recognition',
        'Liveness detection prevents photo spoofing',
        'Multiple biometric checkpoints',
        'Cross-verification with official databases',
        'Continuous security monitoring'
      ]
    },
    {
      icon: LockClosedIcon,
      title: 'Data Encryption',
      description: 'All your personal data is "locked" and kept safe using advanced encryption.',
      details: [
        'AES-256 encryption for data at rest',
        'TLS 1.3 for data in transit',
        'Zero-knowledge architecture',
        'Regular security audits',
        'Compliance with global data protection standards'
      ]
    },
    {
      icon: ServerIcon,
      title: 'Transparent Audits',
      description: 'We use technology (like blockchain) to create a tamper-proof, transparent record.',
      details: [
        'Immutable blockchain ledger',
        'Complete audit trail for every action',
        'Real-time monitoring and alerts',
        'Regulatory compliance reporting',
        'Independent third-party audits'
      ]
    }
  ];

  const complianceBadges = [
    { name: 'GDPR Compliant', description: 'EU data protection regulation' },
    { name: 'ISO 27001', description: 'Information security management' },
    { name: 'SOC 2 Type II', description: 'Security controls assurance' },
    { name: 'NIST Framework', description: 'Cybersecurity standards' }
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
          Your Security is Our Priority
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          We built this system with security as the foundation, not an afterthought.
        </p>
      </motion.div>

      {/* Security Features */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
        {securityFeatures.map((feature, index) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200 hover:border-blue-300 transition-colors"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
              <feature.icon className="w-6 h-6 text-blue-600" />
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {feature.title}
            </h3>

            <p className="text-gray-600 mb-6">
              {feature.description}
            </p>

            <ul className="space-y-3">
              {feature.details.map((detail, idx) => (
                <li key={idx} className="flex items-start">
                  <CheckCircleIcon className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{detail}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* Compliance Badges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-50 rounded-2xl p-8 mb-16"
      >
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
          Compliance & Certifications
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {complianceBadges.map((badge, index) => (
            <motion.div
              key={badge.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="bg-white p-6 rounded-lg text-center hover:shadow-md transition-shadow"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CpuChipIcon className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                {badge.name}
              </h3>
              <p className="text-sm text-gray-600">
                {badge.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Security Metrics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-blue-600 rounded-2xl p-8 mb-16 text-white"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold mb-2">99.9%</div>
            <div className="text-blue-100">Verification Accuracy</div>
          </div>
          <div>
            <div className="text-4xl font-bold mb-2">Zero</div>
            <div className="text-blue-100">Security Breaches</div>
          </div>
          <div>
            <div className="text-4xl font-bold mb-2">24/7</div>
            <div className="text-blue-100">Monitoring</div>
          </div>
          <div>
            <div className="text-4xl font-bold mb-2">ISO</div>
            <div className="text-blue-100">Certified</div>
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
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Ready to Experience Secure Registration?
        </h2>
        <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
          Join thousands who trust our secure biometric verification system.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/register"
            className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            Get Started Now
          </Link>

          <Link
            to="/how-it-works"
            className="px-8 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200"
          >
            Learn More
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Security;