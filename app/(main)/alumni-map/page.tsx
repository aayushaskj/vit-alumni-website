'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Users, Loader2 } from 'lucide-react';

interface CityCount {
  city: string;
  count: number;
}

interface MapData {
  totalMembers: number;
  cities: CityCount[];
  membersWithCity: number;
  /** True when city counts cover only part of the directory (fetch cap). */
  partial: boolean;
  sampled: number;
}

const PAGE_SIZE = 100;
const MAX_MEMBERS = 1000;

type AlumniRow = { city?: unknown };

function extractRows(data: unknown): AlumniRow[] | null {
  if (Array.isArray(data)) return data as AlumniRow[];
  if (data && typeof data === 'object' && Array.isArray((data as { alumni?: unknown }).alumni)) {
    return (data as { alumni: AlumniRow[] }).alumni;
  }
  return null;
}

/** Use server facets if the API provides city counts; otherwise null. */
function extractFacetCities(data: unknown): CityCount[] | null {
  if (!data || typeof data !== 'object') return null;
  const facets = (data as { facets?: unknown }).facets;
  if (!facets || typeof facets !== 'object') return null;
  const raw =
    (facets as { cities?: unknown }).cities ??
    (facets as { city?: unknown }).city;
  const out: CityCount[] = [];
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as { city?: unknown; name?: unknown; value?: unknown; count?: unknown };
      const city = [e.city, e.name, e.value].find((v) => typeof v === 'string' && v.trim());
      const count = Number(e.count);
      if (typeof city === 'string' && Number.isFinite(count) && count > 0) {
        out.push({ city: city.trim(), count });
      }
    }
  } else if (raw && typeof raw === 'object') {
    for (const [city, count] of Object.entries(raw as Record<string, unknown>)) {
      const n = Number(count);
      if (city.trim() && Number.isFinite(n) && n > 0) out.push({ city: city.trim(), count: n });
    }
  }
  return out.length > 0 ? out.sort((a, b) => b.count - a.count) : null;
}

const AlumniMap: React.FC = () => {
  const [data, setData] = useState<MapData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows: AlumniRow[] = [];
      let total: number | null = null;
      let facetCities: CityCount[] | null = null;

      for (let offset = 0; offset < MAX_MEMBERS; offset += PAGE_SIZE) {
        const res = await fetch(`/api/alumni?limit=${PAGE_SIZE}&offset=${offset}`);
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const json: unknown = await res.json();
        const page = extractRows(json);
        if (!page) throw new Error('Unexpected response from the directory');
        if (json && typeof json === 'object' && typeof (json as { total?: unknown }).total === 'number') {
          total = (json as { total: number }).total;
        }
        if (!facetCities) facetCities = extractFacetCities(json);
        rows.push(...page);
        if (facetCities) break; // server already aggregated every city
        if (page.length < PAGE_SIZE) break;
        if (total !== null && rows.length >= total) break;
      }

      let cities: CityCount[];
      let membersWithCity: number;
      if (facetCities) {
        cities = facetCities;
        membersWithCity = cities.reduce((sum, c) => sum + c.count, 0);
      } else {
        const byKey = new Map<string, CityCount>();
        for (const row of rows) {
          const city = typeof row?.city === 'string' ? row.city.trim() : '';
          if (!city) continue;
          const key = city.toLowerCase();
          const existing = byKey.get(key);
          if (existing) existing.count += 1;
          else byKey.set(key, { city, count: 1 });
        }
        cities = [...byKey.values()].sort(
          (a, b) => b.count - a.count || a.city.localeCompare(b.city)
        );
        membersWithCity = cities.reduce((sum, c) => sum + c.count, 0);
      }

      const totalMembers = total ?? rows.length;
      setData({
        totalMembers,
        cities,
        membersWithCity,
        partial: !facetCities && rows.length < totalMembers,
        sampled: rows.length,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load member locations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <section className="bg-gradient-to-r from-primary-700 to-primary-800 text-white py-16">
        <div className="container-custom">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-white">Where members are</h1>
          <p className="text-xl text-white font-medium max-w-3xl">
            Cities listed by members on this platform — counted live from
            public member profiles, not estimates of all VIT alumni.
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="container-custom">
          {loading && (
            <div className="text-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto mb-3" />
              <p className="text-sm text-neutral-600">Counting members by city…</p>
            </div>
          )}

          {!loading && error && (
            <div className="max-w-2xl mx-auto text-center bg-red-50 border border-red-200 rounded-2xl p-8">
              <h2 className="text-lg font-bold text-neutral-900 mb-2">
                We couldn&apos;t load member locations
              </h2>
              <p className="text-sm text-neutral-600 mb-5">
                {error}. Nothing is shown rather than showing made-up numbers.
              </p>
              <button
                onClick={load}
                className="inline-flex items-center px-5 py-2.5 rounded-lg font-semibold text-sm text-white hover:opacity-90"
                style={{ backgroundColor: '#0A2A5E' }}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && data && data.cities.length === 0 && (
            <div className="max-w-2xl mx-auto text-center bg-neutral-50 border border-neutral-200 rounded-2xl p-8">
              <h2 className="text-lg font-bold text-neutral-900 mb-2">No cities listed yet</h2>
              <p className="text-sm text-neutral-600 mb-5">
                {data.totalMembers > 0
                  ? `${data.totalMembers.toLocaleString()} member${data.totalMembers === 1 ? '' : 's'} on this platform, but none has added a city to their public profile yet.`
                  : 'No members have joined this platform yet. Be the first to add your city.'}
              </p>
              <Link href="/login" className="btn btn-primary">
                Join and add your city
              </Link>
            </div>
          )}

          {!loading && !error && data && data.cities.length > 0 && (
            <>
              <p className="text-center text-neutral-600 mb-8">
                <strong className="text-neutral-900">{data.totalMembers.toLocaleString()}</strong>{' '}
                member{data.totalMembers === 1 ? '' : 's'} on this platform
                {' · '}
                <strong className="text-neutral-900">{data.cities.length.toLocaleString()}</strong>{' '}
                {data.cities.length === 1 ? 'city' : 'cities'} represented
                {data.partial && (
                  <>
                    {' '}· city counts below cover the first{' '}
                    {data.sampled.toLocaleString()} members
                  </>
                )}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
                {data.cities.map((entry) => (
                  <motion.div key={entry.city} whileHover={{ scale: 1.02 }}>
                    <Link
                      href={`/network?city=${encodeURIComponent(entry.city)}`}
                      className="card block hover:shadow-lg"
                      aria-label={`See members in ${entry.city}`}
                    >
                      <div className="text-center">
                        <div className="flex items-center justify-center mb-3">
                          <MapPin size={24} className="text-primary-500 mr-2 flex-shrink-0" />
                          <h3 className="text-lg font-semibold" style={{ color: '#0A2A5E' }}>
                            {entry.city}
                          </h3>
                        </div>
                        <div className="flex items-center justify-center bg-primary-50 px-4 py-2 rounded-lg mb-2">
                          <Users size={20} className="text-primary-600 mr-2" />
                          <span className="text-xl font-bold text-primary-600">
                            {entry.count.toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500">
                          member{entry.count === 1 ? '' : 's'} here · tap to browse
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          <div className="bg-neutral-50 rounded-lg p-6 md:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Are you a VIT alumnus?</h2>
                <p className="text-neutral-600 mb-6">
                  Add your city to your profile and you will be counted here,
                  and fellow VITians in your city can find you in the directory.
                </p>
                <Link href="/profile" className="btn btn-primary">
                  Update Your Profile
                </Link>
              </div>
              {data && !loading && !error && (
                <div className="flex-1 md:text-right">
                  <div className="inline-flex items-center bg-white px-6 py-4 rounded-lg shadow-sm space-x-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary-600">
                        {data.totalMembers.toLocaleString()}
                      </div>
                      <div className="text-sm text-neutral-500">Members here</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary-600">
                        {data.cities.length.toLocaleString()}
                      </div>
                      <div className="text-sm text-neutral-500">Cities represented</div>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary-600">
                        {data.membersWithCity.toLocaleString()}
                      </div>
                      <div className="text-sm text-neutral-500">With a city listed</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AlumniMap;
