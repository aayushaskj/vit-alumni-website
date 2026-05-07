// Clerk-powered auth form — replaces the old custom Supabase form.
// Clerk handles email verification, password rules, OAuth, etc. for us.

import React from 'react';
import { SignIn, SignUp } from '@clerk/clerk-react';

interface AuthFormProps {
  mode: 'signin' | 'signup';
}

const AuthForm: React.FC<AuthFormProps> = ({ mode }) => {
  return (
    <div className="flex justify-center w-full">
      {mode === 'signin' ? (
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
      ) : (
        <SignUp
          routing="hash"
          signInUrl="/login?mode=signin"
          fallbackRedirectUrl="/profile"
          appearance={{
            elements: {
              rootBox: 'w-full',
              card: 'shadow-none border border-gray-200',
              formButtonPrimary: 'bg-blue-600 hover:bg-blue-700 text-sm normal-case',
            },
          }}
        />
      )}
    </div>
  );
};

export default AuthForm;
