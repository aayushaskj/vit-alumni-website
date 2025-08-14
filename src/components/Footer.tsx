import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import Logo from './Logo';

const Footer: React.FC = () => {
  return (
    <footer className="text-white pt-16 pb-8" style={{ backgroundColor: '#082149' }}>
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Logo />
              <span className="text-xl font-bold">VIT Alumni Association</span>
            </div>
            <p className="text-neutral-300 text-sm max-w-xs">
              Connecting over 100,000 VIT alumni worldwide through networking, mentorship, and exclusive opportunities.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/network" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Alumni Network</Link></li>
              <li><Link to="/jobs" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Jobs & Internships</Link></li>
              <li><Link to="/office-bearers" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Office Bearers</Link></li>
              <li><Link to="/alumni-map" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Alumni Map</Link></li>
              <li><Link to="/offers" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Exclusive Offers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin size={18} className="mr-2 mt-1 text-primary-500" />
                <span className="text-neutral-200 font-medium">VIT University, Vellore - 632014, Tamil Nadu, India</span>
              </li>
              <li className="flex items-center">
                <Mail size={18} className="mr-2 text-secondary-500" />
                <span className="text-neutral-200 font-medium">contact@vitalumni.com</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-neutral-700 my-8" />

        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <p className="text-neutral-400 text-sm">
            &copy; {new Date().getFullYear()} VIT Alumni Association. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;