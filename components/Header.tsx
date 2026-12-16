'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, X, User, LogOut, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser, SignOutButton } from '@clerk/nextjs';
import Logo from './Logo';
import { useAuthContext } from './AuthContext';
import NotificationsBell from './NotificationsBell';
import MessagesIcon from './MessagesIcon';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const { user: clerkUser, isLoaded } = useUser();
  const { user } = useAuthContext();
  const router = useRouter();

  const navigationItems = [
    { name: 'Network', href: '/network' },
    { name: 'Jobs', href: '/jobs' },
    { name: 'Events', href: '/events' },
    { name: 'Mentorship', href: '/mentorship' },
    ...(clerkUser ? [{ name: 'Referrals', href: '/referrals' }] : []),
    { name: 'Alumni Map', href: '/alumni-map' },
    { name: 'Perks', href: '/offers' },
  ];

  // Render the header shell immediately instead of returning null while
  // Clerk loads — otherwise pages first paint with no header at all.
  if (!isLoaded) {
    return (
      <header className="shadow-sm sticky top-0 z-50" style={{ backgroundColor: '#0A2A5E' }}>
        <div className="container-custom">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link href="/" className="flex items-center space-x-3">
              <Logo />
              <div className="hidden md:flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">VIT Alumni Association</span>
                <span className="text-[11px] uppercase tracking-wider text-white/55 font-medium">(not official)</span>
              </div>
            </Link>
            <nav className="hidden lg:flex items-center space-x-8">
              {navigationItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
            <Link
              href="/login"
              className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="shadow-sm sticky top-0 z-50" style={{ backgroundColor: '#0A2A5E' }}>
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link href="/" className="flex items-center space-x-3">
            <Logo />
            <div className="hidden md:flex items-baseline gap-2">
              <span className="text-xl font-bold text-white">VIT Alumni Association</span>
              <span className="text-[11px] uppercase tracking-wider text-white/55 font-medium">(not official)</span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center space-x-8">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center space-x-2">
            {clerkUser && <MessagesIcon />}
            {clerkUser && <NotificationsBell />}
            {clerkUser ? (
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center space-x-2 p-2 rounded-full hover:bg-primary-700 transition-colors duration-200"
                >
                  <div className="w-8 h-8 bg-secondary-500 rounded-full flex items-center justify-center">
                    <User size={16} className="text-white" />
                  </div>
                  <span className="hidden md:block text-white font-medium">
                    {user?.fullName || clerkUser?.emailAddresses?.[0]?.emailAddress}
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
                        href="/profile"
                        className="block px-4 py-2 hover:bg-neutral-100 transition-colors duration-200"
                        style={{ color: '#0A2A5E' }}
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        My Profile
                      </Link>
                      <Link
                        href="/referrals"
                        className="block px-4 py-2 hover:bg-neutral-100 transition-colors duration-200"
                        style={{ color: '#0A2A5E' }}
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        My Referrals
                      </Link>
                      <Link
                        href="/settings"
                        className="block px-4 py-2 hover:bg-neutral-100 transition-colors duration-200"
                        style={{ color: '#0A2A5E' }}
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        Settings
                      </Link>
                      <SignOutButton redirectUrl="/">
                        <button
                          className="w-full text-left px-4 py-2 hover:bg-neutral-100 transition-colors duration-200 flex items-center"
                          style={{ color: '#0A2A5E' }}
                        >
                          <LogOut size={16} className="mr-2" />
                          Sign Out
                        </button>
                      </SignOutButton>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  href="/login"
                  className="text-white hover:text-secondary-500 font-medium transition-colors duration-200"
                >
                  Sign In
                </Link>
                <Link
                  href="/login"
                  className="btn btn-primary"
                >
                  Join Network
                </Link>
              </div>
            )}

            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 rounded-md hover:bg-primary-700 transition-colors duration-200 text-white"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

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
                    href={item.href}
                    className="block px-4 py-2 text-white hover:text-secondary-500 hover:bg-primary-700 rounded-md transition-colors duration-200"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
                {clerkUser && (
                  <div className="px-4 pt-4 border-t border-primary-700 space-y-2">
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-white hover:text-secondary-500 hover:bg-primary-700 rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="block px-4 py-2 text-white hover:text-secondary-500 hover:bg-primary-700 rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Settings
                    </Link>
                    <SignOutButton redirectUrl="/">
                      <button
                        className="block w-full text-left px-4 py-2 text-white hover:text-secondary-500 hover:bg-primary-700 rounded-md transition-colors duration-200"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Sign Out
                      </button>
                    </SignOutButton>
                  </div>
                )}
                {!clerkUser && (
                  <div className="px-4 pt-4 border-t border-primary-700 space-y-2">
                    <Link
                      href="/login"
                      className="block w-full text-center px-4 py-2 rounded-md font-semibold border-2 border-white text-white hover:bg-white/10 transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/login"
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
