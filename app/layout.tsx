import { type Metadata } from 'next'
import { ScrollProgress } from '@/components/scroll-progress'
import { Navigation } from '@/components/navigation'
import { fontVariables } from '@/lib/fonts'

import '@/styles/globals.css'
import '@/styles/light-theme.css'

export const metadata: Metadata = {
  title: 'lastoption — RGPV last-moment study',
  description: 'RGPV B.Tech CSE subject search, repeat-count questions, and Panic Mode for late-night studying.',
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