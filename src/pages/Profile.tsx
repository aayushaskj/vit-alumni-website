import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Briefcase,
  MapPin,
  GraduationCap,
  Mail,
  Phone,
  Linkedin,
  FileText,
  Edit,
  Plus,
  X,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Users,
  Building2,
  Target,
  Heart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MessagesInbox from '../components/MessagesInbox';

const Profile: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const location = useLocation();
  const justOnboarded = Boolean((location.state as { onboarded?: boolean } | null)?.onboarded);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showWelcome, setShowWelcome] = useState(justOnboarded);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    photoURL: user?.photoURL || '',
    city: user?.city || '',
    batchYear: user?.batchYear?.toString() || '',
    phoneNumber: user?.phoneNumber || '',
    countryCode: user?.countryCode || '+91',
    linkedinUrl: user?.linkedinUrl || '',
    bio: user?.bio || '',
    currentCompany: user?.currentCompany || '',
    currentRole: user?.currentRole || '',
    industry: user?.industry || '',
    giveToNetwork: user?.giveToNetwork || '',
    wantFromNetwork: user?.wantFromNetwork || '',
    skills: user?.skills?.join(', ') || '',
    resumeUrl: user?.resumeUrl || '',
    workExperience:
      user?.workExperience && user.workExperience.length
        ? user.workExperience
        : [{ company: '', yearsWorked: '', aboutWork: '' }],
    education:
      user?.education && user.education.length
        ? user.education
        : [{ college: '', degree: '', startYear: '', endYear: '' }],
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        photoURL: user.photoURL || '',
        city: user.city || '',
        batchYear: user.batchYear?.toString() || '',
        phoneNumber: user.phoneNumber || '',
        countryCode: user.countryCode || '+91',
        linkedinUrl: user.linkedinUrl || '',
        bio: user.bio || '',
        currentCompany: user.currentCompany || '',
        currentRole: user.currentRole || '',
        industry: user.industry || '',
        giveToNetwork: user.giveToNetwork || '',
        wantFromNetwork: user.wantFromNetwork || '',
        skills: user.skills?.join(', ') || '',
        resumeUrl: user.resumeUrl || '',
        workExperience:
          user.workExperience && user.workExperience.length
            ? user.workExperience
            : [{ company: '', yearsWorked: '', aboutWork: '' }],
        education:
          user.education && user.education.length
            ? user.education
            : [{ college: '', degree: '', startYear: '', endYear: '' }],
      });
    }
  }, [user]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleWorkExperienceChange = (index: number, field: string, value: string) => {
    const updated = [...formData.workExperience];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, workExperience: updated }));
  };

  const handleEducationChange = (index: number, field: string, value: string) => {
    const updated = [...formData.education];
    updated[index] = { ...updated[index], [field]: value };
    setFormData((prev) => ({ ...prev, education: updated }));
  };

  const addWorkExperience = () =>
    setFormData((p) => ({
      ...p,
      workExperience: [...p.workExperience, { company: '', yearsWorked: '', aboutWork: '' }],
    }));

  const removeWorkExperience = (index: number) =>
    setFormData((p) => ({
      ...p,
      workExperience: p.workExperience.filter((_, i) => i !== index),
    }));

  const addEducation = () =>
    setFormData((p) => ({
      ...p,
      education: [...p.education, { college: '', degree: '', startYear: '', endYear: '' }],
    }));

  const removeEducation = (index: number) =>
    setFormData((p) => ({
      ...p,
      education: p.education.filter((_, i) => i !== index),
    }));

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    const { error: updateError } = await updateUserProfile({
      fullName: formData.fullName.trim(),
      photoURL: formData.photoURL.trim(),
      city: formData.city.trim(),
      batchYear: formData.batchYear ? parseInt(formData.batchYear, 10) : undefined,
      phoneNumber: formData.phoneNumber.trim(),
      countryCode: formData.countryCode,
      linkedinUrl: formData.linkedinUrl.trim(),
      bio: formData.bio.trim(),
      currentCompany: formData.currentCompany.trim(),
      currentRole: formData.currentRole.trim(),
      industry: formData.industry.trim(),
      giveToNetwork: formData.giveToNetwork.trim(),
      wantFromNetwork: formData.wantFromNetwork.trim(),
      skills: formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      resumeUrl: formData.resumeUrl.trim(),
      workExperience: formData.workExperience.filter(
        (e) => e.company || e.yearsWorked || e.aboutWork
      ),
      education: formData.education.filter((e) => e.college || e.degree),
    });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
    } else {
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <>
      {/* Welcome banner — only shown right after onboarding */}
      {showWelcome && (
        <motion.section
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-white py-10 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #F28C28 100%)' }}
        >
          <div className="container-custom">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
              <div className="flex items-start gap-3">
                <Sparkles size={28} className="flex-shrink-0 mt-1" />
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    Welcome to the network, {user.fullName.split(' ')[0]}!
                  </h2>
                  <p className="text-white/90">
                    Your profile is live. Explore the directory to find fellow VITians.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Link
                  to="/network"
                  className="btn bg-white text-primary-700 hover:bg-neutral-100 font-semibold"
                >
                  Explore the Network
                  <ArrowRight size={18} className="ml-2" />
                </Link>
                <button
                  onClick={() => setShowWelcome(false)}
                  className="btn border-2 border-white/40 text-white hover:bg-white/10"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      )}

      <section
        className="text-white py-16"
        style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}
      >
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-white">My Alumni Profile</h1>
          <p className="text-xl text-white/80">Manage your information and connections</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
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

          <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-neutral-200">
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
                <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-neutral-200 shadow-lg">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ backgroundColor: '#f0f4ff' }}
                    >
                      <span className="text-3xl font-bold" style={{ color: '#0A2A5E' }}>
                        {user.fullName?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div className="absolute top-4 right-4">
                {!isEditing ? (
                  <button
                    className="btn bg-white text-primary-600 hover:bg-neutral-100 shadow"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit Profile
                    <Edit size={16} className="ml-2" />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      className="btn bg-white text-neutral-600 hover:bg-neutral-100 shadow"
                      onClick={handleCancel}
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn btn-primary shadow"
                      onClick={handleSave}
                      disabled={loading}
                    >
                      {loading ? 'Saving…' : 'Save Profile'}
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
                          name="batchYear"
                          value={formData.batchYear}
                          onChange={handleInputChange}
                          className="text-sm border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent w-20"
                          placeholder="Year"
                        />
                      ) : (
                        <span>
                          {user.campus ? `VIT ${user.campus}` : 'VIT'}{' '}
                          {user.batchYear ? `· Class of ${user.batchYear}` : '· Alumni'}
                        </span>
                      )}
                    </div>
                    {user.currentCompany && !isEditing && (
                      <div className="flex items-center gap-1">
                        <Briefcase size={16} />
                        <span>
                          {user.currentRole ? `${user.currentRole} at ` : ''}
                          {user.currentCompany}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <hr className="my-6 border-neutral-200" />

              {/* Persona highlight (read-only) */}
              {!isEditing && (user.giveToNetwork || user.wantFromNetwork) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {user.giveToNetwork && (
                    <div
                      className="rounded-lg p-5 border"
                      style={{ backgroundColor: '#fffbf0', borderColor: '#fde4c7' }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Heart size={18} style={{ color: '#F28C28' }} />
                        <h4 className="font-semibold" style={{ color: '#0A2A5E' }}>
                          What I offer
                        </h4>
                      </div>
                      <p className="text-neutral-700 text-sm">{user.giveToNetwork}</p>
                    </div>
                  )}
                  {user.wantFromNetwork && (
                    <div
                      className="rounded-lg p-5 border"
                      style={{ backgroundColor: '#f0f4ff', borderColor: '#c7d8ff' }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Target size={18} style={{ color: '#0A2A5E' }} />
                        <h4 className="font-semibold" style={{ color: '#0A2A5E' }}>
                          What I'm looking for
                        </h4>
                      </div>
                      <p className="text-neutral-700 text-sm">{user.wantFromNetwork}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2">
                  {isEditing && (
                    <div className="mb-6 space-y-3">
                      <div>
                        <h4 className="font-semibold mb-2">Profile Photo URL</h4>
                        <input
                          type="url"
                          name="photoURL"
                          value={formData.photoURL}
                          onChange={handleInputChange}
                          className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          placeholder="https://…"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <h4 className="font-semibold mb-2">Current Company</h4>
                          <input
                            type="text"
                            name="currentCompany"
                            value={formData.currentCompany}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">Current Role</h4>
                          <input
                            type="text"
                            name="currentRole"
                            value={formData.currentRole}
                            onChange={handleInputChange}
                            className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <h4 className="font-semibold mb-2">What I offer to the network</h4>
                          <textarea
                            name="giveToNetwork"
                            value={formData.giveToNetwork}
                            onChange={handleInputChange}
                            rows={2}
                            className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">What I'm looking for</h4>
                          <textarea
                            name="wantFromNetwork"
                            value={formData.wantFromNetwork}
                            onChange={handleInputChange}
                            rows={2}
                            className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* About */}
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-4">About Me</h3>
                    {isEditing ? (
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full p-3 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                        placeholder="Tell us about yourself…"
                      />
                    ) : (
                      <p className="text-neutral-700">{user.bio || 'No description provided.'}</p>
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
                          user.skills.map((skill, i) => (
                            <span
                              key={i}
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
                          type="button"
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
                        <div
                          key={index}
                          className={`p-4 rounded-md ${
                            isEditing ? 'border border-neutral-200' : ''
                          }`}
                        >
                          {isEditing ? (
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1 space-y-3">
                                <input
                                  type="text"
                                  value={exp.company}
                                  onChange={(e) =>
                                    handleWorkExperienceChange(index, 'company', e.target.value)
                                  }
                                  className="w-full p-2 border border-neutral-300 rounded-md"
                                  placeholder="Company Name"
                                />
                                <input
                                  type="text"
                                  value={exp.yearsWorked}
                                  onChange={(e) =>
                                    handleWorkExperienceChange(index, 'yearsWorked', e.target.value)
                                  }
                                  className="w-full p-2 border border-neutral-300 rounded-md"
                                  placeholder="Years (e.g., 2020–2023)"
                                />
                                <textarea
                                  value={exp.aboutWork}
                                  onChange={(e) =>
                                    handleWorkExperienceChange(index, 'aboutWork', e.target.value)
                                  }
                                  className="w-full p-2 border border-neutral-300 rounded-md"
                                  rows={3}
                                  placeholder="About the work…"
                                />
                              </div>
                              {formData.workExperience.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeWorkExperience(index)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X size={20} />
                                </button>
                              )}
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
                      {!isEditing &&
                        (!user.workExperience || user.workExperience.length === 0) && (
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
                          type="button"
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
                        <div
                          key={index}
                          className={`p-4 rounded-md ${
                            isEditing ? 'border border-neutral-200' : ''
                          }`}
                        >
                          {isEditing ? (
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex-1 space-y-3">
                                <input
                                  type="text"
                                  value={edu.college}
                                  onChange={(e) =>
                                    handleEducationChange(index, 'college', e.target.value)
                                  }
                                  className="w-full p-2 border border-neutral-300 rounded-md"
                                  placeholder="College/University"
                                />
                                <input
                                  type="text"
                                  value={edu.degree}
                                  onChange={(e) =>
                                    handleEducationChange(index, 'degree', e.target.value)
                                  }
                                  className="w-full p-2 border border-neutral-300 rounded-md"
                                  placeholder="Degree"
                                />
                                <div className="grid grid-cols-2 gap-3">
                                  <input
                                    type="text"
                                    value={edu.startYear}
                                    onChange={(e) =>
                                      handleEducationChange(index, 'startYear', e.target.value)
                                    }
                                    className="w-full p-2 border border-neutral-300 rounded-md"
                                    placeholder="Start Year"
                                  />
                                  <input
                                    type="text"
                                    value={edu.endYear}
                                    onChange={(e) =>
                                      handleEducationChange(index, 'endYear', e.target.value)
                                    }
                                    className="w-full p-2 border border-neutral-300 rounded-md"
                                    placeholder="End Year"
                                  />
                                </div>
                              </div>
                              {formData.education.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeEducation(index)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <X size={20} />
                                </button>
                              )}
                            </div>
                          ) : (
                            edu.college && (
                              <div>
                                <h4 className="font-semibold">{edu.college}</h4>
                                <p className="text-neutral-600">{edu.degree}</p>
                                <p className="text-neutral-500 text-sm">
                                  {edu.startYear} – {edu.endYear}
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
                  <div
                    className={`bg-neutral-50 rounded-lg p-5 ${
                      isEditing ? 'border border-neutral-200' : ''
                    }`}
                  >
                    <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Mail size={18} className="text-neutral-500" />
                        <span className="text-neutral-800 text-sm break-all">{user.email}</span>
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
                          <span className="text-neutral-800">
                            {user.countryCode} {user.phoneNumber || 'Not provided'}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Linkedin size={18} className="text-neutral-500" />
                        {isEditing ? (
                          <input
                            type="url"
                            name="linkedinUrl"
                            value={formData.linkedinUrl}
                            onChange={handleInputChange}
                            className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                            placeholder="LinkedIn URL"
                          />
                        ) : user.linkedinUrl ? (
                          <a
                            href={user.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-neutral-800 hover:text-primary-600"
                          >
                            LinkedIn Profile
                          </a>
                        ) : (
                          <span className="text-neutral-500">Not provided</span>
                        )}
                      </div>
                      {(user.industry || isEditing) && (
                        <div className="flex items-center gap-3">
                          <Building2 size={18} className="text-neutral-500" />
                          {isEditing ? (
                            <input
                              type="text"
                              name="industry"
                              value={formData.industry}
                              onChange={handleInputChange}
                              className="w-full border-b border-neutral-300 focus:border-primary-500 focus:outline-none bg-transparent"
                              placeholder="Industry"
                            />
                          ) : (
                            <span className="text-neutral-800">{user.industry}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <hr className="my-4 border-neutral-200" />
                    <div>
                      <h4 className="font-semibold mb-2">Resume</h4>
                      {isEditing ? (
                        <input
                          type="url"
                          name="resumeUrl"
                          value={formData.resumeUrl}
                          onChange={handleInputChange}
                          className="w-full p-2 border border-neutral-300 rounded-md focus:border-primary-500 focus:outline-none"
                          placeholder="Resume URL"
                        />
                      ) : user.resumeUrl ? (
                        <a
                          href={user.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline w-full flex items-center justify-center"
                        >
                          <FileText size={16} className="mr-2" />
                          View Resume
                        </a>
                      ) : (
                        <span className="text-neutral-500">No resume uploaded</span>
                      )}
                    </div>
                  </div>

                  {!isEditing && (
                    <motion.div
                      className="mt-6 rounded-lg p-5 border"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      style={{ backgroundColor: '#f0f4ff', borderColor: '#c7d8ff' }}
                    >
                      <h3
                        className="text-lg font-semibold mb-3 flex items-center gap-2"
                        style={{ color: '#0A2A5E' }}
                      >
                        <Users size={18} />
                        Alumni Connections
                      </h3>
                      <p className="text-neutral-700 mb-4 text-sm">
                        Connect with fellow alumni from your batch or department.
                      </p>
                      <Link to="/network" className="btn btn-primary w-full">
                        Find Connections
                      </Link>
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
