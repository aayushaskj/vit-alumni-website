'use client';

import { motion } from 'framer-motion';

export default function JobsPage() {
  return (
    <section className="section bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-4">Jobs & Internships</h1>
          <p className="text-lg text-neutral-600">
            Access exclusive job opportunities and internships for VIT alumni.
          </p>
          <div className="mt-8 p-8 bg-neutral-50 rounded-lg">
            <p className="text-neutral-600">Jobs feature coming soon...</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
