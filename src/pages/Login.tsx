import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import AuthForm from '../components/AuthForm';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../lib/firebase';

const Login: React.FC = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const [authMode, setAuthMode] = useState<'login' | 'register'>(initialMode);
  const [justSignedUp, setJustSignedUp] = useState(false);

  useEffect(() => {
    setAuthMode(searchParams.get('mode') === 'register' ? 'register' : 'login');
  }, [searchParams]);

  const toggleMode = () => {
    const next = authMode === 'login' ? 'register' : 'login';
    setAuthMode(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'register') params.set('mode', 'register');
    else params.delete('mode');
    setSearchParams(params, { replace: true });
  };

  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow p-8 text-center">
          <h1 className="text-xl font-bold text-neutral-800 mb-2">Firebase not configured</h1>
          <p className="text-neutral-600 text-sm mb-4">
            Add your Firebase credentials to the <code>.env</code> file and restart the dev server.
            See <code>FIREBASE_SETUP.md</code> for instructions.
          </p>
          <Link to="/" className="text-primary-600 hover:text-primary-700 font-medium">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4" />
          <p className="text-neutral-600">Loading…</p>
        </div>
      </div>
    );
  }

  if (user) {
    // Send them where they intended, or to onboarding/profile
    const from =
      (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    if (!user.onboardingCompleted) return <Navigate to="/onboarding" replace />;
    return <Navigate to={from || '/profile'} replace />;
  }

  if (justSignedUp) {
    return <Navigate to="/verify-email" replace />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center py-12 px-4"
      style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #fffbf0 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ backgroundColor: '#0A2A5E' }}
            >
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#0A2A5E' }}>
              VIT Alumni Association
            </h1>
            <p className="text-neutral-600">Connect with your alma mater</p>
          </Link>
        </div>

        <AuthForm
          mode={authMode}
          onToggleMode={toggleMode}
          onSignedUp={() => setJustSignedUp(true)}
        />

        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-500">
            By {authMode === 'register' ? 'creating an account' : 'signing in'}, you agree to our{' '}
            <a href="#" className="text-primary-600 hover:text-primary-700">
              Terms
            </a>{' '}
            and{' '}
            <a href="#" className="text-primary-600 hover:text-primary-700">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
