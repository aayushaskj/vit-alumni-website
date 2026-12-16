'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Handshake,
} from 'lucide-react';
import { useAuthContext } from '@/components/AuthContext';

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
  isOpenToReferrals: boolean;
  lastActiveAt: string | null;
  skills?: string[];
}

const PAGE_SIZE = 24;

type FacetValue = string | number | { value?: string | number; label?: string; name?: string; count?: number };
interface Facets {
  campuses?: FacetValue[];
  batches?: FacetValue[];
  departments?: FacetValue[];
  companies?: FacetValue[];
  cities?: FacetValue[];
}

function facetOptions(values: FacetValue[] | undefined): string[] {
  if (!values) return [];
  const out = new Set<string>();
  for (const v of values) {
    const raw = typeof v === 'object' ? (v.value ?? v.label ?? v.name) : v;
    if (raw !== undefined && raw !== null && String(raw).trim()) out.add(String(raw));
  }
  return Array.from(out);
}

export default function NetworkPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0A2A5E' }} />
        </div>
      }
    >
      <NetworkInner />
    </Suspense>
  );
}

function NetworkInner() {
  const { getToken, isSignedIn, isLoaded } = useAuth();
  const { user: me } = useAuthContext();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState<Facets | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [campusFilter, setCampusFilter] = useState('');
  const [cityFilter, setCityFilter] = useState(() => searchParams.get('city') || '');
  const [companyFilter, setCompanyFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [openToMentor, setOpenToMentor] = useState(false);
  const [openToReferrals, setOpenToReferrals] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Referral request modal
  const [referralTarget, setReferralTarget] = useState<Alumni | null>(null);
  const [referralCompany, setReferralCompany] = useState('');
  const [referralPosition, setReferralPosition] = useState('');
  const [referralMessage, setReferralMessage] = useState('');
  const [referralSubmitting, setReferralSubmitting] = useState(false);
  const [referralError, setReferralError] = useState<string | null>(null);
  const [referralSuccess, setReferralSuccess] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const token = isSignedIn ? await getToken() : null;
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String((page - 1) * PAGE_SIZE),
        });
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (batchFilter) params.set('batch', batchFilter);
        if (departmentFilter) params.set('department', departmentFilter);
        if (cityFilter) params.set('city', cityFilter);
        if (companyFilter) params.set('company', companyFilter);
        if (campusFilter) params.set('campus', campusFilter);
        if (openToMentor) params.set('mentor', '1');
        if (openToReferrals) params.set('referrer', '1');
        const res = await fetch(`/api/alumni?${params.toString()}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) {
          if (res.status === 401) {
            if (!cancelled) setError('Sign in to see the alumni directory.');
            return;
          }
          throw new Error(`API ${res.status}`);
        }
        const data = await res.json();
        if (cancelled) return;
        // Contract: { alumni, total, limit, offset, facets? }. Tolerate a
        // legacy bare array so the page still renders if the API lags.
        if (Array.isArray(data)) {
          setAlumni(data);
          setTotal(data.length);
          setFacets(null);
        } else {
          setAlumni(Array.isArray(data.alumni) ? data.alumni : []);
          setTotal(typeof data.total === 'number' ? data.total : (data.alumni?.length ?? 0));
          setFacets(data.facets ?? null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load alumni');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setHasLoaded(true);
        }
      }
    })();
    return () => { cancelled = true; };
  }, [isLoaded, isSignedIn, getToken, page, debouncedSearch, batchFilter, departmentFilter, cityFilter, companyFilter, campusFilter, openToMentor, openToReferrals]);

  // Reset to first page whenever filters/search change
  useEffect(() => { setPage(1); }, [debouncedSearch, batchFilter, campusFilter, cityFilter, companyFilter, departmentFilter, openToMentor, openToReferrals]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageItems = alumni;

  // Filter options: prefer server facets; fall back to values on the current
  // page. Always include the active selection so the select never blanks.
  const derive = (pick: (a: Alumni) => string | number | null, facetVals: FacetValue[] | undefined, selected: string) => {
    const fromFacets = facetOptions(facetVals);
    const set = new Set<string>(fromFacets);
    if (fromFacets.length === 0) {
      alumni.forEach((a) => { const v = pick(a); if (v) set.add(String(v)); });
    }
    if (selected) set.add(selected);
    return Array.from(set);
  };
  const batchOptions = useMemo(
    () => derive((a) => a.batchYear, facets?.batches, batchFilter).map(Number).filter(Number.isFinite).sort((a, b) => b - a),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alumni, facets, batchFilter]
  );
  const campusOptions = useMemo(() => derive((a) => a.campus, facets?.campuses, campusFilter).sort(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alumni, facets, campusFilter]);
  const cityOptions = useMemo(() => derive((a) => a.city, facets?.cities, cityFilter).sort(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alumni, facets, cityFilter]);
  const companyOptions = useMemo(() => derive((a) => a.currentCompany, facets?.companies, companyFilter).sort(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alumni, facets, companyFilter]);
  const departmentOptions = useMemo(() => derive((a) => a.department, facets?.departments, departmentFilter).sort(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alumni, facets, departmentFilter]);

  function openReferral(a: Alumni) {
    if (!isSignedIn) {
      router.push('/login?redirect_url=/network');
      return;
    }
    setReferralTarget(a);
    setReferralCompany(a.currentCompany || '');
    setReferralPosition('');
    setReferralMessage('');
    setReferralError(null);
    setReferralSuccess(false);
  }

  async function submitReferral(e: React.FormEvent) {
    e.preventDefault();
    if (!referralTarget) return;
    if (!referralCompany.trim()) {
      setReferralError('Please enter the company you want a referral for.');
      return;
    }
    if (referralMessage.trim().length < 20) {
      setReferralError('Tell them a little more — at least 20 characters.');
      return;
    }
    setReferralSubmitting(true);
    setReferralError(null);
    try {
      const token = await getToken();
      const res = await fetch('/api/referrals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          referrerId: referralTarget.id,
          company: referralCompany.trim(),
          ...(referralPosition.trim() ? { positionTitle: referralPosition.trim() } : {}),
          message: referralMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) {
          throw new Error(data.error || 'You already have a pending referral request with this person.');
        }
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setReferralSuccess(true);
    } catch (err) {
      setReferralError(err instanceof Error ? err.message : 'Failed to send referral request');
    } finally {
      setReferralSubmitting(false);
    }
  }

  // Derived: my-* chip values from signed-in user's profile
  const myBatch = me?.batchYear ? String(me.batchYear) : '';
  const myDept = me?.department || '';
  const myCity = me?.city || '';
  const myCampus = me?.campus || '';

  // active filter count for the "Filters" pill
  const activeAdvancedCount = [campusFilter, companyFilter].filter(Boolean).length;

  function clearAll() {
    setSearch('');
    setBatchFilter('');
    setCampusFilter('');
    setCityFilter('');
    setCompanyFilter('');
    setDepartmentFilter('');
    setOpenToMentor(false);
    setOpenToReferrals(false);
  }

  const anyFilterActive =
    !!search || !!batchFilter || !!campusFilter || !!cityFilter || !!companyFilter || !!departmentFilter || openToMentor || openToReferrals;

  if (!isLoaded || (loading && !hasLoaded)) {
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
          {total === 0
            ? anyFilterActive
              ? 'No VITians match these filters.'
              : 'Be the first to fill out your profile and appear here.'
            : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + pageItems.length} of ${total} VITian${total === 1 ? '' : 's'}${loading ? ' · updating…' : ''}`}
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
        <div className="bg-white rounded-xl border border-neutral-200 p-3 sm:p-4 mb-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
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
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      {!error && !loading && total === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center">
          <Users className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-1">No alumni match these filters</h3>
          <p className="text-neutral-600 text-sm max-w-md mx-auto mb-4">
            {anyFilterActive
              ? 'Try removing a filter or broaden your search.'
              : 'No one has completed their profile yet. Be the first!'}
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
              <AlumniCard key={a.id} a={a} signedIn={!!isSignedIn} onReferral={() => openReferral(a)} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-8">
              <p className="text-sm text-neutral-600">Page {page} of {totalPages} · {total} VITian{total === 1 ? '' : 's'}</p>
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
      {referralTarget && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={(e) => { if (e.target === e.currentTarget) setReferralTarget(null); }}
        >
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-neutral-900">Request a referral</h2>
              <button onClick={() => setReferralTarget(null)} className="text-neutral-400 hover:text-neutral-600" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-neutral-600 mb-4">
              Asking <strong>{referralTarget.fullName}</strong>
              {referralTarget.currentCompany ? <> at <strong>{referralTarget.currentCompany}</strong></> : null} to refer you.
            </p>
            {referralSuccess ? (
              <div className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg text-sm">
                  <strong>Request sent.</strong> You can track its status under Referrals.
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setReferralTarget(null)}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Close
                  </button>
                  <Link
                    href="/referrals"
                    className="flex-1 inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    View my referrals
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submitReferral} className="space-y-4">
                {referralError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm" role="alert">
                    {referralError}
                  </div>
                )}
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700 mb-1 block">Company *</span>
                  <input
                    value={referralCompany}
                    onChange={(e) => setReferralCompany(e.target.value)}
                    required
                    maxLength={120}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700 mb-1 block">Role / position (optional)</span>
                  <input
                    value={referralPosition}
                    onChange={(e) => setReferralPosition(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    maxLength={160}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-neutral-700 mb-1 block">Message *</span>
                  <textarea
                    value={referralMessage}
                    onChange={(e) => setReferralMessage(e.target.value)}
                    placeholder="Tell them why you're interested and a bit about yourself…"
                    required
                    minLength={20}
                    maxLength={2000}
                    rows={5}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A2A5E] focus:border-transparent bg-white"
                  />
                  <div className="flex justify-between mt-1 text-[11px] text-neutral-400">
                    <span>{referralMessage.trim().length < 20 ? `${20 - referralMessage.trim().length} more characters` : 'Looking good'}</span>
                    <span>{referralMessage.length}/2000</span>
                  </div>
                </label>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReferralTarget(null)}
                    className="flex-1 px-4 py-2 rounded-lg border border-neutral-300 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={referralSubmitting}
                    className="flex-1 inline-flex items-center justify-center gap-2 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                    style={{ backgroundColor: '#0A2A5E' }}
                  >
                    {referralSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {referralSubmitting ? 'Sending…' : 'Send request'}
                  </button>
                </div>
              </form>
            )}
          </div>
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

function AlumniCard({ a, signedIn, onReferral }: { a: Alumni; signedIn: boolean; onReferral: () => void }) {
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

      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-neutral-100">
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
        {a.isOpenToReferrals && (
          <button
            onClick={onReferral}
            className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
          >
            <Handshake className="w-3.5 h-3.5" /> Request referral
          </button>
        )}
        {signedIn ? (
          <Link
            href={`/messages?to=${a.id}`}
            className="ml-auto inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md text-white hover:opacity-90"
            style={{ backgroundColor: '#0A2A5E' }}
          >
            <MessageSquare className="w-3.5 h-3.5" /> Message
          </Link>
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
