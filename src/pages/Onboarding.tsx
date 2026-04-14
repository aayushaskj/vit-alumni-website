import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowLeft,
  GraduationCap,
  MapPin,
  Briefcase,
  Sparkles,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sanitizeInput } from '../utils/validation';
import type { AlumniProfile } from '../lib/firebase';

const CAMPUSES = [
  { value: 'Vellore', label: 'VIT Vellore' },
  { value: 'Chennai', label: 'VIT Chennai' },
  { value: 'Bhopal', label: 'VIT Bhopal' },
  { value: 'AP', label: 'VIT AP' },
  { value: 'Bangalore', label: 'VIT Bangalore' },
  { value: 'Mauritius', label: 'VIT Mauritius' },
] as const;

const COUNTRY_CODES = [
  { value: '+91', label: '+91 (India)' },
  { value: '+1', label: '+1 (USA/Canada)' },
  { value: '+44', label: '+44 (UK)' },
  { value: '+971', label: '+971 (UAE)' },
  { value: '+65', label: '+65 (Singapore)' },
  { value: '+61', label: '+61 (Australia)' },
];

const DEPARTMENTS = [
  'B.Tech Computer Science',
  'B.Tech Electronics',
  'B.Tech Mechanical Engineering',
  'B.Tech Civil Engineering',
  'B.Tech Electrical Engineering',
  'B.Tech Information Technology',
  'M.Tech Business Analytics',
  'M.Tech Biotechnology',
  'B.Arch Architecture',
  'Other',
];

const INDUSTRIES = [
  'Technology / Software',
  'Finance / Banking',
  'Consulting',
  'Healthcare / Pharma',
  'Manufacturing',
  'Education',
  'Media / Entertainment',
  'Government / Public Sector',
  'Retail / E-commerce',
  'Energy',
  'Student / Studying',
  'Entrepreneurship',
  'Other',
];

const NETWORK_OFFERINGS = [
  'Mentorship to students & juniors',
  'Job referrals at my company',
  'Industry insights / career advice',
  'Startup advice / investment',
  'Opening doors (introductions)',
  'Speaking at events / webinars',
  'Something else (tell us in your profile)',
];

const NETWORK_NEEDS = [
  'Find a job / internship',
  'Mentorship from seniors',
  'Grow my professional network',
  'Find co-founders / startup help',
  'Learn from industry leaders',
  'Access exclusive alumni offers',
  'Reconnect with batchmates',
];

const currentYear = new Date().getFullYear();
const BATCH_YEARS = Array.from({ length: currentYear - 1984 + 1 }, (_, i) => currentYear - i);

const Onboarding: React.FC = () => {
  const { user, loading, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    campus: user?.campus || '',
    batchYear: user?.batchYear?.toString() || '',
    countryCode: user?.countryCode || '+91',
    phoneNumber: user?.phoneNumber || '',
    department: user?.department || '',
    city: user?.city || '',
    currentCompany: user?.currentCompany || '',
    currentRole: user?.currentRole || '',
    industry: user?.industry || '',
    giveToNetwork: user?.giveToNetwork || '',
    wantFromNetwork: user?.wantFromNetwork || '',
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.onboardingCompleted) return <Navigate to="/profile" replace />;

  const handleChange = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: sanitizeInput(value) }));
  };

  const validateStep1 = () => {
    if (!form.fullName.trim()) return 'Please enter your full name';
    if (!form.campus) return 'Please select your VIT campus';
    if (!form.batchYear) return 'Please select your graduation year';
    if (!form.phoneNumber.trim() || form.phoneNumber.replace(/\D/g, '').length < 7)
      return 'Please enter a valid phone number';
    if (!form.department) return 'Please select your department';
    return '';
  };

  const validateStep2 = () => {
    if (!form.city.trim()) return 'Please enter your city';
    if (!form.industry) return 'Please select your industry';
    if (!form.giveToNetwork.trim())
      return 'Please tell us what you can offer to the network';
    if (!form.wantFromNetwork.trim())
      return 'Please tell us what you want from the network';
    return '';
  };

  const goNext = () => {
    const msg = validateStep1();
    if (msg) {
      setError(msg);
      return;
    }
    setError('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setError('');
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    const msg = validateStep2();
    if (msg) {
      setError(msg);
      return;
    }
    setError('');
    setSaving(true);
    const { error: updateError } = await updateUserProfile({
      fullName: form.fullName.trim(),
      campus: form.campus as AlumniProfile['campus'],
      batchYear: parseInt(form.batchYear, 10),
      countryCode: form.countryCode,
      phoneNumber: form.phoneNumber.trim(),
      department: form.department,
      city: form.city.trim(),
      currentCompany: form.currentCompany.trim(),
      currentRole: form.currentRole.trim(),
      industry: form.industry,
      giveToNetwork: form.giveToNetwork.trim(),
      wantFromNetwork: form.wantFromNetwork.trim(),
      onboardingCompleted: true,
    });
    setSaving(false);
    if (updateError) {
      setError(updateError.message);
    } else {
      navigate('/profile', { replace: true, state: { onboarded: true } });
    }
  };

  return (
    <div
      className="min-h-screen py-12 px-4"
      style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #fffbf0 100%)' }}
    >
      <div className="max-w-2xl mx-auto">
        {/* Progress header */}
        <div className="mb-8 text-center">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
            style={{ backgroundColor: '#fffbf0', color: '#F28C28' }}
          >
            <Sparkles size={16} />
            {step === 1 ? "Welcome! Let's get you set up" : 'Tell us about your journey'}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: '#0A2A5E' }}>
            {step === 1 ? 'The basics' : 'Your persona'}
          </h1>
          <p className="text-neutral-600">
            Step {step} of 2 · Takes about 2 minutes
          </p>
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: '#0A2A5E' }} />
            <div
              className="h-1.5 w-16 rounded-full transition-colors"
              style={{ backgroundColor: step === 2 ? '#0A2A5E' : '#d4d4d4' }}
            />
          </div>
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6 md:p-10"
        >
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md flex items-start">
              <AlertCircle size={20} className="text-red-500 mr-2 mt-0.5 flex-shrink-0" />
              <span className="text-red-700 text-sm">{error}</span>
            </div>
          )}

          {step === 1 ? (
            <div className="space-y-5">
              <FieldLabel icon={<GraduationCap size={16} />} label="Full name" required>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className="input"
                  placeholder="Jane Doe"
                />
              </FieldLabel>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FieldLabel label="VIT Campus" required>
                  <select
                    value={form.campus}
                    onChange={(e) => handleChange('campus', e.target.value)}
                    className="input"
                  >
                    <option value="">Select your campus</option>
                    {CAMPUSES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </FieldLabel>

                <FieldLabel label="Graduation year" required>
                  <select
                    value={form.batchYear}
                    onChange={(e) => handleChange('batchYear', e.target.value)}
                    className="input"
                  >
                    <option value="">Select year</option>
                    {BATCH_YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </FieldLabel>
              </div>

              <FieldLabel label="Department" required>
                <select
                  value={form.department}
                  onChange={(e) => handleChange('department', e.target.value)}
                  className="input"
                >
                  <option value="">Select your department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </FieldLabel>

              <FieldLabel label="Phone number" required>
                <div className="flex gap-2">
                  <select
                    value={form.countryCode}
                    onChange={(e) => handleChange('countryCode', e.target.value)}
                    className="input w-36 flex-shrink-0"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={form.phoneNumber}
                    onChange={(e) => handleChange('phoneNumber', e.target.value)}
                    className="input flex-1"
                    placeholder="Phone number"
                  />
                </div>
              </FieldLabel>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={goNext}
                  className="btn btn-primary w-full py-3 text-lg font-semibold flex items-center justify-center gap-2"
                >
                  Continue
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <FieldLabel icon={<MapPin size={16} />} label="Which city are you living in?" required>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  className="input"
                  placeholder="e.g. Bangalore, San Francisco, London"
                />
              </FieldLabel>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FieldLabel icon={<Briefcase size={16} />} label="Where do you work?">
                  <input
                    type="text"
                    value={form.currentCompany}
                    onChange={(e) => handleChange('currentCompany', e.target.value)}
                    className="input"
                    placeholder="Company or organization"
                  />
                </FieldLabel>

                <FieldLabel label="What role are you in?">
                  <input
                    type="text"
                    value={form.currentRole}
                    onChange={(e) => handleChange('currentRole', e.target.value)}
                    className="input"
                    placeholder="e.g. Software Engineer, Analyst"
                  />
                </FieldLabel>
              </div>

              <FieldLabel label="Industry / sector" required>
                <select
                  value={form.industry}
                  onChange={(e) => handleChange('industry', e.target.value)}
                  className="input"
                >
                  <option value="">Select your industry</option>
                  {INDUSTRIES.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </FieldLabel>

              <FieldLabel label="What can you give to the network?" required>
                <div className="space-y-2">
                  <select
                    value={
                      NETWORK_OFFERINGS.includes(form.giveToNetwork) ? form.giveToNetwork : 'custom'
                    }
                    onChange={(e) =>
                      handleChange(
                        'giveToNetwork',
                        e.target.value === 'custom' ? '' : e.target.value
                      )
                    }
                    className="input"
                  >
                    <option value="">Pick one or write your own…</option>
                    {NETWORK_OFFERINGS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                    <option value="custom">Write my own…</option>
                  </select>
                  {(!NETWORK_OFFERINGS.includes(form.giveToNetwork) || !form.giveToNetwork) && (
                    <textarea
                      value={form.giveToNetwork}
                      onChange={(e) => handleChange('giveToNetwork', e.target.value)}
                      className="input"
                      rows={2}
                      placeholder="Share what you'd like to offer…"
                    />
                  )}
                </div>
              </FieldLabel>

              <FieldLabel label="What do you want from the network?" required>
                <div className="space-y-2">
                  <select
                    value={
                      NETWORK_NEEDS.includes(form.wantFromNetwork) ? form.wantFromNetwork : 'custom'
                    }
                    onChange={(e) =>
                      handleChange(
                        'wantFromNetwork',
                        e.target.value === 'custom' ? '' : e.target.value
                      )
                    }
                    className="input"
                  >
                    <option value="">Pick one or write your own…</option>
                    {NETWORK_NEEDS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                    <option value="custom">Write my own…</option>
                  </select>
                  {(!NETWORK_NEEDS.includes(form.wantFromNetwork) || !form.wantFromNetwork) && (
                    <textarea
                      value={form.wantFromNetwork}
                      onChange={(e) => handleChange('wantFromNetwork', e.target.value)}
                      className="input"
                      rows={2}
                      placeholder="Tell us what you're hoping to get…"
                    />
                  )}
                </div>
              </FieldLabel>

              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="btn btn-outline py-3 text-base font-semibold flex items-center justify-center gap-2 flex-1"
                >
                  <ArrowLeft size={18} />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving}
                  className="btn btn-primary py-3 text-base font-semibold flex items-center justify-center gap-2 flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    'Finishing up…'
                  ) : (
                    <>
                      Complete profile
                      <CheckCircle size={18} />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

/** Small label component used inside the onboarding form */
const FieldLabel: React.FC<{
  label: string;
  required?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ label, required, icon, children }) => (
  <label className="block">
    <span className="flex items-center gap-2 text-sm font-medium text-neutral-700 mb-1.5">
      {icon}
      {label}
      {required && <span className="text-red-500">*</span>}
    </span>
    {children}
  </label>
);

export default Onboarding;
