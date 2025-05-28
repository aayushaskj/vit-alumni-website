import React, { useState } from 'react';
import { UserCircle, Lock, Eye, EyeOff, Mail, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const toggleForm = () => {
    setIsLogin(!isLogin);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-neutral-900">
            {isLogin ? 'Sign in to your account' : 'Create your alumni profile'}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            {isLogin 
              ? 'Access exclusive alumni benefits and opportunities' 
              : 'Join the global community of VIT alumni'}
          </p>
        </div>
        
        <div className="mt-8 bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="flex justify-center mb-6">
            <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
              {isLogin ? (
                <UserCircle size={32} className="text-primary-600" />
              ) : (
                <UserCheck size={32} className="text-primary-600" />
              )}
            </div>
          </div>
          
          <form className="space-y-6">
            {!isLogin && (
              <>
                <div>
                  <label htmlFor="fullName" className="block text-sm font-medium text-neutral-700">
                    Full Name
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <UserCircle size={18} className="text-neutral-500" />
                    </div>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      className="bg-neutral-50 focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-md"
                      placeholder="John Doe"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="graduationYear" className="block text-sm font-medium text-neutral-700">
                    Graduation Year
                  </label>
                  <div className="mt-1">
                    <select
                      id="graduationYear"
                      name="graduationYear"
                      className="bg-neutral-50 focus:ring-primary-500 focus:border-primary-500 block w-full py-2 px-3 border border-neutral-300 rounded-md"
                    >
                      <option value="">Select Year</option>
                      {Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i).map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="degree" className="block text-sm font-medium text-neutral-700">
                    Degree Program
                  </label>
                  <div className="mt-1">
                    <select
                      id="degree"
                      name="degree"
                      className="bg-neutral-50 focus:ring-primary-500 focus:border-primary-500 block w-full py-2 px-3 border border-neutral-300 rounded-md"
                    >
                      <option value="">Select Degree</option>
                      <option value="btech">B.Tech</option>
                      <option value="mtech">M.Tech</option>
                      <option value="mba">MBA</option>
                      <option value="phd">Ph.D</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
                Email address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail size={18} className="text-neutral-500" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="bg-neutral-50 focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-3 py-2 border border-neutral-300 rounded-md"
                  placeholder="alumni@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock size={18} className="text-neutral-500" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  className="bg-neutral-50 focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 pr-10 py-2 border border-neutral-300 rounded-md"
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <button
                    type="button"
                    onClick={togglePasswordVisibility}
                    className="text-neutral-500 hover:text-neutral-700 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-neutral-700">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
                    Forgot your password?
                  </a>
                </div>
              </div>
            )}

            <div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                {isLogin ? 'Sign in' : 'Create Account'}
              </motion.button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-neutral-500">
                  Or
                </span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button 
                onClick={toggleForm}
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                {isLogin ? 'Create a new account' : 'Sign in to existing account'}
              </button>
            </div>
          </div>
        </div>
        
        <p className="mt-8 text-center text-sm text-neutral-600">
          By signing in, you agree to the{' '}
          <a href="#" className="font-medium text-primary-600 hover:underline">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="font-medium text-primary-600 hover:underline">
            Privacy Policy
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;