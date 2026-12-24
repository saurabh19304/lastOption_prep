/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
      // Alias tab slugs -> the single canonical indexable tab URL. Handled at
      // the routing layer so crawlers get a real 308 before any HTML streams.
      {
        source: '/study/:uni/:branch/:sem/:subject/questions',
        destination: '/study/:uni/:branch/:sem/:subject/important-questions',
        permanent: true,
      },
      {
        source: '/study/:uni/:branch/:sem/:subject/revision',
        destination: '/study/:uni/:branch/:sem/:subject/notes',
        permanent: true,
      },
      // Legacy shorthand study URLs from the first build -> canonical routes.
      {
        source: '/rgpv/:branch/:sem(\\d+)/:subject',
        destination: '/study/rgpv/:branch/sem-:sem/:subject/important-questions',
        permanent: true,
      },
      {
        source: '/rgpv/:branch/:sem(\\d+)',
        destination: '/study/rgpv/:branch/sem-:sem',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
