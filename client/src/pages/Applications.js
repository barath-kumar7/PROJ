import React from 'react';
import { motion } from 'framer-motion';

const Applications = () => {
  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          My Applications
        </h1>
        <p className="text-gray-600 mt-2">
          Track and manage your service applications
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 text-center"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          No Applications Yet
        </h3>
        <p className="text-gray-600 mb-6">
          Start by submitting your first application for government services or educational admission.
        </p>
        <button
          onClick={() => window.location.href = '/dashboard'}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          Explore Services
        </button>
      </motion.div>
    </div>
  );
};

export default Applications;