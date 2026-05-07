'use client';

import { motion } from 'framer-motion';

export default function OfficeBearsPage() {
  return (
    <section className="section bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-4">Office Bearers</h1>
          <p className="text-lg text-neutral-600">
            Meet the leadership team of the VIT Alumni Association.
          </p>
          <div className="mt-8 p-8 bg-neutral-50 rounded-lg">
            <p className="text-neutral-600">Office Bearers information coming soon...</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
