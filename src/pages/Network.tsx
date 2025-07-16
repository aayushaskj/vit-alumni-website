import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Briefcase, GraduationCap, ChevronDown, Users } from 'lucide-react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'framer-motion';

interface AlumniProfile {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  campus: string;
  classOf: number;
  city: string;
  department: string;
  currentCompany: string;
  currentPosition: string;
  linkedin?: string;
  aboutMe?: string;
  skills?: string[];
  photo?: string;
  profileCompleted: boolean;
}

const Network: React.FC = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    batch: '',
    department: '',
    location: '',
    campus: ''
  });

  // Fetch alumni from Firebase
  useEffect(() => {
    const fetchAlumni = async () => {
      try {
        setLoading(true);
        const q = query(
          collection(db, 'users'),
          where('profileCompleted', '==', true),
          orderBy('fullName')
        );
        
        const querySnapshot = await getDocs(q);
        const alumniData: AlumniProfile[] = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          alumniData.push({
            id: doc.id,
            fullName: data.fullName || '',
            email: data.email || '',
            phoneNumber: data.phoneNumber || '',
            campus: data.campus || '',
            classOf: data.classOf || 0,
            city: data.city || '',
            department: data.department || '',
            currentCompany: data.currentCompany || '',
            currentPosition: data.currentPosition || '',
            linkedin: data.linkedin || '',
            aboutMe: data.aboutMe || '',
            skills: data.skills || [],
            photo: data.photo || '',
            profileCompleted: data.profileCompleted || false,
          });
        });
        
        setAlumni(alumniData);
        setFilteredAlumni(alumniData);
      } catch (error) {
        console.error('Error fetching alumni:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlumni();
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = alumni;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(person =>
        person.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.currentCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        person.currentPosition.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    if (filters.batch) {
      filtered = filtered.filter(person => person.classOf.toString() === filters.batch);
    }
    if (filters.department) {
      filtered = filtered.filter(person => 
        person.department.toLowerCase().includes(filters.department.toLowerCase())
      );
    }
    if (filters.location) {
      filtered = filtered.filter(person => 
        person.city.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    if (filters.campus) {
      filtered = filtered.filter(person => person.campus === filters.campus);
    }

    setFilteredAlumni(filtered);
  }, [searchTerm, filters, alumni]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const clearFilters = () => {
    setFilters({
      batch: '',
      department: '',
      location: '',
      campus: ''
    });
    setSearchTerm('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Alumni Network Directory</h1>
          <p className="text-xl text-white/80">
            Connect with {alumni.length} verified VIT alumni around the world
          </p>
        </div>
      </section>

      <section className="py-8 bg-white">
        <div className="container-custom">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={20} />
              <input 
                type="text" 
                placeholder="Search by name, company, location..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div className="flex gap-2">
              <button 
                className="flex items-center gap-2 px-4 py-2 border border-neutral-300 rounded-md bg-white hover:bg-neutral-50"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
              >
                <Filter size={18} />
                Filters
                <ChevronDown size={16} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
              </button>
              {(searchTerm || Object.values(filters).some(f => f)) && (
                <button 
                  onClick={clearFilters}
                  className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {isFilterOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 p-4 border border-neutral-200 rounded-md grid grid-cols-1 md:grid-cols-4 gap-4 bg-neutral-50"
            >
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Batch Year</label>
                <select 
                  value={filters.batch}
                  onChange={(e) => handleFilterChange('batch', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                >
                  <option value="">All Batches</option>
                  {[...Array(20)].map((_, i) => (
                    <option key={i} value={2024 - i}>{2024 - i}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Department</label>
                <select 
                  value={filters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                >
                  <option value="">All Departments</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical Engineering</option>
                  <option value="Civil">Civil Engineering</option>
                  <option value="Business">Business</option>
                  <option value="Biotechnology">Biotechnology</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Campus</label>
                <select 
                  value={filters.campus}
                  onChange={(e) => handleFilterChange('campus', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                >
                  <option value="">All Campuses</option>
                  <option value="Vellore">VIT Vellore</option>
                  <option value="Chennai">VIT Chennai</option>
                  <option value="Bhopal">VIT Bhopal</option>
                  <option value="AP">VIT AP</option>
                  <option value="Bangalore">VIT Bangalore</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="Enter city..."
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                />
              </div>
            </motion.div>
          )}

          <div className="mb-4 flex items-center justify-between">
            <p className="text-neutral-600">
              Showing {filteredAlumni.length} of {alumni.length} alumni
            </p>
            {filteredAlumni.length === 0 && searchTerm && (
              <p className="text-neutral-500">No alumni found matching your search criteria</p>
            )}
          </div>

          {filteredAlumni.length === 0 && !searchTerm && !loading ? (
            <div className="text-center py-12">
              <Users size={64} className="mx-auto mb-4 text-neutral-300" />
              <h3 className="text-xl font-semibold mb-2">No Alumni Profiles Yet</h3>
              <p className="text-neutral-600 mb-6">
                Be the first to complete your profile and connect with fellow VITians!
              </p>
              <button className="btn btn-primary">Complete Your Profile</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAlumni.map((person) => (
                <motion.div 
                  key={person.id} 
                  className="card hover:shadow-xl transition-shadow"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-neutral-200 flex-shrink-0">
                      {person.photo ? (
                        <img 
                          src={person.photo} 
                          alt={person.fullName} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-primary-100 flex items-center justify-center">
                          <span className="text-primary-600 font-semibold text-lg">
                            {person.fullName.charAt(0)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold truncate">{person.fullName}</h3>
                      <p className="text-neutral-600 text-sm">Class of {person.classOf}</p>
                      <p className="text-neutral-500 text-sm">{person.campus} Campus</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Briefcase size={16} className="text-neutral-500 flex-shrink-0" />
                      <p className="text-neutral-700 text-sm truncate">
                        {person.currentPosition} at {person.currentCompany}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-neutral-500 flex-shrink-0" />
                      <p className="text-neutral-700 text-sm">{person.city}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap size={16} className="text-neutral-500 flex-shrink-0" />
                      <p className="text-neutral-700 text-sm">{person.department}</p>
                    </div>
                  </div>

                  {person.skills && person.skills.length > 0 && (
                    <div className="mt-4">
                      <div className="flex flex-wrap gap-1">
                        {person.skills.slice(0, 3).map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-neutral-100 text-neutral-700 text-xs rounded-full">
                            {skill}
                          </span>
                        ))}
                        {person.skills.length > 3 && (
                          <span className="px-2 py-1 bg-neutral-100 text-neutral-500 text-xs rounded-full">
                            +{person.skills.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex space-x-2">
                    <button className="btn btn-primary text-sm flex-1">Connect</button>
                    <button className="btn btn-outline text-sm flex-1">Message</button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {filteredAlumni.length > 0 && (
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
          )}
        </div>
      </section>
    </>
  );
};

export default Network;