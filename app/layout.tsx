import { type Metadata } from 'next'
import { Geist } from 'next/font/google'
import { ScrollProgress } from '@/components/scroll-progress'
import { Navigation } from '@/components/navigation'

import '@/styles/globals.css'

const fontSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
})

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
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className={`${fontSans.variable} min-h-screen bg-background font-sans text-foreground antialiased`}>
        <ScrollProgress />
        <Navigation />
        {children}
      </body>
    </html>
  )
}