'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import { Search, Loader2, Users, Building2, MapPin, GraduationCap, Linkedin, MessageSquare, CheckCircle2 } from 'lucide-react';

interface Alumni {
  id: string;
  fullName: string;
  email: string;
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
  isOpenToReferrals: boolean;
  skills: string[];
}

const PAGE_SIZE = 12;

export default function NetworkPage() {
  const { getToken, isSignedIn, isLoaded } = useAuth();
  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [campusFilter, setCampusFilter] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = isSignedIn ? await getToken() : null;
        const res = await fetch('/api/alumni', {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          if (res.status === 401) {
            if (!cancelled) setError('Sign in to see the alumni directory.');
            return;
          }
          throw new Error(`API ${res.status}`);
        }
        const data: Alumni[] = await res.json();
        if (!cancelled) setAlumni(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load alumni');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken]);

  const filtered = useMemo(() => {
    let list = alumni;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((a) =>
        [a.fullName, a.currentCompany, a.currentPosition, a.department, a.city]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q))
      );
    }
    if (batchFilter) list = list.filter((a) => String(a.batchYear || '') === batchFilter);
    if (campusFilter) list = list.filter((a) => a.campus === campusFilter);
    return list;
  }, [alumni, search, batchFilter, campusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const batchOptions = useMemo(() => {
    const years = new Set<number>();
    alumni.forEach((a) => a.batchYear && years.add(a.batchYear));
    return Array.from(years).sort((a, b) => b - a);
  }, [alumni]);
  const campusOptions = useMemo(() => {
    const set = new Set<string>();
    alumni.forEach((a) => a.campus && set.add(a.campus));
    return Array.from(set).sort();
  }, [alumni]);

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!isSignedIn && alumni.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Alumni Network</h1>
        <p className="text-gray-600 mb-6">
          Sign in to discover and connect with VIT alumni worldwide.
        </p>
        <Link href="/login" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium">
          Sign in to continue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Alumni Directory</h1>
        <p className="text-gray-600">
          {alumni.length === 0
            ? 'Be the first to fill out your profile and appear here.'
            : `Showing ${filtered.length} VIT alumn${filtered.length === 1 ? 'us' : 'i'}.`}
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col md:flex-row gap-3 md:items-center">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, company, role, department, city…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={batchFilter}
          onChange={(e) => { setBatchFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="">All batches</option>
          {batchOptions.map((y) => <option key={y} value={String(y)}>Class of {y}</option>)}
        </select>
        <select
          value={campusFilter}
          onChange={(e) => { setCampusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="">All campuses</option>
          {campusOptions.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <Users className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No alumni found</h3>
          <p className="text-gray-600 text-sm max-w-md mx-auto mb-4">
            {alumni.length === 0
              ? 'No one has completed their profile yet. Be the first!'
              : 'Try a different search or filter.'}
          </p>
          <Link href="/profile" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-medium">
            Complete your profile
          </Link>
        </div>
      )}

      {pageItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pageItems.map((a) => (
              <AlumniCard key={a.id} a={a} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-8">
              <p className="text-sm text-gray-600">Page {page} of {totalPages}</p>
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
    </div>
  );
}

function AlumniCard({ a }: { a: Alumni }) {
  const initials = (a.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        {a.profileImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.profileImageUrl} alt={a.fullName} className="w-14 h-14 rounded-full object-cover" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold">
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate flex items-center gap-1">
            {a.fullName}
            {a.isVerified && <CheckCircle2 className="w-4 h-4 text-blue-600 flex-shrink-0" />}
          </h3>
          {a.currentPosition && (
            <p className="text-sm text-gray-600 truncate">{a.currentPosition}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5 text-sm text-gray-600 mb-3">
        {a.currentCompany && (
          <div className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 flex-shrink-0" /> <span className="truncate">{a.currentCompany}</span></div>
        )}
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">VIT {a.campus}{a.batchYear ? ` · '${String(a.batchYear).slice(-2)}` : ''}</span>
        </div>
        {a.city && (
          <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 flex-shrink-0" /> <span className="truncate">{a.city}{a.country && a.country !== 'India' ? `, ${a.country}` : ''}</span></div>
        )}
      </div>

      {(a.isOpenToMentor || a.isOpenToReferrals) && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {a.isOpenToMentor && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">Open to mentor</span>
          )}
          {a.isOpenToReferrals && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">Open to referrals</span>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
        {a.linkedinUrl && (
          <a
            href={a.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-blue-700"
            title="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        )}
        <button
          className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
          title="Message (coming soon)"
          disabled
        >
          <MessageSquare className="w-3.5 h-3.5" /> Message
        </button>
      </div>
    </div>
  );
}
