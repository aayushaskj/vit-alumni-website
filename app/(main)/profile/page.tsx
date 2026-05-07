'use client';

import { useAuth as useClerkAuth } from '@clerk/nextjs';
import { redirect } from 'next/navigation';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useAuthContext } from '@/components/AuthContext';

export default function ProfilePage() {
  const { isSignedIn, isLoaded } = useClerkAuth();
  const { user, loading } = useAuthContext();
  const [isEditing, setIsEditing] = useState(false);

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    redirect('/login');
  }

  return (
    <section className="section bg-white">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl font-bold mb-4">My Profile</h1>
          <p className="text-lg text-neutral-600 mb-8">
            Manage your VIT alumni profile information.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6 border border-neutral-200">
                {user ? (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Name</label>
                      <p className="text-lg font-semibold">{user.fullName}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">Email</label>
                      <p className="text-lg">{user.email}</p>
                    </div>
                    {user.phoneNumber && (
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Phone</label>
                        <p className="text-lg">{user.phoneNumber}</p>
                      </div>
                    )}
                    {user.city && (
                      <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">City</label>
                        <p className="text-lg">{user.city}</p>
                      </div>
                    )}
                    <div className="pt-4 border-t">
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="btn btn-primary"
                      >
                        {isEditing ? 'Cancel' : 'Edit Profile'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-neutral-600">Loading profile information...</p>
                )}
              </div>
            </div>

            <div>
              <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
                <h3 className="text-lg font-semibold mb-4">Profile Completion</h3>
                {user && (
                  <>
                    <div className="w-full bg-neutral-200 rounded-full h-4 mb-2">
                      <div
                        className="bg-secondary-500 h-4 rounded-full transition-all duration-300"
                        style={{ width: `${user.profileCompletionPct}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-neutral-600">{user.profileCompletionPct}% complete</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
