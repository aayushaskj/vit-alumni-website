import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Briefcase, GraduationCap, ChevronDown, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApi } from '../lib/api';
import { motion } from 'framer-motion';
import MessageModal from '../components/MessageModal';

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
  linkedin: string;
  aboutMe: string;
  skills: string[];
  photo: string;
  profileCompleted: boolean;
}

const Network: React.FC = () => {
  const { apiFetch } = useApi();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [alumni, setAlumni] = useState<AlumniProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    id: string;
    fullName: string;
    photo?: string;
  } | null>(null);
  const [filters, setFilters] = useState({
    yearOfGraduation: '',
    department: '',
    location: ''
  });

  const ITEMS_PER_PAGE = 10;

  // Generate year options from 1984 to 2025
  const yearOptions = Array.from({ length: 2025 - 1984 + 1 }, (_, i) => 2025 - i);

  const departmentOptions = [
    'B.Tech Computer Science',
    'B.Tech Electronics',
    'B.Tech Mechanical Engineering',
    'B.Tech Civil Engineering',
    'B.Tech Electrical Engineering',
    'B.Tech Information Technology',
    'M.Tech Business Analytics',
    'M.Tech Biotechnology',
    'B.Arch Architecture',
    'Others'
  ];

  const locationOptions = [
    'India',
    'USA',
    'UK',
    'UAE',
    'Singapore',
    'Australia',
    'Others'
  ];

  // Function to get country from city
  const getCountryFromCity = (city: string): string => {
    const cityToCountry: { [key: string]: string } = {
      'Bangalore': 'India',
      'Mumbai': 'India',
      'Chennai': 'India',
      'Hyderabad': 'India',
      'Delhi': 'India',
      'Pune': 'India',
      'San Francisco': 'USA',
      'New York': 'USA',
      'San Jose': 'USA',
      'Seattle': 'USA',
      'London': 'UK',
      'Manchester': 'UK',
      'Dubai': 'UAE',
      'Abu Dhabi': 'UAE',
      'Singapore': 'Singapore',
      'Sydney': 'Australia',
      'Melbourne': 'Australia'
    };
    return cityToCountry[city] || 'Others';
  };

  // Fetch alumni from our backend
  const fetchAlumni = async () => {
    try {
      setLoading(true);

      type ApiAlumni = {
        id: string;
        fullName: string;
        email: string;
        phoneNumber: string | null;
        campus: string;
        batchYear: number | null;
        city: string | null;
        department: string | null;
        currentCompany: string | null;
        currentPosition: string | null;
        linkedinUrl: string | null;
        bio: string | null;
        profileImageUrl: string | null;
        isVerified: boolean;
        skills: string[];
      };

      const data = await apiFetch<ApiAlumni[]>('/api/alumni').catch(() => [] as ApiAlumni[]);

      const alumniData: AlumniProfile[] = (data || []).map(p => ({
        id: p.id,
        fullName: p.fullName || 'Unknown User',
        email: p.email,
        phoneNumber: p.phoneNumber || '',
        campus: p.campus,
        classOf: p.batchYear || 0,
        city: p.city || '',
        department: p.department || '',
        currentCompany: p.currentCompany || '',
        currentPosition: p.currentPosition || '',
        linkedin: p.linkedinUrl || '',
        aboutMe: p.bio || '',
        skills: p.skills || [],
        photo: p.profileImageUrl || '',
        profileCompleted: p.isVerified || false,
      }));

      setAlumni(alumniData);
      setFilteredAlumni(alumniData);
    } catch (error) {
      console.error('Error fetching alumni:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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
    if (filters.yearOfGraduation) {
      filtered = filtered.filter(person => person.classOf?.toString() === filters.yearOfGraduation);
    }
    
    if (filters.department && filters.department !== 'Others') {
      filtered = filtered.filter(person => 
        person.department.toLowerCase().includes(filters.department.toLowerCase())
      );
    } else if (filters.department === 'Others') {
      filtered = filtered.filter(person => 
        !departmentOptions.slice(0, -1).some(dept => 
          person.department.toLowerCase().includes(dept.toLowerCase())
        )
      );
    }
    
    if (filters.location && filters.location !== 'Others') {
      filtered = filtered.filter(person => 
        getCountryFromCity(person.city) === filters.location
      );
    } else if (filters.location === 'Others') {
      filtered = filtered.filter(person => 
        getCountryFromCity(person.city) === 'Others'
      );
    }

    setFilteredAlumni(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, filters, alumni]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const clearFilters = () => {
    setFilters({
      yearOfGraduation: '',
      department: '',
      location: ''
    });
    setSearchTerm('');
  };

  // Pagination logic
  const totalPages = Math.ceil(filteredAlumni.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentAlumni = filteredAlumni.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMessageModal = (alumnus: AlumniProfile) => {
    setSelectedRecipient({
      id: alumnus.id,
      fullName: alumnus.fullName || 'Unknown User',
      photo: alumnus.photo
    });
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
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
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">Alumni Network Directory</h1>
          <p className="text-xl text-white font-medium">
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
              className="mb-6 p-4 border border-neutral-200 rounded-md grid grid-cols-1 md:grid-cols-3 gap-4 bg-neutral-50"
            >
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Year of Graduation</label>
                <select 
                  value={filters.yearOfGraduation}
                  onChange={(e) => handleFilterChange('yearOfGraduation', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                >
                  <option value="">All Years</option>
                  {yearOptions.map((year) => (
                    <option key={year} value={year}>{year}</option>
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
                  {departmentOptions.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Location</label>
                <select 
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-md"
                >
                  <option value="">All Locations</option>
                  {locationOptions.map((location) => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}

          <div className="mb-4 flex items-center justify-between">
            <p className="text-neutral-600">
              Showing {startIndex + 1}-{Math.min(endIndex, filteredAlumni.length)} of {filteredAlumni.length} alumni
              {filteredAlumni.length !== alumni.length && ` (filtered from ${alumni.length} total)`}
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
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentAlumni.map((person) => (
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
                          {person.currentPosition || 'Position'} at {person.currentCompany || 'Company'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-neutral-500 flex-shrink-0" />
                        <p className="text-neutral-700 text-sm">{person.city || 'Location'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <GraduationCap size={16} className="text-neutral-500 flex-shrink-0" />
                        <p className="text-neutral-700 text-sm">{person.department || 'Department'}</p>
                      </div>
                    </div>

                    {person.skills && person.skills.length > 0 && (
                      <div className="mt-4">
                        <div className="flex flex-wrap gap-1">
                          {person.skills?.slice(0, 3).map((skill, index) => (
                            <span key={index} className="px-2 py-1 bg-neutral-100 text-neutral-700 text-xs rounded-full">
                              {skill}
                            </span>
                          ))}
                          {person.skills && person.skills.length > 3 && (
                            <span className="px-2 py-1 bg-neutral-100 text-neutral-500 text-xs rounded-full">
                              +{person.skills?.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex space-x-2">
                      <button className="btn btn-primary text-sm flex-1">Connect</button>
                      <button 
                        className="btn btn-outline text-sm flex-1"
                        onClick={() => openMessageModal(person)}
                      >
                        Message
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      className="flex items-center px-3 py-2 text-sm font-medium text-neutral-500 bg-white border border-neutral-300 rounded-l-md hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={16} className="mr-1" />
                      Previous
                    </button>
                    
                    {/* Page numbers */}
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          className={`px-3 py-2 text-sm font-medium border ${
                            currentPage === pageNum
                              ? 'text-white bg-primary-600 border-primary-600'
                              : 'text-neutral-700 bg-white border-neutral-300 hover:bg-neutral-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      className="flex items-center px-3 py-2 text-sm font-medium text-neutral-500 bg-white border border-neutral-300 rounded-r-md hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      <ChevronRight size={16} className="ml-1" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {selectedRecipient && (
        <MessageModal
          isOpen={!!selectedRecipient}
          onClose={() => setSelectedRecipient(null)}
          recipient={selectedRecipient}
        />
      )}
    </>
  );
};

export default Network;