import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';
import Logo from './Logo';

const Footer: React.FC = () => {
  return (
    <footer className="text-white pt-16 pb-8" style={{ backgroundColor: '#082149' }}>
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Logo />
              <span className="text-xl font-bold">VIT Alumni Association</span>
            </div>
            <p className="text-neutral-300 text-sm max-w-xs">
              Connecting over 100,000 VIT alumni worldwide through networking, mentorship, and exclusive opportunities.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="p-2 bg-neutral-700 rounded-full hover:bg-primary-600 transition-colors duration-200">
                <Facebook size={16} />
              </a>
              <a href="#" className="p-2 bg-neutral-700 rounded-full hover:bg-secondary-500 transition-colors duration-200">
                <Twitter size={16} />
              </a>
              <a href="#" className="p-2 bg-neutral-700 rounded-full hover:bg-secondary-500 transition-colors duration-200">
                <Linkedin size={16} />
              </a>
              <a href="#" className="p-2 bg-neutral-700 rounded-full hover:bg-secondary-500 transition-colors duration-200">
                <Instagram size={16} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/network" className="text-neutral-300 hover:text-white transition-colors duration-200">Alumni Network</Link></li>
              <li><Link to="/jobs" className="text-neutral-300 hover:text-white transition-colors duration-200">Jobs & Internships</Link></li>
              <li><Link to="/mentorship" className="text-neutral-300 hover:text-white transition-colors duration-200">Mentorship</Link></li>
              <li><Link to="/office-bearers" className="text-neutral-300 hover:text-white transition-colors duration-200">Office Bearers</Link></li>
              <li><Link to="/alumni-map" className="text-neutral-300 hover:text-white transition-colors duration-200">Alumni Map</Link></li>
              <li><Link to="/offers" className="text-neutral-300 hover:text-white transition-colors duration-200">Exclusive Offers</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Resources</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">Events Calendar</a></li>
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">News & Updates</a></li>
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">Photo Gallery</a></li>
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">Publications</a></li>
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">FAQs</a></li>
              <li><a href="#" className="text-neutral-300 hover:text-white transition-colors duration-200">Support</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin size={18} className="mr-2 mt-1 text-primary-500" />
                <span className="text-neutral-300">VIT University, Vellore - 632014, Tamil Nadu, India</span>
              </li>
              <li className="flex items-center">
                <Phone size={18} className="mr-2 text-secondary-500" />
                <span className="text-neutral-300">+91 416 220 2020</span>
              </li>
              <li className="flex items-center">
                <Mail size={18} className="mr-2 text-secondary-500" />
                <span className="text-neutral-300">alumni@vit.ac.in</span>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-neutral-700 my-8" />

        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <p className="text-neutral-400 text-sm">
            &copy; {new Date().getFullYear()} VIT Alumni Association. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a href="#" className="text-neutral-400 text-sm hover:text-white transition-colors duration-200">Privacy Policy</a>
            <a href="#" className="text-neutral-400 text-sm hover:text-white transition-colors duration-200">Terms of Service</a>
            <a href="#" className="text-neutral-400 text-sm hover:text-white transition-colors duration-200">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;