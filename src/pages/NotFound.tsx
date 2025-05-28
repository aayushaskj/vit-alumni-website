import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
      <h1 className="text-6xl font-bold text-primary-600 mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-6 text-center">Oops! Page not found</h2>
      <p className="text-neutral-600 max-w-lg text-center mb-8">
        The page you're looking for might have been moved, deleted, or never existed.
        Let's get you back to the alumni network.
      </p>
      <Link 
        to="/" 
        className="btn btn-primary inline-flex items-center"
      >
        <Home size={16} className="mr-2" />
        Back to Homepage
      </Link>
    </div>
  );
};

export default NotFound;