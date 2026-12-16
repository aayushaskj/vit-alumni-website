'use client';

import { useEffect, useState } from 'react';
import { useAuth, useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import {
  Loader2,
  Search,
  Users,
  Heart,
  X,
  CheckCircle2,
  Building2,
  GraduationCap,
  MapPin,
  Linkedin,
} from 'lucide-react';

interface Alumni {
  id: string;
  fullName: string;
  campus: string | null;
  batchYear: number | null;
  department: string | null;
  currentCompany: string | null;
  currentPosition: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  bio: string | null;
  profileImageUrl: string | null;
  linkedinUrl: string | null;
  isVerified: boolean;
  isOpenToMentor: boolean;
}

const PAGE_SIZE = 24;

export default function MentorshipPage() {
  const { isLoaded, isSignedIn } = useUser();
  const { getToken } = useAuth();
  const router = useRouter();

  const [view, setView] = useState<'browse' | 'settings'>('browse');
  const [mentors, setMentors] = useState<Alumni[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [userProfile, setUserProfile] = useState<Alumni | null>(null);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState<string | null>(null);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Alumni | null>(null);
  const [requestGoals, setRequestGoals] = useState('');
  const [requestMessage, setRequestMessage] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [requestSuccess, setRequestSuccess] = useState(false);

  const [toggleMentorLoading, setToggleMentorLoading] = useState(false);
  const [toggleMentorError, setToggleMentorError] = useState<string | null>(null);

  // Removed forced redirect — now browsable when logged out

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => { setPage(1); }, [debouncedSearch]);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        // Public browse: send token if signed in, but don't gate the fetch on it.
        // Server-side pagination + search: mentor=1, limit/offset, real total.
        const token = isSignedIn ? await getToken() : null;
        const params = new URLSearchParams({
          mentor: '1',
          limit: String(PAGE_SIZE),
          offset: String((page - 1) * PAGE_SIZE),
        });
        if (debouncedSearch) params.set('search', debouncedSearch);
        const res = await fetch(`/api/alumni?${params.toString()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load mentors (${res.status})`);
        const data = await res.json();
        if (cancelled) return;
        // Contract: { alumni, total, limit, offset }. Tolerate legacy array.
        if (Array.isArray(data)) {
          const onlyMentors = data.filter((a: Alumni) => a.isOpenToMentor);
          setMentors(onlyMentors);
          setTotal(onlyMentors.length);
        } else {
          setMentors(Array.isArray(data.alumni) ? data.alumni : []);
          setTotal(typeof data.total === 'number' ? data.total : (data.alumni?.length ?? 0));
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load mentors');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken, page, debouncedSearch]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || view !== 'settings') return;
    let cancelled = false;
    (async () => {
      setUserLoading(true);
      setUserError(null);
      try {
        const token = await getToken();
        const res = await fetch('/api/profile/me', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`Failed to load profile (${res.status})`);
        const data: Alumni = await res.json();
        if (!cancelled) setUserProfile(data);
      } catch (e) {
        if (!cancelled) setUserError(e instanceof Error ? e.message : 'Failed to load profile');
      } finally {
        if (!cancelled) setUserLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken, view]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageItems = mentors;

  const [createdConvId, setCreatedConvId] = useState<string | null>(null);

  const handleRequestOpen = (mentor: Alumni) => {
    if (!isSignedIn) {
      router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setSelectedMentor(mentor);
    setRequestGoals('');
    setRequestMessage('');
    setRequestError(null);
    setRequestSuccess(false);
    setCreatedConvId(null);
    setShowRequestModal(true);
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;
    const pitch = requestGoals.trim();
    if (pitch.length < 20) {
      setRequestError('Tell them a little more — at least 20 characters.');
      return;
    }
    setRequestSubmitting(true);
    setRequestError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/mentorships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          mentorId: selectedMentor.id,
          goals: pitch,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setCreatedConvId(data.conversationId || null);
      setRequestSuccess(true);
    } catch (e) {
      setRequestError(e instanceof Error ? e.message : 'Failed to submit request');
    } finally {
      setRequestSubmitting(false);
    }
  };

  const handleToggleMentor = async () => {
    if (!userProfile) return;
    setToggleMentorLoading(true);
    setToggleMentorError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/profile/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          isOpenToMentor: !userProfile.isOpenToMentor,
        }),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      const updated = await res.json();
      setUserProfile(updated);
    } catch (e) {
      setToggleMentorError(e instanceof Error ? e.message : 'Failed to update');
    } finally {
      setToggleMentorLoading(false);
    }
  };

  if (!isLoaded || (loading && !hasLoaded && view === 'browse') || (view === 'settings' && userLoading)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (view === 'settings') {
    if (!isSignedIn) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Mentorship settings</h1>
          <p className="text-gray-600 mb-6">Sign in to manage your mentorship preferences</p>
          <button
            onClick={() => router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`)}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Sign in
          </button>
        </div>
      );
    }
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Mentorship settings</h1>
          <p className="text-gray-600">Control your mentorship preferences</p>
        </div>

        {userError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
            {userError}
          </div>
        )}

        {userProfile && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Become a mentor</h2>
                <p className="text-gray-600">Let other alumni know you&apos;re open to mentoring them</p>
              </div>
              <button
                onClick={handleToggleMentor}
                disabled={toggleMentorLoading}
                className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
                  userProfile.isOpenToMentor
                    ? 'bg-green-100 hover:bg-green-200 text-green-700 border border-green-300'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
                } disabled:opacity-50`}
              >
                {toggleMentorLoading ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : null}
                {userProfile.isOpenToMentor ? 'You are a mentor' : 'Become a mentor'}
              </button>
            </div>
          </div>
        )}

        <div className="mt-4">
          <button
            onClick={() => setView('browse')}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Back to browsing
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Find a mentor</h1>
        <p className="text-gray-600 mb-6">
          {total === 0
            ? debouncedSearch
              ? 'No mentors match your search.'
              : 'No mentors available yet.'
            : debouncedSearch
              ? `${total} mentor${total === 1 ? '' : 's'} matching “${debouncedSearch}”.`
              : `${total} mentor${total === 1 ? '' : 's'} open to mentoring${loading ? ' · updating…' : ''}.`}
        </p>

        <div className="flex gap-4">
          <button
            onClick={() => {
              if (!isSignedIn) {
                router.push(`/login?redirect_url=${encodeURIComponent(window.location.pathname)}`);
              } else {
                setView('settings');
              }
            }}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium"
          >
            <Heart className="w-4 h-4" />
            Become a mentor
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, company, expertise, location…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && !loading && total === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Users className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No mentors found</h3>
          <p className="text-gray-600 text-sm max-w-md mx-auto mb-4">
            {debouncedSearch
              ? 'Try a different search.'
              : 'No alumni are currently offering mentorship. Check back soon!'}
          </p>
        </div>
      )}

      {pageItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {pageItems.map((mentor) => (
              <MentorCard
                key={mentor.id}
                mentor={mentor}
                onRequest={() => handleRequestOpen(mentor)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">Page {page} of {totalPages} · {total} mentor{total === 1 ? '' : 's'}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm disabled:opacity-50 hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showRequestModal && selectedMentor && (
        <Modal onClose={() => setShowRequestModal(false)}>
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Request mentorship</h2>
              <button
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-600 mb-4">
              Requesting mentorship from <strong>{selectedMentor.fullName}</strong>
            </p>

            {requestSuccess ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm">
                  <strong>Sent.</strong> Your message landed in {selectedMentor.fullName.split(' ')[0]}&apos;s inbox.
                  When they reply, you&apos;ll get a notification.
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Close
                  </button>
                  {createdConvId && (
                    <button
                      type="button"
                      onClick={() => router.push(`/messages?c=${createdConvId}`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                      style={{ backgroundColor: '#0A2A5E' }}
                    >
                      Open conversation
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                {requestError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {requestError}
                  </div>
                )}

                <p className="text-xs text-neutral-500 -mt-1">
                  This becomes the first message in a chat with {selectedMentor.fullName.split(' ')[0]}.
                  After this, it&apos;s a normal conversation.
                </p>

                <label className="block">
                  <span className="text-sm font-medium text-neutral-700 mb-1 block">Your message</span>
                  <textarea
                    value={requestGoals}
                    onChange={(e) => setRequestGoals(e.target.value)}
                    placeholder={`Hi ${selectedMentor.fullName.split(' ')[0]} — I'm a ${userProfile?.batchYear ? `'${String(userProfile.batchYear).slice(-2)} ` : ''}VITian working on… and I'd love your guidance with…`}
                    required
                    minLength={20}
                    maxLength={2000}
                    rows={6}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white"
                  />
                  <div className="flex justify-between mt-1 text-[11px] text-neutral-400">
                    <span>{requestGoals.trim().length < 20 ? `${20 - requestGoals.trim().length} more characters` : 'Looking good'}</span>
                    <span>{requestGoals.length}/2000</span>
                  </div>
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRequestModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={requestSubmitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    {requestSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {requestSubmitting ? 'Sending…' : 'Send message'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function MentorCard({ mentor, onRequest }: { mentor: Alumni; onRequest: () => void }) {
  const initials = (mentor.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        {mentor.profileImageUrl ? (
          <img src={mentor.profileImageUrl} alt={mentor.fullName} className="w-14 h-14 rounded-full object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate flex items-center gap-1">
            {mentor.fullName}
            {mentor.isVerified && <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />}
          </h3>
          {mentor.currentPosition && (
            <p className="text-sm text-gray-600 truncate">{mentor.currentPosition}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5 text-sm text-gray-600 mb-3">
        {mentor.currentCompany && (
          <div className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{mentor.currentCompany}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">VIT {mentor.campus}{mentor.batchYear ? ` · '${String(mentor.batchYear).slice(-2)}` : ''}</span>
        </div>
        {mentor.city && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{mentor.city}{mentor.country && mentor.country !== 'India' ? `, ${mentor.country}` : ''}</span>
          </div>
        )}
      </div>

      {mentor.bio && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{mentor.bio}</p>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
        {mentor.linkedinUrl && (
          <a
            href={mentor.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-blue-700"
            title="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        )}
        <button
          onClick={onRequest}
          className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white"
        >
          Request
        </button>
      </div>
    </div>
  );
}

function Modal({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-xl p-6 max-h-[90vh] overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
