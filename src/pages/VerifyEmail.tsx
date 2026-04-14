import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Mail, CheckCircle, AlertCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const VerifyEmail: React.FC = () => {
  const { firebaseUser, user, resendVerification, signOut, loading } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  // Nothing to verify if there's no signed-in user
  if (!firebaseUser) return <Navigate to="/login" replace />;

  // If already verified, or using Google (no verification needed), move on
  const providerId = firebaseUser.providerData[0]?.providerId;
  if (firebaseUser.emailVerified || providerId === 'google.com') {
    return <Navigate to={user?.onboardingCompleted ? '/profile' : '/onboarding'} replace />;
  }

  const handleResend = async () => {
    setError('');
    setSending(true);
    const { error: resendError } = await resendVerification();
    setSending(false);
    if (resendError) {
      setError(resendError.message);
    } else {
      setSent(true);
      setTimeout(() => setSent(false), 4000);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4"
      style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #fffbf0 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <div
            className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ backgroundColor: '#fffbf0' }}
          >
            <Mail size={32} style={{ color: '#F28C28' }} />
          </div>

          <h1 className="text-2xl font-bold text-neutral-800 mb-2">Verify your email</h1>
          <p className="text-neutral-600 mb-6">
            We sent a verification link to{' '}
            <span className="font-medium">{firebaseUser.email}</span>. Click the link, then come
            back and refresh this page.
          </p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-start text-left">
              <AlertCircle size={18} className="text-red-500 mr-2 mt-0.5 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {sent && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-start text-left">
              <CheckCircle size={18} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
              <span className="text-green-700 text-sm">Verification email sent again.</span>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary py-3 font-semibold"
            >
              I've verified — reload
            </button>
            <button
              onClick={handleResend}
              disabled={sending}
              className="btn btn-outline py-3 font-semibold disabled:opacity-50"
            >
              {sending ? 'Sending…' : 'Resend verification email'}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-neutral-200 flex flex-col gap-2 text-sm">
            <p className="text-neutral-500">
              Skip verification for now?{' '}
              <Link to="/onboarding" className="text-primary-600 hover:text-primary-700 font-medium">
                Continue to onboarding
              </Link>
            </p>
            <button
              onClick={signOut}
              className="inline-flex items-center justify-center text-neutral-500 hover:text-neutral-700"
            >
              <LogOut size={14} className="mr-1" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
