import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Briefcase, MapPin, GraduationCap, Calendar, Mail, 
  Phone, Linkedin, FileText, Edit, Camera, Plus, X, AlertCircle 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MessagesInbox from '../components/MessagesInbox';

const Profile: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    photo: user?.photo || '',
    city: user?.city || '',
    classOf: user?.classOf || '',
    phoneNumber: user?.phoneNumber || '',
    linkedin: user?.linkedin || '',
    aboutMe: user?.aboutMe || '',
    skills: user?.skills?.join(', ') || '',
    resume: user?.resume || '',
    workExperience: user?.workExperience || [{ company: '', yearsWorked: '', aboutWork: '' }],
    education: user?.education || [{ college: '', degree: '', startYear: '', endYear: '' }],
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleWorkExperienceChange = (index: number, field: string, value: string) => {
    const updated = [...formData.workExperience];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, workExperience: updated }));
  };

  const handleEducationChange = (index: number, field: string, value: string) => {
    const updated = [...formData.education];
    updated[index] = { ...updated[index], [field]: value };
    setFormData(prev => ({ ...prev, education: updated }));
  };

  const addWorkExperience = () => {
    setFormData(prev => ({
      ...prev,
      workExperience: [...prev.workExperience, { company: '', yearsWorked: '', aboutWork: '' }]
    }));
  };

  const removeWorkExperience = (index: number) => {
    setFormData(prev => ({
      ...prev,
      workExperience: prev.workExperience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    setFormData(prev => ({
      ...prev,
      education: [...prev.education, { college: '', degree: '', startYear: '', endYear: '' }]
    }));
  };

  const removeEducation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const profileData = {
        fullName: formData.fullName,
        photo: formData.photo,
        city: formData.city,
        classOf: formData.classOf ? parseInt(formData.classOf) : null,
        phoneNumber: formData.phoneNumber,
        linkedin: formData.linkedin,
        aboutMe: formData.aboutMe,
        skills: formData.skills.split(',').map(skill => skill.trim()).filter(skill => skill),
        resume: formData.resume,
        workExperience: formData.workExperience.filter(exp => exp.company || exp.yearsWorked || exp.aboutWork),
        education: formData.education.filter(edu => edu.college || edu.degree),
        profileCompleted: true,
      };

      const { error } = await updateUserProfile(profileData);
      
      if (error) {
        setError(error.message);
      } else {
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to current user data
    setFormData({
      fullName: user?.fullName || '',
      photo: user?.photo || '',
      city: user?.city || '',
      classOf: user?.classOf || '',
      phoneNumber: user?.phoneNumber || '',
      linkedin: user?.linkedin || '',
      aboutMe: user?.aboutMe || '',
      skills: user?.skills?.join(', ') || '',
      resume: user?.resume || '',
      workExperience: user?.workExperience || [{ company: '', yearsWorked: '', aboutWork: '' }],
      education: user?.education || [{ college: '', degree: '', startYear: '', endYear: '' }],
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold mb-4">Loading your profile...</h2>
          <p className="text-neutral-600">Please wait while we load your information</p>
        </div>
      </div>
    );
  }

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
          {/* Success/Error Messages */}
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-md flex items-start">
              <div className="text-green-600 mr-2">✓</div>
              <span className="text-green-700">{success}</span>
            </div>
          )}
          
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md flex items-start">
              <AlertCircle size={20} className="text-red-500 mr-2 mt-0.5 flex-shrink-0" />
              <span className="text-red-700">{error}</span>
            </div>
          )}

          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            {/* Profile Header */}
            <div className="relative">
              <div className="h-40 bg-neutral-200 w-full">
                <img 
                  src="https://images.pexels.com/photos/1287145/pexels-photo-1287145.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" 
                  alt="Profile Cover" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-16 left-6 md:left-10">
                <div className="relative">
                  <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-neutral-200">
                    {user.photo ? (
                      <img 
                        src={user.photo} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary-100">
                        <span className="text-2xl font-bold text-primary-600">
                          {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="absolute top-4 right-4">
                {!isEditing ? (
                  <button 
                    className="btn bg-white text-primary-600 hover:bg-neutral-100"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                    <Edit size={16} className="ml-2" />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button 
                      className="btn bg-white text-neutral-600 hover:bg-neutral-100"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn btn-primary"
                      onClick={handleSave}
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20 px-6 md:px-10 pb-6">
              <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                  {isEditing ? (
                    <input 
                      type="text" 
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="text-3xl font-bold mb-1 border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                      placeholder="Full Name"
                    />
                  ) : (
                    <h2 className="text-3xl font-bold mb-1">{user.fullName}</h2>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-neutral-600">
                    <div className="flex items-center gap-1">
                      <MapPin size={16} />
                      {isEditing ? (
                        <input 
                          type="text" 
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="text-sm border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent w-40"
                          placeholder="City"
                        />
                      ) : (
                        <span>{user.city || 'Location not specified'}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <GraduationCap size={16} />
                      {isEditing ? (
                        <input 
                          type="number" 
                          name="classOf"
                          value={formData.classOf}
                          onChange={handleInputChange}
                          className="text-sm border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent w-20"
                          placeholder="Year"
                        />
                      ) : (
                        <span>{user.campus || 'VIT'} {user.classOf ? `Class of ${user.classOf}` : 'Alumni'}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <hr className="my-6 border-neutral-200" />

              {/* Main Content */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                  {/* Photo URL */}
                  {isEditing && (
                    <div className="mb-6">
                      <h4 className="font-semibold mb-2">Profile Photo URL</h4>
                      <input
                        type="url"
                        name="photo"
                        value={formData.photo}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                        placeholder="Enter photo URL"
                      />
                    </div>
                  )}

                  {/* About Me */}
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-4">About Me</h3>
                    {isEditing ? (
                      <textarea
                        name="aboutMe"
                        value={formData.aboutMe}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                        placeholder="Tell us about yourself..."
                      />
                    ) : (
                      <p className="text-neutral-700">{user.aboutMe || 'No description provided.'}</p>
                    )}
                  </div>

                  {/* Skills */}
                  <div className="mb-6">
                    <h4 className="font-semibold mb-2">Skills</h4>
                    {isEditing ? (
                      <input
                        type="text"
                        name="skills"
                        value={formData.skills}
                        onChange={handleInputChange}
                        className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                        placeholder="Enter skills separated by commas"
                      />
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {user.skills && user.skills.length > 0 ? (
                          user.skills.map((skill, index) => (
                            <span 
                              key={index} 
                              className="px-3 py-1 bg-neutral-100 text-neutral-700 text-sm rounded-full"
                            >
                              {skill}
                            </span>
                          ))
                        ) : (
                          <span className="text-neutral-500">No skills added</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Work Experience */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-semibold">Work Experience</h3>
                      {isEditing && (
                        <button 
                          onClick={addWorkExperience}
                          className="text-sm text-primary-600 font-medium flex items-center"
                        >
                          <Plus size={16} className="mr-1" />
                          Add Experience
                        </button>
                      )}
                    </div>
                    <div className="space-y-4">
                      {formData.workExperience.map((exp, index) => (
                        <div key={index} className={`p-4 rounded-md ${isEditing ? 'border border-neutral-200' : ''}`}>
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="flex justify-between items-start">
                                <div className="flex-1 space-y-3">
                                  <input
                                    type="text"
                                    value={exp.company}
                                    onChange={(e) => handleWorkExperienceChange(index, 'company', e.target.value)}
                                    className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                    placeholder="Company Name"
                                  />
                                  <input
                                    type="text"
                                    value={exp.yearsWorked}
                                    onChange={(e) => handleWorkExperienceChange(index, 'yearsWorked', e.target.value)}
                                    className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                    placeholder="Years Worked (e.g., 2020-2023)"
                                  />
                                  <textarea
                                    value={exp.aboutWork}
                                    onChange={(e) => handleWorkExperienceChange(index, 'aboutWork', e.target.value)}
                                    className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                    rows={3}
                                    placeholder="About the work..."
                                  />
                                </div>
                                {formData.workExperience.length > 1 && (
                                  <button
                                    onClick={() => removeWorkExperience(index)}
                                    className="ml-2 text-red-500 hover:text-red-700"
                                  >
                                    <X size={20} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            exp.company && (
                              <div>
                                <h4 className="font-semibold">{exp.company}</h4>
                                <p className="text-neutral-500 text-sm">{exp.yearsWorked}</p>
                                <p className="text-neutral-700 mt-2">{exp.aboutWork}</p>
                              </div>
                            )
                          )}
                        </div>
                      ))}
                      {!isEditing && (!user.workExperience || user.workExperience.length === 0) && (
                        <p className="text-neutral-500">No work experience added</p>
                      )}
                    </div>
                  </div>

                  {/* Education */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-xl font-semibold">Education</h3>
                      {isEditing && (
                        <button 
                          onClick={addEducation}
                          className="text-sm text-primary-600 font-medium flex items-center"
                        >
                          <Plus size={16} className="mr-1" />
                          Add Education
                        </button>
                      )}
                    </div>
                    <div className="space-y-4">
                      {formData.education.map((edu, index) => (
                        <div key={index} className={`p-4 rounded-md ${isEditing ? 'border border-neutral-200' : ''}`}>
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="flex justify-between items-start">
                                <div className="flex-1 space-y-3">
                                  <input
                                    type="text"
                                    value={edu.college}
                                    onChange={(e) => handleEducationChange(index, 'college', e.target.value)}
                                    className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                    placeholder="College/University"
                                  />
                                  <input
                                    type="text"
                                    value={edu.degree}
                                    onChange={(e) => handleEducationChange(index, 'degree', e.target.value)}
                                    className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                    placeholder="Degree"
                                  />
                                  <div className="grid grid-cols-2 gap-3">
                                    <input
                                      type="number"
                                      value={edu.startYear}
                                      onChange={(e) => handleEducationChange(index, 'startYear', e.target.value)}
                                      className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                      placeholder="Start Year"
                                    />
                                    <input
                                      type="number"
                                      value={edu.endYear}
                                      onChange={(e) => handleEducationChange(index, 'endYear', e.target.value)}
                                      className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                                      placeholder="End Year"
                                    />
                                  </div>
                                </div>
                                {formData.education.length > 1 && (
                                  <button
                                    onClick={() => removeEducation(index)}
                                    className="ml-2 text-red-500 hover:text-red-700"
                                  >
                                    <X size={20} />
                                  </button>
                                )}
                              </div>
                            </div>
                          ) : (
                            edu.college && (
                              <div>
                                <h4 className="font-semibold">{edu.college}</h4>
                                <p className="text-neutral-600">{edu.degree}</p>
                                <p className="text-neutral-500 text-sm">
                                  {edu.startYear} - {edu.endYear}
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      ))}
                      {!isEditing && (!user.education || user.education.length === 0) && (
                        <p className="text-neutral-500">No education information added</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sidebar */}
                <div>
                  <div className={`bg-neutral-50 rounded-lg p-5 ${isEditing ? 'border border-neutral-200' : ''}`}>
                    <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Mail size={18} className="text-neutral-500" />
                        <span className="text-neutral-800">{user.email}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input 
                            type="tel" 
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleInputChange}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                            placeholder="Phone Number"
                          />
                        ) : (
                          <span className="text-neutral-800">{user.phoneNumber || 'Not provided'}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Linkedin size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input 
                            type="url" 
                            name="linkedin"
                            value={formData.linkedin}
                            onChange={handleInputChange}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                            placeholder="LinkedIn URL"
                          />
                        ) : (
                          user.linkedin ? (
                            <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="text-neutral-800 hover:text-primary-600">
                              LinkedIn Profile
                            </a>
                          ) : (
                            <span className="text-neutral-500">Not provided</span>
                          )
                        )}
                      </div>
                    </div>

                    {/* Resume */}
                    <hr className="my-4 border-neutral-200" />
                    <div>
                      <h4 className="font-semibold mb-2">Resume</h4>
                      {isEditing ? (
                        <input
                          type="url"
                          name="resume"
                          value={formData.resume}
                          onChange={handleInputChange}
                          className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          placeholder="Resume URL"
                        />
                      ) : (
                        user.resume ? (
                          <a 
                            href={user.resume} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn btn-outline w-full flex items-center justify-center"
                          >
                            <FileText size={16} className="mr-2" />
                            View Resume
                          </a>
                        ) : (
                          <span className="text-neutral-500">No resume uploaded</span>
                        )
                      )}
                    </div>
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
                </div>
              </div>
            </div>
          </div>

          {/* Messages Section */}
          {!isEditing && (
            <div className="mt-12">
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2">Messages & Communications</h2>
                <p className="text-neutral-600">
                  Stay connected with fellow alumni through direct messages
                </p>
              </div>
              <MessagesInbox />
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default Profile;