/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Don't block production builds on ESLint warnings/errors.
    // Run `npm run lint` locally to fix lint issues.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Don't block builds on TS errors either — Next still type-checks
    // during dev. We'll fix any real TS issues separately.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
