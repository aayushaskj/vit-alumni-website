import React, { useState } from 'react';
import { Search, Filter, Briefcase, Building, MapPin, Clock, ChevronDown } from 'lucide-react';

const Jobs: React.FC = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('jobs');

  // Sample data for job listings
  const jobs = [
    {
      id: 1,
      title: 'Senior Software Engineer',
      company: 'Google',
      location: 'Bangalore, India',
      type: 'Full-time',
      posted: '2 days ago',
      description: 'We are looking for experienced software engineers to join our team working on cutting-edge technologies.',
      salary: '$120K - $150K',
      skills: ['JavaScript', 'React', 'Node.js', 'AWS'],
      alumni: 'Vikas Gupta, Class of 2012',
    },
    {
      id: 2,
      title: 'Product Manager',
      company: 'Microsoft',
      location: 'Hyderabad, India',
      type: 'Full-time',
      posted: '5 days ago',
      description: 'Join our product team to drive innovation and build world-class products that customers love.',
      salary: '$110K - $140K',
      skills: ['Product Strategy', 'UX', 'Agile', 'Analytics'],
      alumni: 'Ananya Reddy, Class of 2014',
    },
    {
      id: 3,
      title: 'Data Scientist',
      company: 'Amazon',
      location: 'Remote',
      type: 'Full-time',
      posted: '1 week ago',
      description: 'Work with large datasets to extract insights and build predictive models that drive business decisions.',
      salary: '$100K - $130K',
      skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
      alumni: 'Raj Patel, Class of 2015',
    },
    {
      id: 4,
      title: 'UX Designer',
      company: 'Adobe',
      location: 'San Francisco, USA',
      type: 'Full-time',
      posted: '2 weeks ago',
      description: 'Design intuitive and engaging user experiences for creative professionals worldwide.',
      salary: '$90K - $120K',
      skills: ['UI/UX', 'Figma', 'User Research', 'Prototyping'],
      alumni: 'Priyanka Shah, Class of 2018',
    },
  ];

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">Jobs & Internships</h1>
          <p className="text-xl text-white font-medium">
            Exclusive opportunities posted by VIT alumni & partners
          </p>
        </div>
      </section>

      <section className="py-8 bg-white">
        <div className="container-custom">
          <div className="flex border-b border-neutral-200 mb-6">
            <button
              className={`px-4 py-2 font-medium text-sm ${
                selectedTab === 'jobs'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-neutral-600 hover:text-primary-600'
              }`}
              onClick={() => setSelectedTab('jobs')}
            >
              Browse Jobs
            </button>
            <button
              className={`px-4 py-2 font-medium text-sm ${
                selectedTab === 'referrals'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-neutral-600 hover:text-primary-600'
              }`}
              onClick={() => setSelectedTab('referrals')}
            >
              Request Referrals
            </button>
            <button
              className={`px-4 py-2 font-medium text-sm ${
                selectedTab === 'applications'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-neutral-600 hover:text-primary-600'
              }`}
              onClick={() => setSelectedTab('applications')}
            >
              My Applications
            </button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" size={20} />
              <input 
                type="text" 
                placeholder="Search jobs by title, company..." 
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
                <label className="block text-sm font-medium text-neutral-700 mb-1">Job Type</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Types</option>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Experience Level</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Levels</option>
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Location</label>
                <select className="w-full p-2 border border-neutral-300 rounded-md">
                  <option value="">All Locations</option>
                  <option value="remote">Remote</option>
                  <option value="india">India</option>
                  <option value="usa">USA</option>
                  <option value="europe">Europe</option>
                  <option value="asia">Asia Pacific</option>
                </select>
              </div>
            </div>
          )}

          {selectedTab === 'jobs' && (
            <div className="mt-8 space-y-6">
              {jobs.map((job) => (
                <div key={job.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 mt-2 text-neutral-600">
                        <div className="flex items-center gap-1">
                          <Building size={16} />
                          <span>{job.company}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={16} />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={16} />
                          <span>{job.posted}</span>
                        </div>
                        <div className="flex items-center">
                          <span className="px-2 py-1 bg-primary-50 text-primary-600 text-xs rounded-full">
                            {job.type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn btn-primary">Apply</button>
                      <button className="btn btn-outline">Save</button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-neutral-700">{job.description}</p>
                  </div>

                  <div className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill, index) => (
                        <span key={index} className="px-3 py-1 bg-neutral-100 text-neutral-700 text-xs rounded-full">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="text-sm">
                      <span className="text-neutral-500">Salary Range: </span>
                      <span className="font-medium">{job.salary}</span>
                    </div>
                    <div className="text-sm">
                      <span className="text-neutral-500">Alumni Contact: </span>
                      <span className="font-medium text-primary-600">{job.alumni}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedTab === 'referrals' && (
            <div className="mt-8">
              <div className="bg-neutral-50 rounded-lg p-6 text-center mb-8">
                <Briefcase size={48} className="mx-auto mb-4 text-primary-600" />
                <h3 className="text-2xl font-bold mb-2">Request Alumni Referrals</h3>
                <p className="text-neutral-600 max-w-2xl mx-auto mb-6">
                  Connect with VIT alumni working at your dream companies and request referrals to boost your application success rate.
                </p>
                <button className="btn btn-primary">Find Alumni for Referrals</button>
              </div>
              
              <h3 className="text-xl font-semibold mb-4">Companies with VIT Alumni</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {['Google', 'Microsoft', 'Amazon', 'Apple', 'Meta', 'IBM', 'Adobe', 'Cisco', 'Oracle', 'Intel', 'Infosys', 'TCS'].map((company, index) => (
                  <div key={index} className="card p-4 text-center hover:bg-neutral-50 cursor-pointer">
                    <div className="font-semibold mb-1">{company}</div>
                    <div className="text-sm text-neutral-500">
                      {Math.floor(Math.random() * 100) + 50} alumni
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedTab === 'applications' && (
            <div className="mt-8 text-center py-8">
              <Briefcase size={64} className="mx-auto mb-4 text-neutral-300" />
              <h3 className="text-xl font-semibold mb-2">No Applications Yet</h3>
              <p className="text-neutral-600 mb-6">
                You haven't applied to any jobs through the alumni network yet.
              </p>
              <button 
                className="btn btn-primary"
                onClick={() => setSelectedTab('jobs')}
              >
                Browse Jobs
              </button>
            </div>
          )}

          {selectedTab === 'jobs' && (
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

export default Jobs;