import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Briefcase, MapPin, GraduationCap, Calendar, Mail, 
  Phone, Linkedin, FileText, Edit, Camera 
} from 'lucide-react';

const Profile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);

  // Mock user data
  const user = {
    name: 'Aditya Sharma',
    email: 'aditya.sharma@gmail.com',
    phone: '+91 98765 43210',
    location: 'Bangalore, India',
    graduation: '2015',
    degree: 'B.Tech, Computer Science & Engineering',
    company: 'Google',
    position: 'Senior Software Engineer',
    linkedin: 'linkedin.com/in/adityasharma',
    bio: 'Passionate software engineer with expertise in AI/ML and distributed systems. VIT alumnus with 8+ years of industry experience building scalable products.',
    skills: ['Machine Learning', 'Python', 'Java', 'Cloud Architecture', 'System Design'],
    experiences: [
      {
        id: 1,
        company: 'Google',
        role: 'Senior Software Engineer',
        duration: '2019 - Present',
        description: 'Working on Google Cloud Platform services, specifically focusing on machine learning infrastructure.'
      },
      {
        id: 2,
        company: 'Microsoft',
        role: 'Software Engineer',
        duration: '2015 - 2019',
        description: 'Worked on Azure cognitive services and contributed to the development of speech recognition APIs.'
      }
    ],
    education: [
      {
        id: 1,
        institution: 'VIT University',
        degree: 'B.Tech, Computer Science & Engineering',
        duration: '2011 - 2015',
        grade: 'CGPA: 9.2/10'
      }
    ],
    achievements: [
      'Google Cloud Certified Professional Data Engineer',
      'Microsoft Certified Azure Developer',
      'Published 2 papers in international conferences on ML applications',
      'Open source contributor to TensorFlow'
    ]
  };

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">My Alumni Profile</h1>
          <p className="text-xl text-white/80">
            Manage your information and connections
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {/* Profile Header */}
            <div className="relative">
              <div className="h-40 bg-neutral-200 w-full">
                <img 
                  src="https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
                  alt="Profile Cover" 
                  className="w-full h-full object-cover"
                />
                {isEditing && (
                  <button className="absolute top-4 right-4 bg-white p-2 rounded-full shadow">
                    <Camera size={20} className="text-neutral-700" />
                  </button>
                )}
              </div>
              <div className="absolute -bottom-16 left-6 md:left-10">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-neutral-200">
                    <img 
                      src="https://randomuser.me/api/portraits/men/32.jpg" 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {isEditing && (
                    <button className="absolute bottom-2 right-2 bg-white p-2 rounded-full shadow">
                      <Camera size={16} className="text-neutral-700" />
                    </button>
                  )}
                </div>
              </div>
              <div className="absolute top-4 right-4">
                <button 
                  className="btn bg-white text-primary-600 hover:bg-neutral-100"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? 'Save Profile' : 'Edit Profile'}
                  {!isEditing && <Edit size={16} className="ml-2" />}
                </button>
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20 px-6 md:px-10 pb-6">
              <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                  {isEditing ? (
                    <input 
                      type="text" 
                      defaultValue={user.name}
                      className="text-3xl font-bold mb-1 border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                    />
                  ) : (
                    <h2 className="text-3xl font-bold mb-1">{user.name}</h2>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-neutral-600">
                    <div className="flex items-center gap-1">
                      <Briefcase size={16} />
                      {isEditing ? (
                        <input 
                          type="text" 
                          defaultValue={`${user.position} at ${user.company}`}
                          className="text-sm border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent w-64"
                        />
                      ) : (
                        <span>{user.position} at {user.company}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin size={16} />
                      {isEditing ? (
                        <input 
                          type="text" 
                          defaultValue={user.location}
                          className="text-sm border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent w-40"
                        />
                      ) : (
                        <span>{user.location}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <GraduationCap size={16} />
                      <span>VIT Class of {user.graduation}</span>
                    </div>
                  </div>
                </div>
                
                {!isEditing && (
                  <div className="flex gap-2">
                    <button className="btn btn-primary">Connect with Alumni</button>
                    <button className="btn btn-outline">Share Profile</button>
                  </div>
                )}
              </div>

              <hr className="my-6 border-neutral-200" />

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                  <h3 className="text-xl font-semibold mb-4">About Me</h3>
                  {isEditing ? (
                    <textarea
                      defaultValue={user.bio}
                      rows={4}
                      className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none bg-neutral-50"
                    />
                  ) : (
                    <p className="text-neutral-700 mb-6">{user.bio}</p>
                  )}

                  <h4 className="font-semibold mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {user.skills.map((skill, index) => (
                      <span 
                        key={index} 
                        className="px-3 py-1 bg-neutral-100 text-neutral-700 text-sm rounded-full"
                      >
                        {skill}
                      </span>
                    ))}
                    {isEditing && (
                      <button className="px-3 py-1 bg-primary-50 text-primary-600 text-sm rounded-full">
                        + Add Skill
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">Work Experience</h3>
                        {isEditing && (
                          <button className="text-sm text-primary-600 font-medium">+ Add Experience</button>
                        )}
                      </div>
                      <div className="space-y-4">
                        {user.experiences.map((exp) => (
                          <div key={exp.id} className={`p-4 rounded-md ${isEditing ? 'border border-neutral-200' : ''}`}>
                            <div className="flex justify-between">
                              <h4 className="font-semibold">{exp.role}</h4>
                              {isEditing && (
                                <button className="text-neutral-500">
                                  <Edit size={16} />
                                </button>
                              )}
                            </div>
                            <p className="text-neutral-600">{exp.company}</p>
                            <p className="text-neutral-500 text-sm">{exp.duration}</p>
                            <p className="text-neutral-700 mt-2">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">Education</h3>
                        {isEditing && (
                          <button className="text-sm text-primary-600 font-medium">+ Add Education</button>
                        )}
                      </div>
                      <div className="space-y-4">
                        {user.education.map((edu) => (
                          <div key={edu.id} className={`p-4 rounded-md ${isEditing ? 'border border-neutral-200' : ''}`}>
                            <div className="flex justify-between">
                              <h4 className="font-semibold">{edu.institution}</h4>
                              {isEditing && (
                                <button className="text-neutral-500">
                                  <Edit size={16} />
                                </button>
                              )}
                            </div>
                            <p className="text-neutral-600">{edu.degree}</p>
                            <p className="text-neutral-500 text-sm">{edu.duration}</p>
                            <p className="text-neutral-700 mt-2">{edu.grade}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold">Achievements & Certifications</h3>
                        {isEditing && (
                          <button className="text-sm text-primary-600 font-medium">+ Add Achievement</button>
                        )}
                      </div>
                      <ul className="list-disc pl-5 space-y-2">
                        {user.achievements.map((achievement, index) => (
                          <li key={index} className="text-neutral-700">
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <input 
                                  type="text" 
                                  defaultValue={achievement}
                                  className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                                />
                                <button className="text-neutral-500">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12"/>
                                  </svg>
                                </button>
                              </div>
                            ) : (
                              achievement
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div>
                  <div className={`bg-neutral-50 rounded-lg p-5 ${isEditing ? 'border border-neutral-200' : ''}`}>
                    <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Mail size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input 
                            type="email" 
                            defaultValue={user.email}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                          />
                        ) : (
                          <a href={`mailto:${user.email}`} className="text-neutral-800 hover:text-primary-600">
                            {user.email}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input 
                            type="tel" 
                            defaultValue={user.phone}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                          />
                        ) : (
                          <a href={`tel:${user.phone}`} className="text-neutral-800 hover:text-primary-600">
                            {user.phone}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Linkedin size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input 
                            type="text" 
                            defaultValue={user.linkedin}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                          />
                        ) : (
                          <a href={`https://${user.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-neutral-800 hover:text-primary-600">
                            {user.linkedin}
                          </a>
                        )}
                      </div>
                    </div>

                    {!isEditing && (
                      <>
                        <hr className="my-4 border-neutral-200" />
                        <div className="space-y-4">
                          <button className="btn btn-outline w-full flex items-center justify-center">
                            <FileText size={16} className="mr-2" />
                            Download Resume
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {!isEditing && (
                    <motion.div 
                      className="mt-6 bg-primary-50 rounded-lg p-5 border border-primary-100"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <h3 className="text-lg font-semibold mb-3 text-primary-800">Alumni Connections</h3>
                      <p className="text-neutral-700 mb-4">
                        Connect with fellow alumni from your batch or department.
                      </p>
                      <button className="btn btn-primary w-full">
                        Find Connections
                      </button>
                    </motion.div>
                  )}

                  {isEditing && (
                    <div className="mt-6 bg-neutral-50 rounded-lg p-5 border border-neutral-200">
                      <h3 className="text-lg font-semibold mb-3">Privacy Settings</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="text-neutral-700">Profile visibility</label>
                          <select className="bg-white border border-neutral-300 rounded-md text-sm px-2 py-1">
                            <option>All alumni</option>
                            <option>My connections</option>
                            <option>Only me</option>
                          </select>
                        </div>
                        <div className="flex items-center justify-between">
                          <label className="text-neutral-700">Contact info visibility</label>
                          <select className="bg-white border border-neutral-300 rounded-md text-sm px-2 py-1">
                            <option>All alumni</option>
                            <option>My connections</option>
                            <option>Only me</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2">
                          <input type="checkbox" id="notifications" className="rounded text-primary-600" />
                          <label htmlFor="notifications" className="text-neutral-700 text-sm">
                            Receive email notifications about alumni events
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Profile;