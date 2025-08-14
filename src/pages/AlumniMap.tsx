import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Users } from 'lucide-react';

const AlumniMap: React.FC = () => {
  const [activeCity, setActiveCity] = useState<string | null>(null);
  
  // Indian cities with alumni
  const indianCities = [
    { id: 1, name: 'Bangalore', count: '16,700+', country: 'India' },
    { id: 2, name: 'Chennai', count: '9,200+', country: 'India' },
    { id: 3, name: 'Delhi NCR', count: '5,900+', country: 'India' },
    { id: 4, name: 'Hyderabad', count: '5,500+', country: 'India' },
    { id: 5, name: 'Pune', count: '3,800+', country: 'India' },
    { id: 6, name: 'Vellore', count: '3,000+', country: 'India' },
    { id: 7, name: 'Mumbai', count: '2,900+', country: 'India' },
    { id: 8, name: 'Kolkata', count: '1,110+', country: 'India' },
    { id: 9, name: 'Indore', count: '500+', country: 'India' },
    { id: 10, name: 'Jaipur', count: '500+', country: 'India' },
    { id: 11, name: 'Others', count: '20,000+', country: 'India' },
  ];

  // Global cities with alumni
  const globalCities = [
    { id: 12, name: 'Toronto', count: '1,800+', country: 'Canada' },
    { id: 13, name: 'San Francisco Bay Area', count: '1,500+', country: 'USA' },
    { id: 14, name: 'London', count: '1,200+', country: 'UK' },
    { id: 15, name: 'Sydney', count: '1,000+', country: 'Australia' },
    { id: 16, name: 'Dubai', count: '900+', country: 'UAE' },
    { id: 17, name: 'Seattle', count: '800+', country: 'USA' },
    { id: 18, name: 'New York', count: '800+', country: 'USA' },
    { id: 19, name: 'Singapore', count: '400+', country: 'Singapore' },
    { id: 20, name: 'Others', count: '10,000+', country: 'Global' },
  ];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Alumni Around the World</h1>
          <p className="text-xl text-white/80">
            Discover where VIT alumni are making an impact globally
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          {/* Indian Cities Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: '#0A2A5E' }}>
              Alumni in India
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {indianCities.map((city) => (
                <motion.div
                  key={city.id}
                  className={`card cursor-pointer hover:shadow-lg ${activeCity === city.name ? 'ring-2 ring-primary-500' : ''}`}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setActiveCity(city.name === activeCity ? null : city.name)}
                >
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-3">
                      <MapPin size={24} className="text-primary-500 mr-2" />
                      <h3 className="text-lg font-semibold" style={{ color: '#0A2A5E' }}>
                        {city.name}
                      </h3>
                    </div>
                    
                    <div className="flex items-center justify-center bg-primary-50 px-4 py-2 rounded-lg mb-4">
                      <Users size={20} className="text-primary-600 mr-2" />
                      <span className="text-xl font-bold text-primary-600">
                        {city.count}
                      </span>
                    </div>
                    
                    <button className="w-full text-primary-600 text-sm font-medium hover:text-primary-700 py-2 px-4 border border-primary-200 rounded-md hover:bg-primary-50 transition-colors">
                      View alumni in {city.name} →
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Global Cities Section */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: '#0A2A5E' }}>
              Alumni Globally
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {globalCities.map((city) => (
                <motion.div
                  key={city.id}
                  className={`card cursor-pointer hover:shadow-lg ${activeCity === city.name ? 'ring-2 ring-primary-500' : ''}`}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setActiveCity(city.name === activeCity ? null : city.name)}
                >
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-3">
                      <MapPin size={24} className="text-secondary-500 mr-2" />
                      <div>
                        <h3 className="text-lg font-semibold" style={{ color: '#0A2A5E' }}>
                          {city.name}
                        </h3>
                        <p className="text-sm text-neutral-500">{city.country}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-center bg-secondary-50 px-4 py-2 rounded-lg mb-4">
                      <Users size={20} className="text-secondary-600 mr-2" />
                      <span className="text-xl font-bold text-secondary-600">
                        {city.count}
                      </span>
                    </div>
                    
                    <button className="w-full text-secondary-600 text-sm font-medium hover:text-secondary-700 py-2 px-4 border border-secondary-200 rounded-md hover:bg-secondary-50 transition-colors">
                      View alumni in {city.name} →
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="bg-neutral-50 rounded-lg p-6 md:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Are you a VIT alumnus?</h2>
                <p className="text-neutral-600 mb-6">
                  Add your location to our alumni map and connect with fellow VITians in your city. Join local events, networking opportunities, and more.
                </p>
                <button className="btn btn-primary">
                  Update Your Profile
                </button>
              </div>
              <div className="flex-1 md:text-right">
                <div className="inline-flex items-center bg-white px-6 py-4 rounded-lg shadow-sm space-x-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary-600">100,000+</div>
                    <div className="text-sm text-neutral-500">Total Alumni</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary-600">65+</div>
                    <div className="text-sm text-neutral-500">Countries</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary-600">120+</div>
                    <div className="text-sm text-neutral-500">Cities</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AlumniMap;