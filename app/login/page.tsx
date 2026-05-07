'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { SignIn } from '@clerk/nextjs';
import { useEffect } from 'react';

export default function LoginPage() {
  const { isSignedIn, isLoaded } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace('/profile');
    }
  }, [isLoaded, isSignedIn, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-neutral-800">VIT Alumni Association</h1>
          <p className="text-neutral-600">Connect with your alma mater</p>
        </div>

        <div className="flex justify-center w-full">
          <SignIn
            routing="hash"
            signUpUrl="/login?mode=signup"
            fallbackRedirectUrl="/profile"
            appearance={{
              elements: {
                rootBox: 'w-full',
                card: 'shadow-none border border-gray-200',
                formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-sm normal-case',
              },
            }}
          />
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-500">
            By using VIT Alumni Network, you agree to our{' '}
            <a href="/terms" className="text-primary-600 hover:text-primary-700">Terms</a>
            {' '}and{' '}
            <a href="/privacy" className="text-primary-600 hover:text-primary-700">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
