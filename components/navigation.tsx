'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Home, Menu, Search as SearchIcon, Timer, X } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'

const primaryLinks = [
  { href: '/#method', label: 'How it works' },
  { href: '/#features', label: 'Features' },
  { href: '/#branches', label: 'Branches' },
  { href: '/#faq', label: 'FAQ' },
]

const mobileLinks = [
  { href: '/', label: 'Home' },
  { href: '/search', label: 'Search' },
  { href: '/panic', label: 'Panic Mode' },
  { href: '/#method', label: 'How it works' },
  { href: '/#branches', label: 'Branches' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/about', label: 'Methodology' },
  { href: '/report', label: 'Report a mistake' },
]

export function Navigation() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setIsMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (event.key === 'Escape') setIsMenuOpen(false)

      if (event.key === '/' && !typing) {
        const search = document.querySelector<HTMLInputElement>(
          'input[role="combobox"]',
        )
        if (search) {
          event.preventDefault()
          search.focus()
          search.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isMenuOpen])

  return (
    <>
      {/* Desktop / top navigation */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-colors duration-300',
          isScrolled
            ? 'border-b border-border/70 bg-background/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2" aria-label="lastoption home">
            <Logo variant="tile" width={28} height={28} />
            <span className="text-base font-semibold tracking-tight text-foreground">
              lastoption
            </span>
          </Link>

          <nav className="hidden h-full items-center gap-1 lg:flex" aria-label="Primary">
            {primaryLinks.map((link) => {
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'group relative flex h-full items-center whitespace-nowrap px-3.5 text-sm transition-colors',
                    isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="relative z-10">{link.label}</span>

                  {/* Soft upward tubelight bloom behind label */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-[radial-gradient(ellipse_70%_80%_at_50%_100%,rgba(255,90,54,0.34),rgba(249,115,22,0.12)_45%,transparent_75%)] transition-opacity duration-200',
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                    )}
                  />

                  {/* Subtle downward spill below the header edge */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-x-[-20%] top-full h-8 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(255,90,54,0.18),transparent_70%)] transition-opacity duration-200',
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                    )}
                  />

                  {/* Crisp flush coral bar on header bottom edge */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#FF5A36]/70 via-[#FF7A45] to-[#FF5A36]/70 shadow-[0_0_10px_rgba(255,90,54,0.9),0_-2px_12px_rgba(249,115,22,0.55)] transition-[transform,opacity] duration-200',
                      isActive
                        ? 'scale-x-100 opacity-100'
                        : 'scale-x-75 opacity-0 group-hover:scale-x-100 group-hover:opacity-100',
                    )}
                  />
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/search"
              className="hidden items-center gap-2 whitespace-nowrap rounded-lg border border-border bg-surface/60 px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-border/80 hover:text-foreground sm:inline-flex"
            >
              <SearchIcon className="h-3.5 w-3.5" />
              Search
              <kbd className="ml-2 rounded border border-border bg-background px-1 py-0.5 font-mono text-[0.6rem] text-muted-foreground">
                /
              </kbd>
            </Link>
            <Link
              href="/panic"
              className="group relative hidden items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:inline-flex"
            >
              <Timer className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Panic Mode</span>
              {/* Sheen effect */}
              <div className="pointer-events-none absolute inset-0 z-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
            </Link>
            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface/60 text-foreground transition-colors hover:bg-surface lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {[
            { href: '/', label: 'Home', icon: Home },
            { href: '/search', label: 'Search', icon: SearchIcon },
            { href: '/panic', label: 'Panic', icon: Timer },
          ].map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[0.65rem] font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <item.icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            className="flex flex-col items-center gap-1 py-2.5 text-[0.65rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <Menu className="h-[18px] w-[18px]" />
            More
          </button>
        </div>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              onClick={(event) => event.stopPropagation()}
              className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col border-l border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2"
                >
                  <Logo variant="tile" width={26} height={26} />
                  <span className="text-base font-semibold text-foreground">lastoption</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="mt-6 flex-1 space-y-1 overflow-y-auto" aria-label="Menu">
                {mobileLinks.map((link) => {
                  const isActive = pathname === link.href
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className={cn(
                        'block rounded-lg px-3 py-2.5 text-sm transition-colors',
                        isActive
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-background',
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                })}
              </nav>

              <p className="border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                Free · No login · Not affiliated with RGPV.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
