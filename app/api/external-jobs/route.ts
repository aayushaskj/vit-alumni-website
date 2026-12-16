// =====================================================================
// GET /api/external-jobs
// =====================================================================
// Aggregates LIVE job openings from public Greenhouse + Lever job boards
// of top tech companies, filtered to relevant Indian cities for VIT alumni.
//
// Cached for 1 hour at the edge to be polite to upstream APIs.
// Returns a flat array of normalized jobs grouped/sortable by city.

import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // 1 hour

// Companies known to have public job boards on Greenhouse with real
// India-located openings (verified — boards return 200 + India listings).
const GREENHOUSE_COMPANIES = [
  'stripe',
  'airbnb',
  'cloudflare',
  'phonepe',
  'databricks',
  'datadog',
  'mongodb',
  'gitlab',
  'figma',
  'postman',
  'groww',
  'dropbox',
  'robinhood',
];

// Lever-hosted company boards (smaller list — most companies have moved off Lever).
const LEVER_COMPANIES = ['netflix', 'palantir', 'plaid'];

// Cities we want jobs from. Each entry: display label + match keywords.
const TARGET_CITIES: { id: string; label: string; match: string[] }[] = [
  { id: 'bangalore', label: 'Bangalore', match: ['bangalore', 'bengaluru'] },
  { id: 'mumbai', label: 'Mumbai', match: ['mumbai'] },
  { id: 'pune', label: 'Pune', match: ['pune'] },
  { id: 'gurgaon', label: 'Gurgaon', match: ['gurgaon', 'gurugram'] },
];

interface NormalizedJob {
  id: string;
  source: 'greenhouse' | 'lever';
  company: string;
  title: string;
  location: string;
  city: string; // matched city id
  cityLabel: string;
  applyUrl: string;
  postedAt: string | null; // ISO string
  department: string | null;
}

function classifyCity(locationName: string): { id: string; label: string } | null {
  const lower = (locationName || '').toLowerCase();
  for (const c of TARGET_CITIES) {
    if (c.match.some((m) => lower.includes(m))) {
      return { id: c.id, label: c.label };
    }
  }
  return null;
}

interface GreenhouseJob {
  id: number;
  title: string;
  location?: { name?: string };
  absolute_url: string;
  updated_at?: string;
  departments?: { name: string }[];
}

interface LeverJob {
  id: string;
  text: string;
  hostedUrl: string;
  categories?: { location?: string; team?: string };
  createdAt?: number;
}

interface BoardResult {
  jobs: NormalizedJob[];
  ok: boolean;
}

async function fetchGreenhouse(slug: string): Promise<BoardResult> {
  try {
    const res = await fetch(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`, {
      headers: { 'User-Agent': 'vit-alumni-network' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      console.error(`[external-jobs] greenhouse board "${slug}" failed: HTTP ${res.status}`);
      return { jobs: [], ok: false };
    }
    const data = (await res.json()) as { jobs?: GreenhouseJob[] };
    const jobs = data.jobs || [];

    const out: NormalizedJob[] = [];
    for (const j of jobs) {
      const locName = j.location?.name || '';
      const city = classifyCity(locName);
      if (!city) continue;
      out.push({
        id: `gh-${slug}-${j.id}`,
        source: 'greenhouse',
        company: prettifyCompanyName(slug),
        title: j.title,
        location: locName,
        city: city.id,
        cityLabel: city.label,
        applyUrl: j.absolute_url,
        postedAt: j.updated_at || null,
        department: j.departments?.[0]?.name || null,
      });
    }
    return { jobs: out, ok: true };
  } catch (err) {
    console.error(`[external-jobs] greenhouse board "${slug}" failed:`, err);
    return { jobs: [], ok: false };
  }
}

async function fetchLever(slug: string): Promise<BoardResult> {
  try {
    const res = await fetch(`https://api.lever.co/v0/postings/${slug}?mode=json`, {
      headers: { 'User-Agent': 'vit-alumni-network' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      console.error(`[external-jobs] lever board "${slug}" failed: HTTP ${res.status}`);
      return { jobs: [], ok: false };
    }
    const data = (await res.json()) as LeverJob[];

    const out: NormalizedJob[] = [];
    for (const j of data) {
      const locName = j.categories?.location || '';
      const city = classifyCity(locName);
      if (!city) continue;
      out.push({
        id: `lv-${slug}-${j.id}`,
        source: 'lever',
        company: prettifyCompanyName(slug),
        title: j.text,
        location: locName,
        city: city.id,
        cityLabel: city.label,
        applyUrl: j.hostedUrl,
        postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : null,
        department: j.categories?.team || null,
      });
    }
    return { jobs: out, ok: true };
  } catch (err) {
    console.error(`[external-jobs] lever board "${slug}" failed:`, err);
    return { jobs: [], ok: false };
  }
}

function prettifyCompanyName(slug: string): string {
  // Common known mappings
  const map: Record<string, string> = {
    phonepe: 'PhonePe',
    mongodb: 'MongoDB',
    gitlab: 'GitLab',
    datadog: 'Datadog',
    airbnb: 'Airbnb',
    stripe: 'Stripe',
    cloudflare: 'Cloudflare',
    databricks: 'Databricks',
    figma: 'Figma',
    postman: 'Postman',
    groww: 'Groww',
    dropbox: 'Dropbox',
    robinhood: 'Robinhood',
    netflix: 'Netflix',
    palantir: 'Palantir',
    plaid: 'Plaid',
  };
  return map[slug] || slug.charAt(0).toUpperCase() + slug.slice(1);
}

const MAX_AGE_MS = 45 * 24 * 60 * 60 * 1000;

function dedupeKey(j: NormalizedJob): string {
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return `${norm(j.company)}|${norm(j.title)}|${norm(j.location)}`;
}

export async function GET() {
  const [greenhouseAll, leverAll] = await Promise.all([
    Promise.all(GREENHOUSE_COMPANIES.map(fetchGreenhouse)),
    Promise.all(LEVER_COMPANIES.map(fetchLever)),
  ]);
  const boards = [...greenhouseAll, ...leverAll];
  const boardsOk = boards.filter((b) => b.ok).length;

  // Total upstream failure must look like an error, not an empty board.
  if (boardsOk === 0) {
    console.error('[external-jobs] all job boards failed');
    return NextResponse.json(
      { error: 'Live openings are temporarily unavailable — please try again shortly.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const cutoff = Date.now() - MAX_AGE_MS;
  const fresh = boards
    .flatMap((b) => b.jobs)
    .filter((j) => {
      if (!j.postedAt) return true; // no date available — keep
      const t = new Date(j.postedAt).getTime();
      return !Number.isFinite(t) || t >= cutoff;
    });

  // Sort newest first, then dedupe on normalized company+title+location so
  // the freshest copy of a duplicated listing wins.
  fresh.sort((a, b) => {
    if (!a.postedAt && !b.postedAt) return 0;
    if (!a.postedAt) return 1;
    if (!b.postedAt) return -1;
    return b.postedAt.localeCompare(a.postedAt);
  });
  const seen = new Set<string>();
  const all = fresh.filter((j) => {
    const key = dedupeKey(j);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const byCity: Record<string, NormalizedJob[]> = {};
  for (const c of TARGET_CITIES) byCity[c.id] = [];
  for (const j of all) {
    if (byCity[j.city]) byCity[j.city].push(j);
  }

  return NextResponse.json(
    {
      cities: TARGET_CITIES,
      jobs: all,
      byCity,
      counts: Object.fromEntries(Object.entries(byCity).map(([k, v]) => [k, v.length])),
      total: all.length,
      sources: {
        greenhouse: GREENHOUSE_COMPANIES,
        lever: LEVER_COMPANIES,
      },
      boardsOk,
      boardsFailed: boards.length - boardsOk,
      fetchedAt: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    }
  );
}
