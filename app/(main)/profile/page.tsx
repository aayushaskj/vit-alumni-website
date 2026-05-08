'use client';

import { useEffect, useState } from 'react';
import { useUser, useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Mail, Phone, Building2, MapPin, GraduationCap, Linkedin, CheckCircle2 } from 'lucide-react';

interface AlumniProfile {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string | null;
  campus: string;
  batchYear: number | null;
  department: string | null;
  degree: string | null;
  currentCompany: string | null;
  currentPosition: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  linkedinUrl: string | null;
  isVerified: boolean;
  profileCompletionPct: number;
}

const CAMPUSES = ['Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius'];

export default function ProfilePage() {
  const { isLoaded, isSignedIn, user: clerkUser } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<AlumniProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [campus, setCampus] = useState('Vellore');
  const [batchYear, setBatchYear] = useState<string>('');
  const [department, setDepartment] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentPosition, setCurrentPosition] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [bio, setBio] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  // Redirect if not signed in
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace('/login');
    }
  }, [isLoaded, isSignedIn, router]);

  // Load profile
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch('/api/profile/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load profile (${res.status})`);
        const data: AlumniProfile = await res.json();
        if (cancelled) return;
        setProfile(data);
        setFullName(data.fullName || '');
        setPhoneNumber(data.phoneNumber || '');
        setCampus(data.campus || 'Vellore');
        setBatchYear(data.batchYear ? String(data.batchYear) : '');
        setDepartment(data.department || '');
        setDegree(data.degree || 'B.Tech');
        setCurrentCompany(data.currentCompany || '');
        setCurrentPosition(data.currentPosition || '');
        setCity(data.city || '');
        setCountry(data.country || 'India');
        setBio(data.bio || '');
        setLinkedinUrl(data.linkedinUrl || '');
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load profile');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const token = await getToken();
      const body: Record<string, unknown> = {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        campus,
        department: department.trim() || undefined,
        degree: degree.trim() || undefined,
        currentCompany: currentCompany.trim() || undefined,
        currentPosition: currentPosition.trim() || undefined,
        city: city.trim() || undefined,
        country: country.trim() || undefined,
        bio: bio.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
      };
      const yr = parseInt(batchYear, 10);
      if (!isNaN(yr) && yr >= 1984 && yr <= 2030) body.batchYear = yr;

      const res = await fetch('/api/profile/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Save failed (${res.status})`);
      }
      const updated: AlumniProfile = await res.json();
      setProfile(updated);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2500);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isSignedIn || !profile) {
    return null;
  }

  const initials = (profile.fullName || profile.email || 'U')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      {/* Header card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
        <div className="h-24 sm:h-32" style={{ background: 'linear-gradient(135deg, #0A2A5E 0%, #082149 100%)' }}></div>
        <div className="px-4 sm:px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4 -mt-10 sm:-mt-12">
            {profile.profileImageUrl || clerkUser?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.profileImageUrl || clerkUser?.imageUrl}
                alt={profile.fullName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-md object-cover bg-white"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-md bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
                {initials}
              </div>
            )}
            <div className="sm:pb-2 min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2 break-words">
                {profile.fullName}
                {profile.isVerified && <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />}
              </h1>
              <p className="text-gray-600 text-sm flex items-center gap-1 truncate">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{profile.email}</span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
            <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" /> VIT {profile.campus}</span>
            {profile.batchYear && <span>Class of {profile.batchYear}</span>}
            {profile.currentCompany && (
              <span className="flex items-center gap-1"><Building2 className="w-4 h-4" /> {profile.currentCompany}</span>
            )}
            {profile.city && (
              <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {profile.city}</span>
            )}
          </div>

          {/* Completion bar */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
              <span>Profile completion</span>
              <span className="font-semibold">{profile.profileCompletionPct}%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${profile.profileCompletionPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6 space-y-6">
        <h2 className="text-lg font-semibold text-gray-900">Edit your profile</h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Full name" required>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} required />
          </Field>
          <Field label="Phone">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} className={inputCls} placeholder="+91 98xxxxxxxx" />
            </div>
          </Field>
          <Field label="Campus">
            <select value={campus} onChange={(e) => setCampus(e.target.value)} className={inputCls}>
              {CAMPUSES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Batch / Graduation year">
            <input value={batchYear} onChange={(e) => setBatchYear(e.target.value)} className={inputCls} placeholder="2020" inputMode="numeric" />
          </Field>
          <Field label="Degree">
            <input value={degree} onChange={(e) => setDegree(e.target.value)} className={inputCls} placeholder="B.Tech" />
          </Field>
          <Field label="Department / Branch">
            <input value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} placeholder="Computer Science and Engineering" />
          </Field>
          <Field label="Current company">
            <input value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} className={inputCls} placeholder="Acme Corp" />
          </Field>
          <Field label="Current role">
            <input value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} className={inputCls} placeholder="Software Engineer" />
          </Field>
          <Field label="City">
            <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} placeholder="Bangalore" />
          </Field>
          <Field label="Country">
            <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="India" />
          </Field>
        </div>

        <Field label="LinkedIn URL">
          <div className="flex items-center gap-2">
            <Linkedin className="w-4 h-4 text-gray-400" />
            <input value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className={inputCls} placeholder="https://linkedin.com/in/your-handle" type="url" />
          </div>
        </Field>

        <Field label="About you">
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} className={`${inputCls} min-h-[100px]`} placeholder="A short bio that helps fellow VITians know you." />
        </Field>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          {savedFlash && (
            <span className="text-sm text-green-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-lg text-sm font-medium"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white';

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700 mb-1 inline-block">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}
