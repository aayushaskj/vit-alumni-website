'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Loader2,
  ExternalLink,
  Building2,
  MapPin,
  Calendar,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

interface ExternalJob {
  id: string;
  source: 'greenhouse' | 'lever';
  company: string;
  title: string;
  location: string;
  city: string;
  cityLabel: string;
  applyUrl: string;
  postedAt: string | null;
  department: string | null;
}

interface CityMeta {
  id: string;
  label: string;
  match: string[];
}

interface ApiResponse {
  cities: CityMeta[];
  jobs: ExternalJob[];
  byCity: Record<string, ExternalJob[]>;
  counts: Record<string, number>;
  fetchedAt: string;
}

function relativeDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso).getTime();
  const days = Math.floor((Date.now() - d) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  if (days < 60) return '1 month ago';
  return `${Math.floor(days / 30)} months ago`;
}

export default function ExternalJobsFeed() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/external-jobs');
      if (!res.ok) throw new Error(`Failed (${res.status})`);
      const d = (await res.json()) as ApiResponse;
      setData(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load live jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [] as ExternalJob[];
    let list = data.jobs;
    if (activeCity !== 'all') list = list.filter((j) => j.city === activeCity);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          (j.department || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [data, activeCity, search]);

  const visibleJobs = showAll ? filtered : filtered.slice(0, 12);

  if (loading && !data) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
        <p className="text-sm text-gray-600">Pulling live openings…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
        Couldn&apos;t load live openings: {error}
      </div>
    );
  }

  if (!data) return null;

  const total = data.jobs.length;

  return (
    <section className="mb-10">
      <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            Live openings — {total} jobs across India
          </h2>
          <p className="text-sm text-gray-600 mt-0.5">
            Real-time listings from public boards of top tech companies.
            Click <span className="font-medium">Apply</span> to go to the company&apos;s official application page.
          </p>
        </div>
        <button
          onClick={load}
          className="text-xs text-gray-500 hover:text-gray-700 inline-flex items-center gap-1"
          title="Refresh"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* City tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        <CityChip
          label={`All (${total})`}
          active={activeCity === 'all'}
          onClick={() => { setActiveCity('all'); setShowAll(false); }}
        />
        {data.cities.map((c) => {
          const count = data.counts[c.id] ?? 0;
          if (count === 0) return null;
          return (
            <CityChip
              key={c.id}
              label={`${c.label} (${count})`}
              active={activeCity === c.id}
              onClick={() => { setActiveCity(c.id); setShowAll(false); }}
            />
          );
        })}
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by title, company, team…"
          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
          No live openings match your filter right now.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleJobs.map((j) => (
              <ExternalJobCard key={j.id} job={j} />
            ))}
          </div>

          {filtered.length > 12 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setShowAll((v) => !v)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                {showAll ? 'Show less' : `Show all ${filtered.length} live openings`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function CityChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
        active
          ? 'bg-blue-600 text-white border-blue-600'
          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
      }`}
    >
      {label}
    </button>
  );
}

function ExternalJobCard({ job }: { job: ExternalJob }) {
  return (
    <a
      href={job.applyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-400 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 leading-tight truncate group-hover:text-blue-700">
            {job.title}
          </h3>
          <div className="text-sm text-gray-600 mt-1 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{job.company}</span>
            {job.department && (
              <>
                <span className="text-gray-300">·</span>
                <span className="truncate">{job.department}</span>
              </>
            )}
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 flex-shrink-0 mt-1" />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{job.location || job.cityLabel}</span>
        </div>
        {job.postedAt && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <Calendar className="w-3 h-3" />
            <span>{relativeDate(job.postedAt)}</span>
          </div>
        )}
      </div>
    </a>
  );
}
