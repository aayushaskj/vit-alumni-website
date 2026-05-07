'use client';

import { motion } from 'framer-motion';

export default function AlumniMapPage() {
  return (
    <section className="section bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-4">Alumni Map</h1>
          <p className="text-lg text-neutral-600">
            Explore where VIT alumni are located around the globe.
          </p>
          <div className="mt-8 p-8 bg-neutral-50 rounded-lg">
            <p className="text-neutral-600">Alumni Map feature coming soon...</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
