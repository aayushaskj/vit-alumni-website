import React, { useState } from 'react';
import { Search, Filter, MapPin, Briefcase, GraduationCap, ChevronDown } from 'lucide-react';

const Network: React.FC = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Sample data for alumni
  const alumni = [
    {
      id: 1,
      name: 'Priya Sharma',
      batch: '2015',
      degree: 'B.Tech, Computer Science',
      location: 'Bangalore, India',
      company: 'Google',
      position: 'Senior Software Engineer',
      image: 'https://randomuser.me/api/portraits/women/1.jpg',
    },
    {
      id: 2,
      name: 'Rahul Mehta',
      batch: '2010',
      degree: 'B.Tech, Electronics',
      location: 'San Francisco, USA',
      company: 'Meta',
      position: 'Product Manager',
      image: 'https://randomuser.me/api/portraits/men/2.jpg',
    },
    {
      id: 3,
      name: 'Ananya Patel',
      batch: '2018',
      degree: 'M.Tech, Data Science',
      location: 'Hyderabad, India',
      company: 'Microsoft',
      position: 'Data Scientist',
      image: 'https://randomuser.me/api/portraits/women/3.jpg',
    },
    {
      id: 4,
      name: 'Vikram Singh',
      batch: '2012',
      degree: 'B.Tech, Mechanical',
      location: 'Dubai, UAE',
      company: 'Siemens',
      position: 'Project Manager',
      image: 'https://randomuser.me/api/portraits/men/4.jpg',
    },
    {
      id: 5,
      name: 'Aishwarya Kumar',
      batch: '2016',
      degree: 'MBA, Finance',
      location: 'Mumbai, India',
      company: 'JP Morgan',
      position: 'Investment Analyst',
      image: 'https://randomuser.me/api/portraits/women/5.jpg',
    },
    {
      id: 6,
      name: 'Ravi Desai',
      batch: '2014',
      degree: 'B.Tech, Civil Engineering',
      location: 'London, UK',
      company: 'Foster + Partners',
      position: 'Structural Engineer',
      image: 'https://randomuser.me/api/portraits/men/6.jpg',
    },
  ];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Alumni Network Directory</h1>
          <p className="text-xl text-white/80">
            Connect with over 100,000 VITians around the world
          </p>
        </div>
      </section>

      <section className="py-8 bg-white">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={20} />
              <input 
                type="text" 
                placeholder="Search by name, company, location..." 
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <button 
              className="flex items-center gap-2 px-4 py-2 border border-neutral-300 rounded-md bg-white hover:bg-neutral-50"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <Filter size={18} />
              Filters
              <ChevronDown size={16} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {isFilterOpen && (
            <div className="mt-4 p-4 border border-neutral-200 rounded-md grid grid-cols-1 md:grid-cols-3 gap-4 bg-neutral-50">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Batch Year</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Batches</option>
                  {[...Array(20)].map((_, i) => (
                    <option key={i} value={2023 - i}>{2023 - i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Department</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Departments</option>
                  <option value="cse">Computer Science</option>
                  <option value="ece">Electronics & Communication</option>
                  <option value="mech">Mechanical Engineering</option>
                  <option value="civil">Civil Engineering</option>
                  <option value="business">Business School</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Location</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Locations</option>
                  <option value="india">India</option>
                  <option value="usa">USA</option>
                  <option value="uk">UK</option>
                  <option value="uae">UAE</option>
                  <option value="singapore">Singapore</option>
                </select>
              </div>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alumni.map((person) => (
              <div key={person.id} className="card hover:shadow-xl transition-shadow">
                <div className="flex items-start gap-4">
                  <img 
                    src={person.image} 
                    alt={person.name} 
                    className="w-16 h-16 rounded-full object-cover border-2 border-neutral-200"
                  />
                  <div>
                    <h3 className="text-lg font-semibold">{person.name}</h3>
                    <p className="text-neutral-600 text-sm">Class of {person.batch}</p>
                    <p className="text-neutral-500 text-sm">{person.degree}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} className="text-neutral-500" />
                    <p className="text-neutral-700">{person.position} at {person.company}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} className="text-neutral-500" />
                    <p className="text-neutral-700">{person.location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap size={16} className="text-neutral-500" />
                    <p className="text-neutral-700">{person.degree}</p>
                  </div>
                </div>
                <div className="mt-4 flex space-x-2">
                  <button className="btn btn-primary text-sm">Connect</button>
                  <button className="btn btn-outline text-sm">Message</button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <div className="inline-flex rounded-md shadow-sm">
              <button className="px-4 py-2 text-sm font-medium text-primary-500 bg-white border border-neutral-300 rounded-l-lg hover:bg-neutral-50">
                Previous
              </button>
              {[1, 2, 3, 4, 5].map((page) => (
                <button 
                  key={page}
                  className={`px-4 py-2 text-sm font-medium ${
                    page === 1 
                      ? 'text-white bg-primary-600 border border-primary-600' 
                      : 'text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button className="px-4 py-2 text-sm font-medium text-primary-500 bg-white border border-neutral-300 rounded-r-lg hover:bg-neutral-50">
                Next
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Network;