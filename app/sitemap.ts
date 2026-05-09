import type { MetadataRoute } from 'next';

const BASE_URL = 'https://vitalumni.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  // Top-level public routes only — gated/private pages
  // (/profile, /settings, /messages, /onboarding) are intentionally
  // excluded; robots.ts also disallows them.
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    priority: number;
  }> = [
    { path: '/',                 changeFrequency: 'weekly',  priority: 1.0 },
    { path: '/network',          changeFrequency: 'daily',   priority: 0.9 },
    { path: '/jobs',             changeFrequency: 'daily',   priority: 0.9 },
    { path: '/events',           changeFrequency: 'daily',   priority: 0.8 },
    { path: '/mentorship',       changeFrequency: 'weekly',  priority: 0.8 },
    { path: '/offers',           changeFrequency: 'weekly',  priority: 0.7 },
    { path: '/office-bearers',   changeFrequency: 'monthly', priority: 0.5 },
    { path: '/alumni-map',       changeFrequency: 'weekly',  priority: 0.6 },
    { path: '/login',            changeFrequency: 'yearly',  priority: 0.3 },
  ];

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
