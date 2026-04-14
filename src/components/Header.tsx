import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    setIsProfileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  const navigationItems = [
    { name: 'Home', href: '/' },
    { name: 'Alumni Network', href: '/network' },
    { name: 'Jobs & Internships', href: '/jobs' },
    { name: 'Office Bearers', href: '/office-bearers' },
    { name: 'Alumni Map', href: '/alumni-map' },
    { name: 'Exclusive Offers', href: '/offers' },
  ];

  return (
    <header className="shadow-sm sticky top-0 z-50" style={{ backgroundColor: '#0A2A5E' }}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center space-x-3">
            <Logo />
            <div className="hidden md:block">
              <span className="text-xl font-bold text-white">VIT Alumni Association</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-full hover:bg-primary-700 transition-colors duration-200"
                >
                  <div className="w-8 h-8 bg-secondary-500 rounded-full flex items-center justify-center overflow-hidden">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={16} className="text-white" />
                    )}
                  </div>
                  <span className="hidden md:block text-white font-medium">
                    {user.fullName || user.email}
                  </span>
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-neutral-200 py-1"
                    >
                      <Link
                        to="/profile"
                        className="block px-4 py-2 hover:bg-neutral-100 transition-colors duration-200"
                        style={{ color: '#0A2A5E' }}
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        My Profile
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 hover:bg-neutral-100 transition-colors duration-200 flex items-center"
                        style={{ color: '#0A2A5E' }}
                      >
                        <LogOut size={16} className="mr-2" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?mode=register"
                  className="btn btn-primary"
                >
                  Join Network
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-md hover:bg-primary-700 transition-colors duration-200 text-white"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-neutral-200"
            >
              <nav className="py-4 space-y-2">
                {navigationItems.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className="block px-4 py-2 text-white hover:text-secondary-500 hover:bg-primary-700 rounded-md transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
                {!user && (
                  <div className="px-4 pt-4 border-t border-primary-700 space-y-2">
                    <Link
                      to="/login"
                      className="block w-full text-center btn btn-outline"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/login?mode=register"
                      className="block w-full text-center btn btn-primary"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Join Network
                    </Link>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;