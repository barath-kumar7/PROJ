import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

const About = () => {
  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            About Faceless Registration System
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Revolutionizing digital identity verification with cutting-edge biometric technology
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-8 border border-gray-200 mb-16"
        >
          <div className="prose prose-lg max-w-none">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-600 mb-6">
              We are transforming how citizens and organizations handle registration processes. By combining advanced biometric technology
              with blockchain-based security, we eliminate paperwork, reduce fraud, and make registration accessible from anywhere.
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mb-4">The Problem We Solve</h2>
            <p className="text-gray-600 mb-4">
              Traditional registration systems are broken:
            </p>
            <ul className="space-y-2 text-gray-600 mb-6">
              <li>• Slow, manual processing taking weeks or months</li>
              <li>• Extensive paperwork and documentation requirements</li>
              <li>• Vulnerability to identity fraud and document forgery</li>
              <li>• Geographic limitations and accessibility barriers</li>
              <li>• Lack of transparency in processing decisions</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Solution</h2>
            <p className="text-gray-600 mb-6">
              Our faceless registration system addresses these challenges through:
            </p>
            <ul className="space-y-2 text-gray-600 mb-6">
              <li>• <strong>Biometric Verification:</strong> 99.9% accurate facial recognition with liveness detection</li>
              <li>• <strong>Data Encryption:</strong> Military-grade AES-256 encryption and zero-knowledge architecture</li>
              <li>• <strong>Blockchain Security:</strong> Immutable audit trails and transparent processing</li>
              <li>• <strong>Remote Access:</strong> Complete registration from anywhere with internet access</li>
              <li>• <strong>Instant Processing:</strong> AI-powered verification completes in minutes, not days</li>
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center bg-blue-50 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Ready to Experience the Future?
          </h2>
          <p className="text-gray-600 mb-6">
            Join thousands of users who have already registered securely from anywhere.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200"
          >
            Start Your Secure Registration
            <ArrowRightIcon className="ml-2 w-5 h-5" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default About;