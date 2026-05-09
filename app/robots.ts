import type { MetadataRoute } from 'next';

const BASE_URL = 'https://vitalumni.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/profile',
          '/settings',
          '/messages',
          '/onboarding',
          // Block private signed-in pages from search results entirely
        ],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
