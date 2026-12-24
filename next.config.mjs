/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lets a production build run beside a dev server without sharing `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async redirects() {
    return [
      {
        source: '/team',
        destination: '/about#team',
        permanent: true,
      },
      // Old footer links from the first build → new canonical routes.
      {
        source: '/legal/terms',
        destination: '/terms',
        permanent: true,
      },
      {
        source: '/legal/privacy',
        destination: '/privacy',
        permanent: true,
      },
      {
        source: '/report',
        destination: '/feedback',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
