import React from 'react';
import { populateFirebaseWithSampleData } from '../utils/sampleData';

const DevTools: React.FC = () => {
  const handlePopulateData = async () => {
    if (window.confirm('This will add sample alumni data to Firebase. Continue?')) {
      const result = await populateFirebaseWithSampleData();
      if (result.success) {
        alert('Sample data added successfully! Refresh the Alumni Network page to see the data.');
      } else {
        alert('Error adding sample data: ' + (result.error?.message || 'Unknown error'));
      }
    }
  };

  // Only show in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-neutral-800 text-white p-4 rounded-lg shadow-lg">
        <h3 className="text-sm font-semibold mb-2">Dev Tools</h3>
        <button
          onClick={handlePopulateData}
          className="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1 rounded text-sm"
        >
          Add Sample Alumni Data
        </button>
      </div>
    </div>
  );
};

export default DevTools;