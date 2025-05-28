import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Users, Briefcase, MapPin, Award, 
  GraduationCap, Building, Globe, Gift 
} from 'lucide-react';

const Home: React.FC = () => {
  return (
    <>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-700 to-primary-800 text-white py-24 overflow-hidden">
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
              <p className="text-xl md:text-2xl mb-8 text-white/90">
                Connecting over 100,000 VITians across the globe for networking, mentorship, and exclusive opportunities
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/login" className="btn bg-white text-primary-700 hover:bg-neutral-100">
                  Join the Network
                </Link>
                <Link to="/network" className="btn bg-transparent border-2 border-white hover:bg-white/10">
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
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <GraduationCap size={32} className="text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-neutral-800 font-semibold">100,000+</h3>
                      <p className="text-neutral-600 text-sm">Alumni Worldwide</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Building size={32} className="text-secondary-600" />
                    </div>
                    <div>
                      <h3 className="text-neutral-800 font-semibold">500+</h3>
                      <p className="text-neutral-600 text-sm">Global Companies</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-accent-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Globe size={32} className="text-accent-600" />
                    </div>
                    <div>
                      <h3 className="text-neutral-800 font-semibold">65+</h3>
                      <p className="text-neutral-600 text-sm">Countries</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Award size={32} className="text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-neutral-800 font-semibold">40+</h3>
                      <p className="text-neutral-600 text-sm">Years of Excellence</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -left-4 w-24 h-24 bg-secondary-500 rounded-full z-[-1]"></div>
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
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Connect with the VIT Community</h2>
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
              <div className="bg-primary-100 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                <Users size={24} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Alumni Network</h3>
              <p className="text-neutral-600 mb-4">
                Connect with fellow VITians around the world through our comprehensive networking directory
              </p>
              <Link to="/network" className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center">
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
              <div className="bg-primary-100 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                <Briefcase size={24} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Jobs & Referrals</h3>
              <p className="text-neutral-600 mb-4">
                Access exclusive job opportunities and request referrals from fellow alumni in top companies
              </p>
              <Link to="/jobs" className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center">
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
              <div className="bg-primary-100 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                <MapPin size={24} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Alumni Map</h3>
              <p className="text-neutral-600 mb-4">
                Discover VIT alumni presence globally with our interactive alumni map showing top cities
              </p>
              <Link to="/alumni-map" className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center">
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
              <div className="bg-primary-100 p-3 rounded-full w-14 h-14 flex items-center justify-center mb-4">
                <Gift size={24} className="text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Exclusive Offers</h3>
              <p className="text-neutral-600 mb-4">
                Enjoy exclusive benefits and special offers available only to VIT alumni and students
              </p>
              <Link to="/offers" className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center">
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
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Join Our Mentorship Program</h2>
              <p className="text-neutral-600 mb-6">
                Share your knowledge and experience with the next generation of VITians or receive guidance from accomplished alumni in your field.
              </p>
              <div className="space-y-4 mb-8">
                <div className="flex items-start">
                  <div className="bg-secondary-100 p-2 rounded-full mr-4 mt-1">
                    <svg className="w-4 h-4 text-secondary-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold">Become a Mentor</h4>
                    <p className="text-neutral-600 text-sm">Guide students and young alumni with your industry expertise</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-secondary-100 p-2 rounded-full mr-4 mt-1">
                    <svg className="w-4 h-4 text-secondary-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold">Apply as a Mentee</h4>
                    <p className="text-neutral-600 text-sm">Receive personalized guidance for your career development</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-secondary-100 p-2 rounded-full mr-4 mt-1">
                    <svg className="w-4 h-4 text-secondary-600" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold">Flexible Commitment</h4>
                    <p className="text-neutral-600 text-sm">Choose your level of involvement based on your availability</p>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <Link to="/mentorship" className="btn btn-primary">
                  Join as Mentor
                </Link>
                <Link to="/mentorship" className="btn btn-outline">
                  Apply as Mentee
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Office Bearers Section */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Office Bearers Across Cities</h2>
            <p className="text-neutral-600 max-w-2xl mx-auto">
              Meet the dedicated alumni who lead our community chapters around the world
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {['San Francisco', 'New York', 'London'].map((city, index) => (
              <motion.div 
                key={city}
                className="card text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <div className="w-24 h-24 rounded-full bg-neutral-200 mx-auto mb-4 overflow-hidden">
                  <img 
                    src={`https://randomuser.me/api/portraits/${index % 2 === 0 ? 'men' : 'women'}/${index + 1}.jpg`}
                    alt={`Office Bearer ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-semibold mb-1">John Doe</h3>
                <p className="text-neutral-500 text-sm mb-2">President, {city} Chapter</p>
                <p className="text-neutral-600 mb-4">
                  Class of 2010, Computer Science
                </p>
                <button className="text-primary-600 font-medium hover:text-primary-700">
                  Connect →
                </button>
              </motion.div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/office-bearers" className="btn btn-primary">
              View All Office Bearers
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-primary-700 text-white">
        <div className="container-custom">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Join the VIT Alumni Network Today</h2>
            <p className="text-xl text-white/80 mb-8">
              Connect with fellow alumni, access exclusive benefits, and stay connected with your alma mater
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/login" className="btn bg-white text-primary-700 hover:bg-neutral-100">
                Create Your Alumni Profile
              </Link>
              <Link to="/network" className="btn bg-transparent border-2 border-white hover:bg-white/10">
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