'use client';

import { motion } from 'framer-motion';

export default function NetworkPage() {
  return (
    <section className="section bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-4">Alumni Network</h1>
          <p className="text-lg text-neutral-600">
            Discover and connect with thousands of VIT alumni worldwide.
          </p>
          <div className="mt-8 p-8 bg-neutral-50 rounded-lg">
            <p className="text-neutral-600">Network feature coming soon...</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
