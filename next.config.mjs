/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // Lets a production build run beside a dev server without sharing `.next`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Emit blocking <head> metadata for every user-agent. Without this Next 15
  // streams metadata into the body for browsers, Googlebot and some social
  // scrapers, which can hide title/canonical/OG tags from crawlers that do not
  // execute the streamed script.
  htmlLimitedBots: /.*/,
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
