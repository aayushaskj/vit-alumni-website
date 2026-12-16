'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useUser } from '@clerk/nextjs';
import {
  Loader2,
  GraduationCap,
  Briefcase,
  Sparkles,
  User,
  Linkedin,
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
} from 'lucide-react';

interface AlumniProfile {
  id: string;
  email: string;
  fullName: string;
  campus: string | null;
  batchYear: number | null;
  department: string | null;
  degree: string | null;
  currentCompany: string | null;
  currentPosition: string | null;
  city: string | null;
  country: string | null;
  bio: string | null;
  linkedinUrl: string | null;
  isOpenToMentor: boolean;
  isOpenToReferrals: boolean;
  isSeekingMentor: boolean;
  isSeekingJobs: boolean;
  profileCompletionPct: number;
  isProfilePublic?: boolean;
}

const CAMPUSES = ['Vellore', 'Chennai', 'Bhopal', 'AP', 'Bangalore', 'Mauritius'];
const DEGREES = ['B.Tech', 'M.Tech', 'MBA', 'M.Sc', 'B.Sc', 'BCA', 'MCA', 'PhD', 'Other'];
const TOTAL_STEPS = 4;

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-neutral-50">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
        </div>
      }
    >
      <OnboardingInner />
    </Suspense>
  );
}

function OnboardingInner() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Only allow internal redirects (no protocol-relative //evil.com URLs).
  const rawRedirect = searchParams.get('redirect_url');
  const finalRedirect =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/\\')
      ? rawRedirect
      : '/profile';

  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<AlumniProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // form state
  const [fullName, setFullName] = useState('');
  const [batchYear, setBatchYear] = useState('');
  const [campus, setCampus] = useState('Vellore');
  const [degree, setDegree] = useState('B.Tech');
  const [department, setDepartment] = useState('');

  const [currentCompany, setCurrentCompany] = useState('');
  const [currentPosition, setCurrentPosition] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  const [isOpenToMentor, setIsOpenToMentor] = useState(false);
  const [isOpenToReferrals, setIsOpenToReferrals] = useState(false);
  const [isSeekingMentor, setIsSeekingMentor] = useState(false);
  const [isSeekingJobs, setIsSeekingJobs] = useState(false);

  const [bio, setBio] = useState('');

  // gate
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace(`/login?redirect_url=${encodeURIComponent('/onboarding')}`);
    }
  }, [isLoaded, isSignedIn, router]);

  // load profile (auto-creates on first GET)
  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch('/api/profile/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load (${res.status})`);
        const data: AlumniProfile = await res.json();
        if (cancelled) return;
        setProfile(data);
        setFullName(data.fullName || '');
        setBatchYear(data.batchYear ? String(data.batchYear) : '');
        setCampus(data.campus || 'Vellore');
        setDegree(data.degree || 'B.Tech');
        setDepartment(data.department || '');
        setCurrentCompany(data.currentCompany || '');
        setCurrentPosition(data.currentPosition || '');
        setCity(data.city || '');
        setCountry(data.country || 'India');
        setLinkedinUrl(data.linkedinUrl || '');
        setIsOpenToMentor(!!data.isOpenToMentor);
        setIsOpenToReferrals(!!data.isOpenToReferrals);
        setIsSeekingMentor(!!data.isSeekingMentor);
        setIsSeekingJobs(!!data.isSeekingJobs);
        setBio(data.bio || '');

        // Already onboarded? Skip.
        if ((data.profileCompletionPct || 0) >= 60 && data.linkedinUrl) {
          router.replace(finalRedirect);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken, router, finalRedirect]);

  // step validation
  const stepErrors = useMemo(() => {
    const errs: Record<number, string | null> = { 1: null, 2: null, 3: null, 4: null };
    if (step >= 1) {
      if (!fullName.trim()) errs[1] = 'Please enter your name.';
      else if (!batchYear || isNaN(parseInt(batchYear, 10))) errs[1] = 'Enter your batch year.';
      else if (!department.trim()) errs[1] = 'Pick or type your branch.';
    }
    if (step >= 2) {
      if (!linkedinUrl.trim()) errs[2] = 'LinkedIn is required so other VITians can verify you.';
      else {
        try {
          const u = new URL(linkedinUrl.trim());
          if (!u.hostname.includes('linkedin.com')) errs[2] = 'That doesn’t look like a LinkedIn URL.';
        } catch {
          errs[2] = 'Please paste a full LinkedIn URL (https://...).';
        }
      }
    }
    return errs;
  }, [step, fullName, batchYear, department, linkedinUrl]);

  const canAdvance = !stepErrors[step];

  async function persistPartial(extra: Record<string, unknown> = {}) {
    const token = await getToken();
    const yr = parseInt(batchYear, 10);
    const body: Record<string, unknown> = {
      fullName: fullName.trim(),
      campus,
      degree: degree || null,
      department: department.trim() || null,
      currentCompany: currentCompany.trim() || null,
      currentPosition: currentPosition.trim() || null,
      city: city.trim() || null,
      country: country.trim() || null,
      linkedinUrl: linkedinUrl.trim() || null,
      isOpenToMentor,
      isOpenToReferrals,
      isSeekingMentor,
      isSeekingJobs,
      bio: bio.trim() || null,
      isProfilePublic: false,
      ...extra,
    };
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
    return (await res.json()) as AlumniProfile;
  }

  async function next() {
    if (!canAdvance) return;
    setSaving(true);
    setError(null);
    try {
      await persistPartial();
      setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function finish() {
    setSaving(true);
    setError(null);
    try {
      await persistPartial({ isProfilePublic: true });
      router.replace(finalRedirect);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
      setSaving(false);
    }
  }

  async function skip() {
    // Skipping must not publish the profile — explicitly leave it private.
    setSaving(true);
    setError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/profile/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ isProfilePublic: false }),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      router.replace(finalRedirect);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
      setSaving(false);
    }
  }

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }
  if (!isSignedIn || !profile) return null;

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Top bar */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-neutral-700">
            <GraduationCap className="w-5 h-5" style={{ color: '#0A2A5E' }} />
            <span className="font-semibold text-sm sm:text-base">VIT Alumni Network</span>
          </Link>
          <button
            onClick={skip}
            disabled={saving}
            className="text-xs text-neutral-500 hover:text-neutral-800 disabled:opacity-50"
          >
            Skip for now
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Progress */}
        <div className="mb-6 sm:mb-8">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-2">
            <span>Step {step} of {TOTAL_STEPS}</span>
            <span>{Math.round((step / TOTAL_STEPS) * 100)}% complete</span>
          </div>
          <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${(step / TOTAL_STEPS) * 100}%`, backgroundColor: '#0A2A5E' }}
            />
          </div>
          <div className="hidden sm:flex items-center justify-between mt-3">
            <StepLabel n={1} cur={step} icon={User} label="Identity" />
            <StepLabel n={2} cur={step} icon={Briefcase} label="Where you are" />
            <StepLabel n={3} cur={step} icon={Sparkles} label="What you want" />
            <StepLabel n={4} cur={step} icon={Check} label="About you" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-5 sm:p-8">
          {error && (
            <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-1">Tell us who you are</h2>
              <p className="text-sm text-neutral-600 mb-6">A few quick details so other VITians can find you.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full name" required>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} placeholder="Your name" autoFocus />
                </Field>
                <Field label="Batch / Graduation year" required>
                  <input value={batchYear} onChange={(e) => setBatchYear(e.target.value)} className={inputCls} placeholder="2020" inputMode="numeric" />
                </Field>
                <Field label="Campus">
                  <select value={campus} onChange={(e) => setCampus(e.target.value)} className={inputCls}>
                    {CAMPUSES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Degree">
                  <select value={degree} onChange={(e) => setDegree(e.target.value)} className={inputCls}>
                    {DEGREES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </Field>
                <Field label="Branch / Department" required className="sm:col-span-2">
                  <input value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} placeholder="e.g. Computer Science and Engineering" />
                </Field>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-1">Where you are now</h2>
              <p className="text-sm text-neutral-600 mb-6">
                LinkedIn helps fellow VITians verify you and reach out the right way.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Current company">
                  <input value={currentCompany} onChange={(e) => setCurrentCompany(e.target.value)} className={inputCls} placeholder="e.g. Google" />
                </Field>
                <Field label="Current role">
                  <input value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} className={inputCls} placeholder="e.g. Software Engineer" />
                </Field>
                <Field label="City">
                  <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} placeholder="e.g. Bangalore" />
                </Field>
                <Field label="Country">
                  <input value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls} placeholder="India" />
                </Field>
                <Field label="LinkedIn URL" required className="sm:col-span-2">
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      className={`${inputCls} pl-9`}
                      placeholder="https://linkedin.com/in/your-handle"
                      type="url"
                    />
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    Required. Other alumni see this when they consider connecting.
                  </p>
                </Field>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-1">What do you want from this?</h2>
              <p className="text-sm text-neutral-600 mb-6">Pick whatever fits — you can change these any time.</p>

              <div className="space-y-3">
                <ToggleRow
                  label="Open to mentor juniors"
                  desc="Junior VITians can request a quick chat or mentorship from you."
                  checked={isOpenToMentor}
                  onChange={setIsOpenToMentor}
                />
                <ToggleRow
                  label="Open to give referrals"
                  desc="Show up in referral search for your company. You only respond when you want to."
                  checked={isOpenToReferrals}
                  onChange={setIsOpenToReferrals}
                />
                <ToggleRow
                  label="Looking for a mentor"
                  desc="Get matched with senior alumni in your field."
                  checked={isSeekingMentor}
                  onChange={setIsSeekingMentor}
                />
                <ToggleRow
                  label="Open to job opportunities"
                  desc="Recruiters in the alumni network can reach out to you."
                  checked={isSeekingJobs}
                  onChange={setIsSeekingJobs}
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 mb-1">One last thing</h2>
              <p className="text-sm text-neutral-600 mb-6">A short intro so others know who they’re talking to. Skip if you want — you can edit later.</p>

              <Field label="About you">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className={`${inputCls} min-h-[120px]`}
                  placeholder="A line or two: what you do, what you’re curious about, fun fact — anything."
                  maxLength={500}
                />
                <p className="text-xs text-neutral-400 mt-1 text-right">{bio.length}/500</p>
              </Field>

              <div className="mt-6 rounded-lg bg-neutral-50 border border-neutral-200 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-neutral-700">
                  Looking good. Hit <span className="font-semibold">Finish</span> to publish your profile to the network.
                </div>
              </div>
            </div>
          )}

          {/* nav */}
          <div className="mt-7 sm:mt-8 pt-5 border-t border-neutral-100 flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-300 text-sm text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={next}
                disabled={!canAdvance || saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-50"
                style={{ backgroundColor: '#0A2A5E' }}
                title={canAdvance ? '' : stepErrors[step] || ''}
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Continue <ArrowRight className="w-4 h-4" /></>}
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-white text-sm font-medium disabled:opacity-50"
                style={{ backgroundColor: '#0A2A5E' }}
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Finish <Check className="w-4 h-4" /></>}
              </button>
            )}
          </div>

          {!canAdvance && stepErrors[step] && (
            <p className="mt-3 text-xs text-amber-700">{stepErrors[step]}</p>
          )}
        </div>
      </div>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white';

function Field({
  label,
  required,
  children,
  className = '',
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-neutral-700 mb-1 inline-block">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

function StepLabel({
  n,
  cur,
  icon: Icon,
  label,
}: {
  n: number;
  cur: number;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  const done = cur > n;
  const active = cur === n;
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
          done ? 'text-white' : active ? 'text-white' : 'bg-neutral-200 text-neutral-500'
        }`}
        style={done || active ? { backgroundColor: '#0A2A5E' } : undefined}
      >
        {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
      </span>
      <span className={`text-xs ${active ? 'text-neutral-900 font-medium' : 'text-neutral-500'}`}>{label}</span>
    </div>
  );
}

function ToggleRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`w-full text-left rounded-xl border p-4 transition flex items-start justify-between gap-3 ${
        checked ? 'border-[#0A2A5E] bg-[#0A2A5E]/5' : 'border-neutral-200 hover:border-neutral-300 bg-white'
      }`}
    >
      <div>
        <div className="font-medium text-neutral-900 text-sm sm:text-base">{label}</div>
        <div className="text-xs sm:text-sm text-neutral-600 mt-0.5">{desc}</div>
      </div>
      <span
        className={`inline-block w-10 h-6 rounded-full relative flex-shrink-0 transition ${
          checked ? '' : 'bg-neutral-300'
        }`}
        style={checked ? { backgroundColor: '#0A2A5E' } : undefined}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </span>
    </button>
  );
}
