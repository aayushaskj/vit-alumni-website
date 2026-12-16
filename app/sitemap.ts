import type { MetadataRoute } from 'next';

const BASE_URL = 'https://vitalumni.com';

export default function sitemap(): MetadataRoute.Sitemap {
  // Top-level public routes only — gated/private pages (/profile, /settings,
  // /messages, /onboarding, /referrals) and /login are intentionally
  // excluded; robots.ts also disallows the gated ones.
  // lastModified is only set where we know the real date (the legal pages);
  // stamping "now" on every request would be dishonest and ignored anyway.
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
    lastModified?: string;
  }> = [
    { path: '/',                 changeFrequency: 'weekly',  priority: 1.0 },
    { path: '/network',          changeFrequency: 'daily',   priority: 0.9 },
    { path: '/jobs',             changeFrequency: 'daily',   priority: 0.9 },
    { path: '/events',           changeFrequency: 'daily',   priority: 0.8 },
    { path: '/mentorship',       changeFrequency: 'weekly',  priority: 0.8 },
    { path: '/offers',           changeFrequency: 'weekly',  priority: 0.7 },
    { path: '/alumni-map',       changeFrequency: 'weekly',  priority: 0.6 },
    { path: '/terms',            changeFrequency: 'yearly',  priority: 0.3, lastModified: '2026-12-16' },
    { path: '/privacy',          changeFrequency: 'yearly',  priority: 0.3, lastModified: '2026-12-16' },
  ];

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    ...(r.lastModified ? { lastModified: r.lastModified } : {}),
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
