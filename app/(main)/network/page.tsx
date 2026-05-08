'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@clerk/nextjs';
import {
  Search,
  Loader2,
  Users,
  Building2,
  MapPin,
  GraduationCap,
  Linkedin,
  MessageSquare,
  CheckCircle2,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuthContext } from '@/components/AuthContext';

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
  lastActiveAt: string | null;
  skills: string[];
}

const PAGE_SIZE = 12;

type SortKey = 'recent' | 'name';

export default function NetworkPage() {
  const { getToken, isSignedIn, isLoaded } = useAuth();
  const { user: me } = useAuthContext();

  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [campusFilter, setCampusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [openToMentor, setOpenToMentor] = useState(false);
  const [openToReferrals, setOpenToReferrals] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('recent');
  const [showFilters, setShowFilters] = useState(false);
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
    if (cityFilter) list = list.filter((a) => (a.city || '').toLowerCase() === cityFilter.toLowerCase());
    if (companyFilter) list = list.filter((a) => (a.currentCompany || '').toLowerCase() === companyFilter.toLowerCase());
    if (departmentFilter) list = list.filter((a) => (a.department || '').toLowerCase() === departmentFilter.toLowerCase());
    if (openToMentor) list = list.filter((a) => a.isOpenToMentor);
    if (openToReferrals) list = list.filter((a) => a.isOpenToReferrals);

    if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.fullName.localeCompare(b.fullName));
    } else {
      list = [...list].sort((a, b) => {
        const aT = a.lastActiveAt ? new Date(a.lastActiveAt).getTime() : 0;
        const bT = b.lastActiveAt ? new Date(b.lastActiveAt).getTime() : 0;
        return bT - aT;
      });
    }
    return list;
  }, [alumni, search, batchFilter, campusFilter, cityFilter, companyFilter, departmentFilter, openToMentor, openToReferrals, sortBy]);

  // Reset to first page whenever filters change
  useEffect(() => { setPage(1); }, [search, batchFilter, campusFilter, cityFilter, companyFilter, departmentFilter, openToMentor, openToReferrals, sortBy]);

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
  const cityOptions = useMemo(() => {
    const set = new Set<string>();
    alumni.forEach((a) => a.city && set.add(a.city));
    return Array.from(set).sort();
  }, [alumni]);
  const companyOptions = useMemo(() => {
    const set = new Set<string>();
    alumni.forEach((a) => a.currentCompany && set.add(a.currentCompany));
    return Array.from(set).sort();
  }, [alumni]);
  const departmentOptions = useMemo(() => {
    const set = new Set<string>();
    alumni.forEach((a) => a.department && set.add(a.department));
    return Array.from(set).sort();
  }, [alumni]);

  // Derived: my-* chip values from signed-in user's profile
  const myBatch = me?.batchYear ? String(me.batchYear) : '';
  const myDept = me?.department || '';
  const myCity = me?.city || '';
  const myCampus = me?.campus || '';

  // active filter count for the "Filters" pill
  const activeAdvancedCount = [campusFilter, companyFilter].filter(Boolean).length + (sortBy !== 'recent' ? 1 : 0);

  function clearAll() {
    setSearch('');
    setBatchFilter('');
    setCampusFilter('');
    setCityFilter('');
    setCompanyFilter('');
    setDepartmentFilter('');
    setOpenToMentor(false);
    setOpenToReferrals(false);
    setSortBy('recent');
  }

  const anyFilterActive =
    !!search || !!batchFilter || !!campusFilter || !!cityFilter || !!companyFilter || !!departmentFilter || openToMentor || openToReferrals;

  if (!isLoaded || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-5 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-1">Alumni Directory</h1>
        <p className="text-sm sm:text-base text-neutral-600">
          {alumni.length === 0
            ? 'Be the first to fill out your profile and appear here.'
            : `${filtered.length} of ${alumni.length} VITian${alumni.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {/* Search bar */}
      <div className="bg-white rounded-xl border border-neutral-200 p-3 sm:p-4 mb-3 flex gap-2 sm:gap-3 items-center">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, company, role…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition ${
            showFilters ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeAdvancedCount > 0 && (
            <span className="ml-0.5 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-amber-400 text-neutral-900 text-[11px] font-semibold">
              {activeAdvancedCount}
            </span>
          )}
        </button>
      </div>

      {/* Quick chips — primary filtering surface */}
      <div className="mb-3 flex flex-wrap gap-2">
        {/* My-* chips appear only when signed in & profile field present */}
        {isSignedIn && myBatch && (
          <Chip
            active={batchFilter === myBatch}
            onClick={() => setBatchFilter(batchFilter === myBatch ? '' : myBatch)}
            label={`My batch · ${myBatch}`}
          />
        )}
        {isSignedIn && myDept && (
          <Chip
            active={departmentFilter === myDept}
            onClick={() => setDepartmentFilter(departmentFilter === myDept ? '' : myDept)}
            label={`My branch · ${myDept}`}
          />
        )}
        {isSignedIn && myCity && (
          <Chip
            active={cityFilter === myCity}
            onClick={() => setCityFilter(cityFilter === myCity ? '' : myCity)}
            label={`My city · ${myCity}`}
          />
        )}
        {isSignedIn && myCampus && (
          <Chip
            active={campusFilter === myCampus}
            onClick={() => setCampusFilter(campusFilter === myCampus ? '' : myCampus)}
            label={`My campus · ${myCampus}`}
          />
        )}

        <Chip
          active={openToMentor}
          onClick={() => setOpenToMentor((v) => !v)}
          label="Open to mentor"
          tone="green"
        />
        <Chip
          active={openToReferrals}
          onClick={() => setOpenToReferrals((v) => !v)}
          label="Open to referrals"
          tone="purple"
        />

        {anyFilterActive && (
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-800 px-2 py-1.5"
          >
            <X className="w-3 h-3" /> Clear all
          </button>
        )}
      </div>

      {/* Advanced filter row — collapsible */}
      {showFilters && (
        <div className="bg-white rounded-xl border border-neutral-200 p-3 sm:p-4 mb-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
          <FilterSelect
            label="Batch"
            value={batchFilter}
            onChange={setBatchFilter}
            options={batchOptions.map((y) => ({ value: String(y), label: `Class of ${y}` }))}
          />
          <FilterSelect
            label="Branch"
            value={departmentFilter}
            onChange={setDepartmentFilter}
            options={departmentOptions.map((d) => ({ value: d, label: d }))}
          />
          <FilterSelect
            label="City"
            value={cityFilter}
            onChange={setCityFilter}
            options={cityOptions.map((c) => ({ value: c, label: c }))}
          />
          <FilterSelect
            label="Company"
            value={companyFilter}
            onChange={setCompanyFilter}
            options={companyOptions.map((c) => ({ value: c, label: c }))}
          />
          <FilterSelect
            label="Campus"
            value={campusFilter}
            onChange={setCampusFilter}
            options={campusOptions.map((c) => ({ value: c, label: c }))}
          />
          <FilterSelect
            label="Sort by"
            value={sortBy}
            onChange={(v) => setSortBy((v || 'recent') as SortKey)}
            options={[
              { value: 'recent', label: 'Recently active' },
              { value: 'name', label: 'Name (A–Z)' },
            ]}
            allowEmpty={false}
          />
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center">
          <Users className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-1">No alumni match these filters</h3>
          <p className="text-neutral-600 text-sm max-w-md mx-auto mb-4">
            {alumni.length === 0
              ? 'No one has completed their profile yet. Be the first!'
              : 'Try removing a filter or broaden your search.'}
          </p>
          {anyFilterActive ? (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800"
            >
              Clear all filters
            </button>
          ) : (
            <Link
              href="/profile"
              className="inline-block px-5 py-2 rounded-lg text-white text-sm font-medium hover:opacity-90"
              style={{ backgroundColor: '#0A2A5E' }}
            >
              Complete your profile
            </Link>
          )}
        </div>
      )}

      {pageItems.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {pageItems.map((a) => (
              <AlumniCard key={a.id} a={a} signedIn={!!isSignedIn} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-8">
              <p className="text-sm text-neutral-600">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-neutral-300 text-sm disabled:opacity-50 hover:bg-neutral-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-neutral-300 text-sm disabled:opacity-50 hover:bg-neutral-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {!isSignedIn && (
        <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold text-neutral-900">Want to message anyone here?</p>
            <p className="text-xs text-neutral-600">Sign in with Google or LinkedIn to connect with VITians.</p>
          </div>
          <Link
            href="/login?redirect_url=/network"
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-white text-sm font-medium"
            style={{ backgroundColor: '#0A2A5E' }}
          >
            Sign in
          </Link>
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
  tone = 'navy',
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  tone?: 'navy' | 'green' | 'purple';
}) {
  const activeStyles =
    tone === 'green'
      ? 'bg-green-600 text-white border-green-600'
      : tone === 'purple'
      ? 'bg-purple-600 text-white border-purple-600'
      : 'text-white border-transparent';
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-xs sm:text-sm font-medium transition ${
        active
          ? activeStyles
          : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
      }`}
      style={active && tone === 'navy' ? { backgroundColor: '#0A2A5E' } : undefined}
    >
      {label}
      {active && <X className="w-3 h-3 ml-0.5 opacity-80" />}
    </button>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allowEmpty = true,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  allowEmpty?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-medium text-neutral-500 uppercase tracking-wide mb-1">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-2 py-2 rounded-lg border border-neutral-300 text-sm bg-white"
      >
        {allowEmpty && <option value="">All</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

function recentlyActive(lastActiveAt: string | null) {
  if (!lastActiveAt) return false;
  const t = new Date(lastActiveAt).getTime();
  if (!t) return false;
  return Date.now() - t < 1000 * 60 * 60 * 24 * 14; // 14 days
}

function AlumniCard({ a, signedIn }: { a: Alumni; signedIn: boolean }) {
  const initials = (a.fullName || 'U')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const recent = recentlyActive(a.lastActiveAt);

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className="relative">
          {a.profileImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.profileImageUrl} alt={a.fullName} className="w-14 h-14 rounded-full object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-full flex items-center justify-center font-semibold text-white" style={{ backgroundColor: '#0A2A5E' }}>
              {initials}
            </div>
          )}
          {recent && (
            <span
              className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white"
              title="Active recently"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-neutral-900 truncate flex items-center gap-1">
            {a.fullName}
            {a.isVerified && <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: '#0A2A5E' }} />}
          </h3>
          {a.currentPosition && (
            <p className="text-sm text-neutral-600 truncate">{a.currentPosition}</p>
          )}
        </div>
      </div>

      <div className="space-y-1.5 text-sm text-neutral-600 mb-3">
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

      <div className="flex items-center gap-2 pt-3 border-t border-neutral-100">
        {a.linkedinUrl && (
          <a
            href={a.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-neutral-500 hover:text-[#0A77B5]"
            title="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        )}
        {signedIn ? (
          <button
            className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md text-white disabled:opacity-50"
            title="Messaging coming soon"
            disabled
            style={{ backgroundColor: '#0A2A5E' }}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Message
          </button>
        ) : (
          <Link
            href="/login?redirect_url=/network"
            className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md text-white hover:opacity-90"
            style={{ backgroundColor: '#0A2A5E' }}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Connect
          </Link>
        )}
      </div>
    </div>
  );
}
