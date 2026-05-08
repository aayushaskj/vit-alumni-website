'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Users, Briefcase, MapPin, Award,
  GraduationCap, Building, Globe, Gift
} from 'lucide-react';

interface Stats {
  total_alumni: string;
  total_companies: string;
  total_countries: string;
  total_cities: string;
  active_jobs: string;
  upcoming_events: string;
}

const Home: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.ok ? r.json() : null)
      .then((d) => setStats(d))
      .catch(() => {});
  }, []);

  // Show real numbers when we have real data, friendly fallback when starting fresh.
  const alumniCount = stats ? Number(stats.total_alumni) : 0;
  const companiesCount = stats ? Number(stats.total_companies) : 0;
  const countriesCount = stats ? Number(stats.total_countries) : 0;
  const jobsCount = stats ? Number(stats.active_jobs) : 0;

  // Format: show "+" suffix once we cross thresholds; otherwise show real count.
  const fmtAlumni = alumniCount >= 100 ? `${Math.floor(alumniCount / 100) * 100}+` : String(alumniCount);
  const fmtCompanies = companiesCount >= 50 ? `${Math.floor(companiesCount / 50) * 50}+` : String(companiesCount);
  const fmtCountries = countriesCount >= 5 ? `${countriesCount}+` : String(countriesCount);

  return (
    <>
      {/* Hero Section */}
      <section className="relative text-white py-24 overflow-hidden" style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}>
        <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/267885/pexels-photo-267885.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')] opacity-15 bg-cover bg-center"></div>
        <div className="container-custom relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                VIT Alumni Network
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-white font-medium">
                The home for VIT alumni — connect with classmates, find jobs through real referrals, attend city meetups, and mentor the next batch.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/login" className="btn text-white hover:bg-secondary-600" style={{ backgroundColor: '#F28C28' }}>
                  Join the Network
                </Link>
                <Link href="/network" className="btn bg-transparent border-2 border-white hover:bg-white/10 text-white">
                  Explore Alumni Directory
                </Link>
              </div>
            </motion.div>
            <motion.div
              className="relative flex justify-center lg:justify-end"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              <div className="relative">
                <div className="bg-white shadow-lg rounded-lg p-5 max-w-sm">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#f0f4ff' }}>
                      <GraduationCap size={32} style={{ color: '#0A2A5E' }} />
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ color: '#0A2A5E' }}>{fmtAlumni}</h3>
                      <p className="text-neutral-600 text-sm">Alumni on the platform</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#fffbf0' }}>
                      <Building size={32} style={{ color: '#F28C28' }} />
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ color: '#0A2A5E' }}>{fmtCompanies}</h3>
                      <p className="text-neutral-600 text-sm">Companies represented</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Globe size={32} className="text-accent-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ color: '#0A2A5E' }}>{fmtCountries}</h3>
                      <p className="text-neutral-600 text-sm">Countries</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#f0f4ff' }}>
                      <Award size={32} style={{ color: '#0A2A5E' }} />
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ color: '#0A2A5E' }}>{jobsCount}</h3>
                      <p className="text-neutral-600 text-sm">Active jobs with referrals</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -left-4 w-24 h-24 rounded-full z-[-1]" style={{ backgroundColor: '#F28C28' }}></div>
                <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-accent-500 rounded-full z-[-1]"></div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: '#0A2A5E' }}>Connect with the VIT Community</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              The VIT Alumni Association offers exclusive resources and opportunities for our global network of alumni
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div
              className="card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4" style={{ backgroundColor: '#f0f4ff' }}>
                <Users size={24} style={{ color: '#0A2A5E' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#0A2A5E' }}>Alumni Network</h3>
              <p className="text-neutral-600 mb-4">
                Connect with fellow VITians around the world through our comprehensive networking directory
              </p>
              <Link href="/network" className="font-medium inline-flex items-center" style={{ color: '#0A2A5E' }}>
                Explore the network
                <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </motion.div>

            <motion.div
              className="card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4" style={{ backgroundColor: '#f0f4ff' }}>
                <Briefcase size={24} style={{ color: '#0A2A5E' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#0A2A5E' }}>Jobs & Referrals</h3>
              <p className="text-neutral-600 mb-4">
                Access exclusive job opportunities and request referrals from fellow alumni in top companies
              </p>
              <Link href="/jobs" className="font-medium inline-flex items-center" style={{ color: '#0A2A5E' }}>
                View opportunities
                <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </motion.div>

            <motion.div
              className="card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4" style={{ backgroundColor: '#f0f4ff' }}>
                <MapPin size={24} style={{ color: '#0A2A5E' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#0A2A5E' }}>Alumni Map</h3>
              <p className="text-neutral-600 mb-4">
                Discover VIT alumni presence globally with our interactive alumni map showing top cities
              </p>
              <Link href="/alumni-map" className="font-medium inline-flex items-center" style={{ color: '#0A2A5E' }}>
                Explore the map
                <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </motion.div>

            <motion.div
              className="card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <div className="p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4" style={{ backgroundColor: '#f0f4ff' }}>
                <Gift size={24} style={{ color: '#0A2A5E' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: '#0A2A5E' }}>Exclusive Offers</h3>
              <p className="text-neutral-600 mb-4">
                Enjoy exclusive benefits and special offers available only to VIT alumni and students
              </p>
              <Link href="/offers" className="font-medium inline-flex items-center" style={{ color: '#0A2A5E' }}>
                View offers
                <svg className="w-4 h-4 ml-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mentorship Section */}
      <section className="section bg-neutral-50">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.img
                src="https://images.pexels.com/photos/7096/people-woman-coffee-meeting.jpg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                alt="VIT Alumni Mentorship"
                className="rounded-lg shadow-lg object-cover w-full h-[400px]"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: '#0A2A5E' }}>Join Our Mentorship Program</h2>
              <p className="text-neutral-600 mb-6">
                Share your knowledge and experience with the next generation of VITians or receive guidance from accomplished alumni in your field.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start">
                  <div className="p-2 rounded-full mr-4 mt-1" style={{ backgroundColor: '#fffbf0' }}>
                    <svg className="w-4 h-4" style={{ color: '#F28C28' }} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: '#0A2A5E' }}>Become a Mentor</h4>
                    <p className="text-neutral-600 text-sm">Guide students and young alumni with your industry expertise</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="p-2 rounded-full mr-4 mt-1" style={{ backgroundColor: '#fffbf0' }}>
                    <svg className="w-4 h-4" style={{ color: '#F28C28' }} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: '#0A2A5E' }}>Apply as a Mentee</h4>
                    <p className="text-neutral-600 text-sm">Receive personalized guidance for your career development</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="p-2 rounded-full mr-4 mt-1" style={{ backgroundColor: '#fffbf0' }}>
                    <svg className="w-4 h-4" style={{ color: '#F28C28' }} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold" style={{ color: '#0A2A5E' }}>Flexible Commitment</h4>
                    <p className="text-neutral-600 text-sm">Choose your level of involvement based on your availability</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <Link href="/mentorship" className="btn btn-primary">
                  Join as Mentor
                </Link>
                <button className="btn btn-outline opacity-50 cursor-not-allowed" style={{ borderColor: '#0A2A5E', color: '#0A2A5E' }}>
                  Coming Soon
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section text-white" style={{ backgroundColor: '#0A2A5E' }}>
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-white">Join the VIT Alumni Network Today</h2>
            <p className="text-xl text-white/80 mb-8">
              Connect with fellow alumni, access exclusive benefits, and stay connected with your alma mater
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/login" className="btn text-white hover:bg-secondary-600" style={{ backgroundColor: '#F28C28' }}>
                Create Your Alumni Profile
              </Link>
              <Link href="/network" className="btn bg-transparent border-2 border-white hover:bg-white/10 text-white">
                Explore the Network
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
