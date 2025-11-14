import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheckIcon,
  GlobeAltIcon,
  BoltIcon,
  FingerPrintIcon,
  CheckCircleIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  DocumentTextIcon,
  PlayIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';

const Homepage = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const staggerChildren = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const benefits = [
    {
      icon: GlobeAltIcon,
      title: 'Register from Anywhere',
      description: 'Save time and travel. No need to visit physical offices.',
      features: [
        'Complete registration from your home or office',
        '24/7 availability for maximum convenience',
        'Eliminate geographical barriers completely',
        'Perfect for users in remote areas'
      ]
    },
    {
      icon: ShieldCheckIcon,
      title: 'Advanced Security',
      description: 'We protect your identity with multi-factor authentication and biometric verification.',
      features: [
        'Military-grade encryption for all data',
        'Multi-layer security verification process',
        'Real-time fraud detection systems',
        'Full compliance with data protection regulations'
      ]
    },
    {
      icon: BoltIcon,
      title: 'Fast & Automated',
      description: 'Get verified quickly with an automated process that reduces delays.',
      features: [
        'Process completes in minutes, not days',
        'AI-powered verification technology',
        'Instant confirmation and approval',
        'Reduce administrative overhead by 80%'
      ]
    },
    {
      icon: FingerPrintIcon,
      title: 'Fraud-Proof',
      description: 'Our system uses ID verification and liveness checks to prevent fake registrations.',
      features: [
        'Liveness detection prevents photo spoofing',
        'Cross-verification with official databases',
        'Blockchain-based audit trail',
        'Zero tolerance for duplicate registrations'
      ]
    }
  ];

  const useCases = [
    {
      icon: BuildingOfficeIcon,
      title: 'Government Services',
      items: [
        'Secure Property and Land Records Registration',
        'Streamlined Business License and GST Registration',
        'Remote Applications for Passports, PAN Cards, and Aadhaar Services'
      ]
    },
    {
      icon: AcademicCapIcon,
      title: 'Educational Institutions',
      items: [
        'Online Admissions and Remote Student Verification',
        'Secure Digital Submission and Verification of Documents',
        'Real-time Tracking of Application Status'
      ]
    }
  ];

  const stats = [
    { label: 'Verification Accuracy', value: '99.9%', suffix: '' },
    { label: 'Processing Time Reduction', value: '80', suffix: '%' },
    { label: 'Successful Registrations', value: '500K+', suffix: '' },
    { label: 'System Availability', value: '24/7', suffix: '' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <motion.div {...fadeInUp} className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-6xl font-bold text-white mb-6"
            >
              Your Identity, Verified Instantly
              <br />
              <span className="text-blue-200">Anywhere, Anytime.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto"
            >
              Register for services from anywhere, securely and instantly. No more paperwork or in-person visits.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                Start Your Secure Registration
                <ArrowRightIcon className="ml-2 w-5 h-5" />
              </Link>

              <Link
                to="/how-it-works"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-700 transform hover:scale-105 transition-all duration-200"
              >
                <PlayIcon className="mr-2 w-5 h-5" />
                How It Works
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mt-8 w-64 h-64 bg-blue-400 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-8 w-96 h-96 bg-indigo-400 rounded-full opacity-20 blur-3xl"></div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our System?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the future of secure digital registration with our cutting-edge biometric verification system.
            </p>
          </motion.div>

          <motion.div {...staggerChildren} className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative"
              >
                <div className="bg-white p-8 rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors duration-300">
                    <benefit.icon className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors duration-300" />
                  </div>

                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {benefit.title}
                  </h3>

                  <p className="text-gray-600 mb-4">
                    {benefit.description}
                  </p>

                  <ul className="space-y-2">
                    {benefit.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start">
                        <CheckCircleIcon className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-600">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-blue-600 mb-2">
                  {stat.value}
                  <span className="text-2xl text-gray-500">{stat.suffix}</span>
                </div>
                <div className="text-gray-600 font-medium">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Who Can Use This System?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our secure registration platform serves diverse needs across government and educational sectors.
            </p>
          </motion.div>

          <motion.div {...staggerChildren} className="grid md:grid-cols-2 gap-12">
            {useCases.map((useCase, index) => (
              <motion.div
                key={useCase.title}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="bg-gray-50 p-8 rounded-2xl"
              >
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                    <useCase.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    {useCase.title}
                  </h3>
                </div>

                <ul className="space-y-4">
                  {useCase.items.map((item, idx) => (
                    <li key={idx} className="flex items-start">
                      <DocumentTextIcon className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="text-center mt-12"
          >
            <Link
              to="/use-cases"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200"
            >
              Explore All Use Cases
              <ArrowRightIcon className="ml-2 w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeInUp}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Experience Secure Registration?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of users who have already registered securely from anywhere.
            </p>
            <Link
              to="/register"
              className="inline-flex items-center px-8 py-4 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transform hover:scale-105 transition-all duration-200 shadow-xl"
            >
              Start Your Secure Registration
              <ArrowRightIcon className="ml-2 w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Homepage;