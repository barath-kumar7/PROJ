import React from 'react';
import { motion } from 'framer-motion';

const Profile = () => {
  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Profile Settings
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your account settings and preferences
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-xl shadow-sm p-8 border border-gray-200 text-center"
      >
        <h3 className="text-xl font-semibold text-gray-900 mb-4">
          Profile Management
        </h3>
        <p className="text-gray-600">
          Profile management features coming soon.
        </p>
      </motion.div>
    </div>
  );
};

export default Profile;