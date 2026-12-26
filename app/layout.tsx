import { type Metadata, type Viewport } from 'next'
import { ScrollProgress } from '@/components/scroll-progress'
import { Navigation } from '@/components/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import { fontVariables } from '@/lib/fonts'
import {
  jsonLdGraph,
  organizationSchema,
  websiteSchema,
} from '@/lib/seo'
import {
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_OG_IMAGE_PATH,
  SITE_URL,
} from '@/lib/site'

import '@/styles/globals.css'
import '@/styles/light-theme.css'

const HOME_TITLE =
  'LastOption — RGPV PYQs, Repeated Important Questions & Study Notes'
const HOME_DESCRIPTION =
  'Previous-year RGPV B.Tech exam questions (PYQs) ranked by repeat count, marks, and study time. Important questions, syllabus and revision notes — free, no login.'

const socialImage = {
  url: SITE_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: 'LastOption — RGPV PYQs and repeated important questions, ranked by repeat count',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: HOME_TITLE,
    template: '%s | LastOption',
  },
  description: HOME_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'education',
  keywords: [
    'RGPV PYQ',
    'RGPV previous year question papers',
    'RGPV important questions',
    'most repeated questions RGPV',
    'repeated questions RGPV',
    'RGPV B.Tech CSE',
    'RGPV syllabus',
    'RGPV study notes',
    'lastoption',
  ],
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [socialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: [SITE_OG_IMAGE_PATH],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: 'black-translucent',
  },
  icons: {
    icon: [
      { url: '/icons/favicon.png', sizes: '800x800', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icons/favicon.png',
    apple: [
      {
        url: '/icons/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark light',
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0A09' },
    { media: '(prefers-color-scheme: light)', color: '#FAF8F5' },
  ],
}

const GLOBAL_JSON_LD = jsonLdGraph([
  organizationSchema(),
  websiteSchema(),
])

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-IN" suppressHydrationWarning className={fontVariables}>
      <head>
        <JsonLd data={GLOBAL_JSON_LD} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=localStorage.getItem('lastoption-theme');var l=s==='light'||(!s&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches);if(l){document.documentElement.classList.add('light')}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ScrollProgress />
        <Navigation />
        {children}
      </body>
    </html>
  )
}