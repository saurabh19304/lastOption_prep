'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'

const HalftoneWordmarkFooter = dynamic(
  () => import('@/components/ui/halftone-wordmark-footer'),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="min-h-[420px] w-full border-t border-border/60 bg-background sm:min-h-[440px] lg:h-[480px]"
      />
    ),
  },
)

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Search subjects', href: '/search' },
      { label: 'Browse branches', href: '/rgpv' },
      { label: 'Important Questions', href: '/rgpv/important-questions' },
      { label: 'Previous Year Papers', href: '/rgpv/previous-year-papers' },
      { label: 'Panic Mode', href: '/panic' },
    ],
  },
  {
    title: 'Trust',
    links: [
      { label: 'About & team', href: '/about' },
      { label: 'Team', href: '/about#team' },
      { label: 'Report a mistake', href: '/feedback' },
      { label: 'Data sources', href: '/about#sources' },
      { label: 'Changelog', href: '/about#changelog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'Contact', href: '/contact' },
    ],
  },
]

/**
 * Shared brand footer rendered on marketing, directory, and info routes.
 * Skips focused tool screens (Study Mode subject cockpit & Panic Mode).
 * Lazy-loads the halftone canvas chunk only when scrolled near the bottom.
 */
export function SiteFooter() {
  const pathname = usePathname()
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  const segments = (pathname ?? '').split('/').filter(Boolean)
  const isCockpit = segments[0] === 'rgpv' && segments.length >= 4
  const isPanic = pathname === '/panic' || pathname?.startsWith('/panic/')
  const hidden = isCockpit || isPanic

  useEffect(() => {
    if (hidden || shouldLoad) return
    const el = sentinelRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '250px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hidden, shouldLoad])

  if (hidden) return null

  return (
    <div ref={sentinelRef} className="min-h-[420px] w-full sm:min-h-[440px] lg:h-[480px]">
      {shouldLoad ? (
        <HalftoneWordmarkFooter
          wordmark="lastoption"
          label="lastoption"
          meta="©2026 · Bhopal, MP · Not affiliated with RGPV"
          columns={FOOTER_COLUMNS}
          palette={{
            background: '#0E0C0B',
            ink: '#F3EDE7',
            warm: '#FF5A36',
          }}
          crop={0}
          monoFamily="var(--font-geist-mono), ui-monospace, monospace"
          height="auto"
          className="min-h-[420px] border-t border-border/60 sm:min-h-[440px] lg:h-[480px]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="min-h-[420px] w-full border-t border-border/60 bg-background sm:min-h-[440px] lg:h-[480px]"
        />
      )}
    </div>
  )
}
