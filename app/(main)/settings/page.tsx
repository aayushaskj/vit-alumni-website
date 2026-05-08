'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@clerk/nextjs';
import {
  Loader2,
  CheckCircle2,
  Bell,
  Mail,
  Eye,
  Briefcase,
  Users,
  MessageSquare,
  Calendar,
  Sparkles,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';

interface ProfileSettings {
  id: string;
  email: string;
  fullName: string;
  isOpenToMentor: boolean;
  isOpenToReferrals: boolean;
  isSeekingMentor: boolean;
  isSeekingJobs: boolean;
  isProfilePublic: boolean;
  emailOnMessage: boolean;
  emailOnRsvp: boolean;
  emailOnMentorship: boolean;
  emailOnReferral: boolean;
  emailDigest: boolean;
}

export default function SettingsPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace('/login?redirect_url=/settings');
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    (async () => {
      try {
        const token = await getToken();
        const res = await fetch('/api/profile/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        const data = await res.json();
        if (!cancelled) setProfile(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken]);

  async function update(patch: Partial<ProfileSettings>) {
    if (!profile) return;
    // optimistic
    const before = profile;
    setProfile({ ...profile, ...patch });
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
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const updated = await res.json();
      setProfile(updated);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2000);
    } catch (e) {
      setProfile(before); // rollback
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (!isLoaded || loading || !profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-1 tracking-tight">Settings</h1>
          <p className="text-sm text-neutral-600">Manage what you share, what others see, and what hits your inbox.</p>
        </div>
        {savedFlash && (
          <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Account */}
      <SectionCard
        icon={Mail}
        title="Account"
        desc="Signed in as"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-lg bg-neutral-50 border border-neutral-200">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 truncate">{profile.fullName}</p>
            <p className="text-xs text-neutral-500 truncate">{profile.email}</p>
          </div>
          <Link
            href="/profile"
            className="text-xs font-semibold inline-flex items-center gap-1 hover:opacity-80 flex-shrink-0"
            style={{ color: '#0A2A5E' }}
          >
            Edit profile <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </SectionCard>

      {/* What you're open to */}
      <SectionCard
        icon={Sparkles}
        title="What you're open to"
        desc="Other VITians see these signals on your profile and in directory filters."
      >
        <Toggle
          label="Open to mentor juniors"
          desc="Junior alumni can request a quick chat or mentorship from you."
          icon={Users}
          checked={profile.isOpenToMentor}
          onChange={(v) => update({ isOpenToMentor: v })}
          disabled={saving}
        />
        <Toggle
          label="Open to give referrals"
          desc="Show up in referral search for your company."
          icon={Briefcase}
          checked={profile.isOpenToReferrals}
          onChange={(v) => update({ isOpenToReferrals: v })}
          disabled={saving}
        />
        <Toggle
          label="Looking for a mentor"
          desc="Senior alumni in your field can find you."
          icon={Sparkles}
          checked={profile.isSeekingMentor}
          onChange={(v) => update({ isSeekingMentor: v })}
          disabled={saving}
        />
        <Toggle
          label="Open to job opportunities"
          desc="Recruiters in the network can reach out."
          icon={Briefcase}
          checked={profile.isSeekingJobs}
          onChange={(v) => update({ isSeekingJobs: v })}
          disabled={saving}
        />
      </SectionCard>

      {/* Privacy */}
      <SectionCard
        icon={Eye}
        title="Privacy"
        desc="Control whether you appear in the directory."
      >
        <Toggle
          label="Public profile"
          desc="When off, you’re hidden from the alumni directory and search. Existing conversations and requests still work."
          icon={Eye}
          checked={profile.isProfilePublic}
          onChange={(v) => update({ isProfilePublic: v })}
          disabled={saving}
        />
      </SectionCard>

      {/* Email preferences */}
      <SectionCard
        icon={Bell}
        title="Email notifications"
        desc="Pick what you want in your inbox. In-app notifications still appear regardless."
      >
        <Toggle
          label="New direct messages"
          desc="When someone sends you a message. Debounced so reply storms don’t spam you."
          icon={MessageSquare}
          checked={profile.emailOnMessage}
          onChange={(v) => update({ emailOnMessage: v })}
          disabled={saving}
        />
        <Toggle
          label="Event RSVPs & reminders"
          desc="Confirmation when you RSVP and a reminder before the event."
          icon={Calendar}
          checked={profile.emailOnRsvp}
          onChange={(v) => update({ emailOnRsvp: v })}
          disabled={saving}
        />
        <Toggle
          label="Mentorship requests"
          desc="When someone asks you to mentor them, or responds to your request."
          icon={Users}
          checked={profile.emailOnMentorship}
          onChange={(v) => update({ emailOnMentorship: v })}
          disabled={saving}
        />
        <Toggle
          label="Referral requests"
          desc="When someone asks you to refer them at your company, or responds to your request."
          icon={Briefcase}
          checked={profile.emailOnReferral}
          onChange={(v) => update({ emailOnReferral: v })}
          disabled={saving}
        />
        <Toggle
          label="Weekly digest"
          desc="A short Sunday summary: new alumni, top jobs, upcoming events near you."
          icon={Mail}
          checked={profile.emailDigest}
          onChange={(v) => update({ emailDigest: v })}
          disabled={saving}
        />
      </SectionCard>

      {/* Danger zone */}
      <div className="mt-10 rounded-2xl border border-red-200 bg-red-50/40 p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="text-base font-semibold text-red-900 mb-1">Delete account</h2>
            <p className="text-sm text-red-800/80 mb-3 leading-relaxed">
              This removes your profile from the directory permanently. Sent and received messages
              are kept (for the other party), but you’re anonymized. Reach out and we’ll handle it.
            </p>
            <a
              href="mailto:contact@vitalumni.com?subject=Delete%20my%20VIT%20Alumni%20account"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-300 text-sm font-semibold text-red-700 hover:bg-red-100 transition"
            >
              Email us to delete
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------
function SectionCard({
  icon: Icon,
  title,
  desc,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white border border-neutral-200 rounded-2xl p-5 sm:p-6 mb-5">
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EFF4FB' }}>
          <Icon className="w-5 h-5 text-[#0A2A5E]" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-neutral-900 leading-tight">{title}</h2>
          <p className="text-xs text-neutral-500 mt-0.5">{desc}</p>
        </div>
      </div>
      <div className="space-y-2">
        {children}
      </div>
    </section>
  );
}

function Toggle({
  label,
  desc,
  icon: Icon,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  desc: string;
  icon?: React.ComponentType<{ className?: string }>;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`w-full text-left rounded-xl px-4 py-3.5 transition flex items-start justify-between gap-3 ${
        checked ? 'bg-[#0A2A5E]/[0.04] hover:bg-[#0A2A5E]/[0.06]' : 'hover:bg-neutral-50'
      } disabled:opacity-60`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${checked ? 'text-[#0A2A5E]' : 'text-neutral-400'}`} />
        )}
        <div className="min-w-0">
          <div className={`font-medium text-sm ${checked ? 'text-neutral-900' : 'text-neutral-800'}`}>
            {label}
          </div>
          <div className="text-xs text-neutral-500 mt-0.5 leading-relaxed">{desc}</div>
        </div>
      </div>
      <span
        className={`inline-block w-9 h-5 rounded-full relative flex-shrink-0 transition mt-0.5 ${
          checked ? '' : 'bg-neutral-300'
        }`}
        style={checked ? { backgroundColor: '#0A2A5E' } : undefined}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </span>
    </button>
  );
}
