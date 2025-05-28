import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Users } from 'lucide-react';

const AlumniMap: React.FC = () => {
  const [activeCity, setActiveCity] = useState<string | null>(null);
  
  // Sample data for cities with alumni
  const cities = [
    { id: 1, name: 'Bangalore', country: 'India', count: 15000, coordinates: { x: 65, y: 55 } },
    { id: 2, name: 'San Francisco', country: 'USA', count: 8500, coordinates: { x: 15, y: 42 } },
    { id: 3, name: 'London', country: 'UK', count: 5200, coordinates: { x: 45, y: 35 } },
    { id: 4, name: 'Singapore', country: 'Singapore', count: 4800, coordinates: { x: 72, y: 58 } },
    { id: 5, name: 'Dubai', country: 'UAE', count: 3900, coordinates: { x: 58, y: 48 } },
    { id: 6, name: 'Sydney', country: 'Australia', count: 3200, coordinates: { x: 83, y: 65 } },
    { id: 7, name: 'Toronto', country: 'Canada', count: 2800, coordinates: { x: 22, y: 37 } },
    { id: 8, name: 'Berlin', country: 'Germany', count: 2500, coordinates: { x: 48, y: 32 } },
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
          <div className="bg-neutral-50 rounded-lg p-4 md:p-8 shadow-sm mb-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Top Cities with VIT Alumni</h2>
            
            <div className="relative w-full aspect-[2/1] bg-neutral-100 rounded-lg overflow-hidden border border-neutral-200">
              {/* World map background */}
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-60"
                style={{ backgroundImage: "url('https://images.pexels.com/photos/41953/earth-blue-planet-globe-planet-41953.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')" }}
              ></div>
              
              {/* City markers */}
              {cities.map((city) => (
                <motion.div
                  key={city.id}
                  className="absolute cursor-pointer"
                  style={{ left: `${city.coordinates.x}%`, top: `${city.coordinates.y}%` }}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => setActiveCity(city.name)}
                >
                  <div className="relative">
                    <div className={`w-4 h-4 rounded-full ${activeCity === city.name ? 'bg-primary-600' : 'bg-primary-500'}`}>
                      <motion.div
                        className="absolute inset-0 rounded-full bg-primary-500"
                        animate={{ 
                          scale: [1, 1.5, 1], 
                          opacity: [0.8, 0, 0.8] 
                        }}
                        transition={{ 
                          duration: 2, 
                          repeat: Infinity,
                          repeatType: "loop" 
                        }}
                      />
                    </div>
                    <div className={`absolute -top-10 -left-1/2 bg-white px-2 py-1 rounded shadow-md text-xs whitespace-nowrap transform -translate-x-1/4 ${activeCity === city.name ? 'block' : 'hidden'}`}>
                      <div className="font-semibold">{city.name}</div>
                      <div className="text-neutral-500">{city.count.toLocaleString()} alumni</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {cities.map((city) => (
              <motion.div
                key={city.id}
                className={`card cursor-pointer ${activeCity === city.name ? 'ring-2 ring-primary-500' : ''}`}
                whileHover={{ scale: 1.02 }}
                onClick={() => setActiveCity(city.name === activeCity ? null : city.name)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <MapPin size={20} className="text-primary-500 mr-2" />
                    <h3 className="font-semibold">{city.name}, {city.country}</h3>
                  </div>
                  <div className="flex items-center bg-primary-50 px-2 py-1 rounded text-primary-600 text-sm">
                    <Users size={14} className="mr-1" />
                    {city.count.toLocaleString()}
                  </div>
                </div>
                <hr className="my-4 border-neutral-200" />
                <div className="text-sm text-neutral-600">
                  <p>Top companies: Google, Microsoft, Amazon</p>
                  <p className="mt-1">Prominent alumni: CTOs, Founders, Directors</p>
                </div>
                <button className="mt-4 text-primary-600 text-sm font-medium hover:text-primary-700">
                  View alumni in {city.name} →
                </button>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 bg-neutral-50 rounded-lg p-6 md:p-8 shadow-sm">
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
                <div className="inline-flex items-center bg-white px-4 py-3 rounded-lg shadow-sm">
                  <div className="mr-4">
                    <div className="text-3xl font-bold text-primary-600">100,000+</div>
                    <div className="text-sm text-neutral-500">Total Alumni</div>
                  </div>
                  <div className="mr-4">
                    <div className="text-3xl font-bold text-primary-600">65+</div>
                    <div className="text-sm text-neutral-500">Countries</div>
                  </div>
                  <div>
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