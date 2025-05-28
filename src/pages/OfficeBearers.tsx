import React, { useState } from 'react';
import { Search, MapPin, Mail, Phone, Linkedin } from 'lucide-react';

const OfficeBearers: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState('all');

  // Sample data for office bearers
  const regions = [
    { id: 'all', name: 'All Regions' },
    { id: 'india', name: 'India' },
    { id: 'usa', name: 'United States' },
    { id: 'europe', name: 'Europe' },
    { id: 'asia', name: 'Asia Pacific' },
    { id: 'middleeast', name: 'Middle East' },
  ];

  const officeBearers = [
    {
      id: 1,
      name: 'Dr. Ramesh Sharma',
      position: 'President - Bangalore Chapter',
      region: 'india',
      batch: '1995',
      company: 'Infosys',
      companyRole: 'Vice President',
      email: 'ramesh.sharma@vitalumni.org',
      phone: '+91 98765 43210',
      linkedin: 'linkedin.com/in/rameshsharma',
      image: 'https://randomuser.me/api/portraits/men/1.jpg',
    },
    {
      id: 2,
      name: 'Priya Patel',
      position: 'Secretary - New York Chapter',
      region: 'usa',
      batch: '2002',
      company: 'Goldman Sachs',
      companyRole: 'Executive Director',
      email: 'priya.patel@vitalumni.org',
      phone: '+1 (212) 555-6789',
      linkedin: 'linkedin.com/in/priyapatel',
      image: 'https://randomuser.me/api/portraits/women/2.jpg',
    },
    {
      id: 3,
      name: 'Vikram Singh',
      position: 'President - London Chapter',
      region: 'europe',
      batch: '1998',
      company: 'HSBC',
      companyRole: 'Managing Director',
      email: 'vikram.singh@vitalumni.org',
      phone: '+44 20 7946 0254',
      linkedin: 'linkedin.com/in/vikramsingh',
      image: 'https://randomuser.me/api/portraits/men/3.jpg',
    },
    {
      id: 4,
      name: 'Ananya Kumar',
      position: 'Treasurer - Singapore Chapter',
      region: 'asia',
      batch: '2005',
      company: 'DBS Bank',
      companyRole: 'Senior Vice President',
      email: 'ananya.kumar@vitalumni.org',
      phone: '+65 6123 4567',
      linkedin: 'linkedin.com/in/ananyakumar',
      image: 'https://randomuser.me/api/portraits/women/4.jpg',
    },
    {
      id: 5,
      name: 'Mohammad Al-Hassan',
      position: 'President - Dubai Chapter',
      region: 'middleeast',
      batch: '2000',
      company: 'Emirates Group',
      companyRole: 'Director',
      email: 'mohammad.alhassan@vitalumni.org',
      phone: '+971 4 234 5678',
      linkedin: 'linkedin.com/in/mohammadalhassan',
      image: 'https://randomuser.me/api/portraits/men/5.jpg',
    },
    {
      id: 6,
      name: 'Raj Malhotra',
      position: 'Secretary - Mumbai Chapter',
      region: 'india',
      batch: '2007',
      company: 'Reliance Industries',
      companyRole: 'General Manager',
      email: 'raj.malhotra@vitalumni.org',
      phone: '+91 98765 12345',
      linkedin: 'linkedin.com/in/rajmalhotra',
      image: 'https://randomuser.me/api/portraits/men/6.jpg',
    },
    {
      id: 7,
      name: 'Jennifer Wang',
      position: 'President - San Francisco Chapter',
      region: 'usa',
      batch: '2010',
      company: 'Meta',
      companyRole: 'Director of Engineering',
      email: 'jennifer.wang@vitalumni.org',
      phone: '+1 (415) 555-1234',
      linkedin: 'linkedin.com/in/jenniferwang',
      image: 'https://randomuser.me/api/portraits/women/7.jpg',
    },
    {
      id: 8,
      name: 'Klaus Müller',
      position: 'Treasurer - Berlin Chapter',
      region: 'europe',
      batch: '2003',
      company: 'Deutsche Bank',
      companyRole: 'Vice President',
      email: 'klaus.mueller@vitalumni.org',
      phone: '+49 30 1234 5678',
      linkedin: 'linkedin.com/in/klausmueller',
      image: 'https://randomuser.me/api/portraits/men/8.jpg',
    },
  ];

  const filteredBearers = selectedRegion === 'all' 
    ? officeBearers 
    : officeBearers.filter(bearer => bearer.region === selectedRegion);

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Office Bearers Across Cities</h1>
          <p className="text-xl text-white/80">
            Meet our dedicated alumni who lead VIT chapters around the world
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={20} />
              <input 
                type="text" 
                placeholder="Search by name or location..." 
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex overflow-x-auto scrollbar-hide space-x-2 w-full md:w-auto">
              {regions.map((region) => (
                <button
                  key={region.id}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium ${
                    selectedRegion === region.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  onClick={() => setSelectedRegion(region.id)}
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBearers.map((bearer) => (
              <div key={bearer.id} className="card hover:shadow-lg transition-shadow">
                <div className="text-center mb-4">
                  <img 
                    src={bearer.image} 
                    alt={bearer.name} 
                    className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-white shadow"
                  />
                  <h3 className="text-xl font-semibold mt-4">{bearer.name}</h3>
                  <p className="text-primary-600 font-medium">{bearer.position}</p>
                  <p className="text-neutral-500 text-sm">Class of {bearer.batch}</p>
                </div>
                
                <hr className="my-4 border-neutral-200" />
                
                <div className="space-y-3">
                  <div className="flex items-start">
                    <MapPin size={18} className="text-neutral-500 mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-neutral-800 font-medium">{bearer.companyRole}</p>
                      <p className="text-neutral-600 text-sm">{bearer.company}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Mail size={18} className="text-neutral-500 mr-2 flex-shrink-0" />
                    <a href={`mailto:${bearer.email}`} className="text-neutral-800 hover:text-primary-600">
                      {bearer.email}
                    </a>
                  </div>
                  <div className="flex items-center">
                    <Phone size={18} className="text-neutral-500 mr-2 flex-shrink-0" />
                    <a href={`tel:${bearer.phone}`} className="text-neutral-800 hover:text-primary-600">
                      {bearer.phone}
                    </a>
                  </div>
                  <div className="flex items-center">
                    <Linkedin size={18} className="text-neutral-500 mr-2 flex-shrink-0" />
                    <a href={`https://${bearer.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-neutral-800 hover:text-primary-600">
                      LinkedIn Profile
                    </a>
                  </div>
                </div>
                
                <div className="mt-6">
                  <button className="btn btn-primary w-full">Connect</button>
                </div>
              </div>
            ))}
          </div>

          {filteredBearers.length === 0 && (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No office bearers found</h3>
              <p className="text-neutral-600">
                We couldn't find any office bearers in this region. Please check back later!
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 bg-neutral-50">
        <div className="container-custom">
          <div className="bg-white rounded-lg shadow-sm p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">Become a Chapter Leader</h2>
                <p className="text-neutral-600 mb-6">
                  Interested in establishing a VIT Alumni chapter in your city or joining the leadership team of an existing chapter?
                  We're always looking for passionate alumni to help grow our community.
                </p>
                <ul className="space-y-3 mb-6">
                  {[
                    'Build a strong alumni network in your region',
                    'Organize events and meetups',
                    'Create opportunities for fellow alumni',
                    'Represent VIT at various platforms'
                  ].map((item, index) => (
                    <li key={index} className="flex items-start">
                      <svg className="w-5 h-5 text-primary-500 mr-2 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
                <button className="btn btn-primary">Apply for Leadership Role</button>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-4">Upcoming Elections</h2>
                <p className="text-neutral-600 mb-4">
                  Elections for the following chapters will be held soon. Interested alumni can nominate themselves for available positions.
                </p>
                <div className="space-y-4">
                  {[
                    { chapter: 'New York Chapter', date: 'November 15, 2023', positions: ['Treasurer', 'Secretary'] },
                    { chapter: 'Bangalore Chapter', date: 'December 5, 2023', positions: ['President', 'Vice President'] },
                    { chapter: 'Sydney Chapter', date: 'January 10, 2024', positions: ['All Positions'] }
                  ].map((election, index) => (
                    <div key={index} className="p-4 bg-neutral-50 rounded-md">
                      <h3 className="font-semibold">{election.chapter}</h3>
                      <p className="text-neutral-600 text-sm">Date: {election.date}</p>
                      <p className="text-neutral-600 text-sm">
                        Positions: {election.positions.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
                <button className="btn btn-outline mt-6">View Election Guidelines</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default OfficeBearers;