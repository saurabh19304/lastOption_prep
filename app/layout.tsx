import { type Metadata } from 'next'
import { ScrollProgress } from '@/components/scroll-progress'
import { Navigation } from '@/components/navigation'
import { fontVariables } from '@/lib/fonts'
import { SITE_URL } from '@/lib/site'

import '@/styles/globals.css'
import '@/styles/light-theme.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'lastoption — RGPV PYQs & Repeated Important Questions',
  description:
    'Previous year RGPV B.Tech exam questions (PYQs) ranked by repeat count, marks, and study time. Search CS-701 to CS-704 and know what to study first.',
  keywords: [
    'RGPV PYQ',
    'RGPV previous-year questions',
    'RGPV previous year question papers',
    'most repeated questions RGPV',
    'repeated questions RGPV',
    'RGPV important questions',
    'RGPV B.Tech CSE',
    'lastoption',
  ],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/logos/app-tile-coral.svg',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={fontVariables}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('lastoption-theme')==='light'){document.documentElement.classList.add('light')}}catch(e){}",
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