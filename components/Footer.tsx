'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';
import Logo from './Logo';

const Footer = () => {
  return (
    <footer className="text-white pt-16 pb-8" style={{ backgroundColor: '#082149' }}>
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-baseline space-x-2">
              <Logo />
              <span className="text-xl font-bold">VIT Alumni Association</span>
              <span className="text-[11px] uppercase tracking-wider text-white/55 font-medium">(not official)</span>
            </div>
            <p className="text-neutral-300 text-sm max-w-xs">
              An independent community for VITians — not affiliated with or endorsed by VIT University.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/network" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Alumni Network</Link></li>
              <li><Link href="/jobs" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Jobs & Internships</Link></li>
              <li><Link href="/alumni-map" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Alumni Map</Link></li>
              <li><Link href="/offers" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Perks</Link></li>
              <li><Link href="/events" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Events</Link></li>
              <li><Link href="/mentorship" className="text-neutral-200 hover:text-white transition-colors duration-200 font-medium">Mentorship</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-white">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-center">
                <Mail size={18} className="mr-2 text-secondary-500" />
                <a href="mailto:contact@vitalumni.com" className="text-neutral-200 font-medium hover:text-white transition-colors">
                  contact@vitalumni.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <hr className="border-neutral-700 my-8" />

        <div className="rounded-lg border border-white/10 bg-white/5 p-5 mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-2">
            Disclaimer
          </p>
          <p className="text-neutral-300 text-sm leading-relaxed max-w-3xl">
            This is a student/alumni-designed website built with the simple intent of connecting
            VITians. It has nothing to do with the official VITAA run by the college. That said,
            we&apos;d love it if VITAA takes inspiration from this and builds a platform that helps
            connect more VITians — they&apos;re better suited, trusted, funded, and positioned than us
            to do so.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <p className="text-neutral-400 text-sm">
            &copy; {new Date().getFullYear()} VIT Alumni Association (not official). An independent community by VITians.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
