'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight, BookOpen, Home, Search as SearchIcon, Timer } from 'lucide-react'
import { Logo } from '@/components/ui/logo'
import { ThemeToggle } from '@/components/theme-toggle'
import { NavbarSearch } from '@/components/navbar-search'
import { NavBrowseMenu } from '@/components/nav-browse-menu'
import { cn } from '@/lib/utils'

const primaryLinks = [
  { href: '/rgpv/previous-year-papers', label: 'PYQs' },
  { href: '/rgpv/important-questions', label: 'Important Qs' },
  { href: '/rgpv/syllabus', label: 'Syllabus' },
  { href: '/rgpv/notes', label: 'Notes' },
  { href: '/about', label: 'About' },
]

const mobileLinks = [
  { href: '/', label: 'Home' },
  { href: '/rgpv', label: 'Study Mode' },
  { href: '/panic', label: 'Panic Mode' },
  { href: '/#method', label: 'How it works' },
  { href: '/#branches', label: 'Branches' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/about', label: 'About & Team' },
  { href: '/feedback', label: 'Feedback & Requests' },
  { href: '/contact', label: 'Contact' },
]

function HamburgerIcon({ open }: { open: boolean }) {
  const reducedMotion = useReducedMotion()
  const t = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 460, damping: 32, mass: 0.7 }

  return (
    <span aria-hidden="true" className="relative block h-4 w-[18px]">
      <motion.span
        initial={false}
        animate={open ? { y: 7, rotate: 45, scaleX: 1 } : { y: 1, rotate: 0, scaleX: 1 }}
        transition={t}
        className="absolute inset-x-0 top-0 h-[1.75px] origin-center rounded-full bg-current"
      />
      <motion.span
        initial={false}
        animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 0.72 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.16, ease: 'easeOut' }}
        className="absolute right-0 top-[7px] h-[1.75px] w-full origin-right rounded-full bg-current"
      />
      <motion.span
        initial={false}
        animate={open ? { y: -7, rotate: -45, scaleX: 1 } : { y: -1, rotate: 0, scaleX: 1 }}
        transition={t}
        className="absolute inset-x-0 bottom-0 h-[1.75px] origin-center rounded-full bg-current"
      />
    </span>
  )
}

export function Navigation() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const reducedMotion = useReducedMotion()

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
      if (event.key === 'Escape') setIsMenuOpen(false)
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

  // Subject cockpit routes render their own sticky Study Mode chrome.
  const segments = (pathname ?? '').split('/').filter(Boolean)
  const isCockpit = segments[0] === 'rgpv' && segments.length >= 4
  if (isCockpit) return null

  return (
    <>
      {/* Desktop / top navigation */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300',
          isScrolled
            ? 'border-b border-border/70 bg-background/85 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8 lg:justify-center lg:gap-8">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="lastoption home">
            <Logo variant="auto" width={32} height={32} />
            <span className="text-base font-semibold tracking-tight text-foreground">
              lastoption
            </span>
          </Link>

          <nav className="hidden h-full items-center justify-center gap-1 lg:flex" aria-label="Primary">
            <NavBrowseMenu />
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

          <div className="flex shrink-0 items-center justify-end gap-2">
            <NavbarSearch />
            <ThemeToggle />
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
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              className={cn(
                'relative inline-flex h-10 w-10 items-center justify-center rounded-xl border text-foreground transition-all duration-200 active:scale-95 lg:hidden',
                isMenuOpen
                  ? 'border-primary/50 bg-primary/10 text-primary shadow-[0_0_20px_rgba(255,90,54,0.22)]'
                  : 'border-border bg-surface/65 hover:bg-surface',
              )}
            >
              <HamburgerIcon open={isMenuOpen} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4">
          {[
            { href: '/', label: 'Home', icon: Home, active: pathname === '/' },
            {
              href: '/rgpv',
              label: 'Study',
              icon: SearchIcon,
              active: pathname === '/rgpv' || Boolean(pathname?.startsWith('/rgpv/')),
            },
            {
              href: '/panic',
              label: 'Panic',
              icon: Timer,
              active: pathname === '/panic' || Boolean(pathname?.startsWith('/panic/')),
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-[54px] flex-col items-center justify-center gap-1 py-2 text-[0.65rem] font-medium transition-colors active:scale-95',
                item.active ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              {item.active ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-primary shadow-[0_0_10px_rgba(255,90,54,0.85)]"
                />
              ) : null}
              <item.icon className="h-[18px] w-[18px]" />
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className={cn(
              'flex min-h-[54px] flex-col items-center justify-center gap-1 py-2 text-[0.65rem] font-medium transition-colors active:scale-95',
              isMenuOpen ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <span className="flex h-[18px] items-center justify-center">
              <HamburgerIcon open={isMenuOpen} />
            </span>
            More
          </button>
        </div>
      </nav>

      {/* Premium Editorial Mobile Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            key="lo-mobile-menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] bg-background/75 backdrop-blur-md lg:hidden"
            onClick={() => setIsMenuOpen(false)}
          >
            <motion.div
              key="lo-mobile-menu-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { x: '100%', opacity: 0.9 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : { x: 0, opacity: 1 }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { x: '100%', opacity: 0.92 }
              }
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 360, damping: 36, mass: 0.85 }
              }
              onClick={(event) => event.stopPropagation()}
              className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-hidden rounded-l-3xl border-l border-border/80 bg-surface/98 shadow-[0_0_60px_-10px_rgba(0,0,0,0.8)]"
            >
              {/* Soft top ember rim */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(255,90,54,0.18),transparent_70%)] blur-2xl"
              />

              {/* Drawer Header */}
              <div className="relative flex items-center justify-between border-b border-border/60 px-5 pb-4 pt-[max(1.1rem,env(safe-area-inset-top))]">
                <Link
                  href="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <Logo variant="auto" width={28} height={28} />
                  <span className="text-base font-semibold tracking-tight text-foreground">
                    lastoption
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/40 bg-primary/10 text-primary transition-transform active:scale-95"
                >
                  <HamburgerIcon open={true} />
                </button>
              </div>

              {/* Staggered Mask-Reveal Nav Links */}
              <nav
                className="relative flex-1 overflow-y-auto px-4 py-4"
                aria-label="Menu"
              >
                <ul className="divide-y divide-border/40">
                  {mobileLinks.map((link, idx) => {
                    const isActive =
                      link.href === '/'
                        ? pathname === '/'
                        : pathname === link.href
                    return (
                      <li key={link.href} className="overflow-hidden">
                        <motion.div
                          initial={reducedMotion ? false : { y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={
                            reducedMotion
                              ? undefined
                              : { y: -10, opacity: 0, transition: { duration: 0.12 } }
                          }
                          transition={
                            reducedMotion
                              ? { duration: 0 }
                              : {
                                  duration: 0.34,
                                  delay: 0.04 + idx * 0.032,
                                  ease: [0.22, 1, 0.36, 1],
                                }
                          }
                        >
                          <Link
                            href={link.href}
                            onClick={() => setIsMenuOpen(false)}
                            className={cn(
                              'group flex min-h-[48px] items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 transition-colors active:bg-background/70',
                              isActive
                                ? 'text-primary'
                                : 'text-foreground hover:bg-background/50',
                            )}
                          >
                            <span className="flex items-center gap-3.5">
                              <span
                                className={cn(
                                  'w-5 font-mono text-[10.5px] tabular-nums tracking-wider',
                                  isActive ? 'text-primary' : 'text-muted-foreground/65',
                                )}
                              >
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="font-display text-[17px] font-medium tracking-[-0.015em]">
                                {link.label}
                              </span>
                            </span>
                            {isActive ? (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(255,90,54,0.9)]"
                              />
                            ) : (
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-4 w-4 text-muted-foreground/50 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                              />
                            )}
                          </Link>
                        </motion.div>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              {/* Thumb-friendly Quick Actions Dock */}
              <motion.div
                initial={reducedMotion ? false : { y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.3, delay: 0.18, ease: [0.22, 1, 0.36, 1] }
                }
                className="relative border-t border-border/60 bg-background/40 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/rgpv"
                    onClick={() => setIsMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface text-xs font-semibold text-foreground transition-colors active:scale-95"
                  >
                    <BookOpen aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                    Study Mode
                  </Link>
                  <Link
                    href="/panic"
                    onClick={() => setIsMenuOpen(false)}
                    className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-semibold text-primary-foreground shadow-[0_0_20px_rgba(255,90,54,0.3)] transition-opacity active:scale-95"
                  >
                    <Timer aria-hidden="true" className="h-3.5 w-3.5" />
                    Panic Mode
                  </Link>
                </div>
                <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Free · No login · Not affiliated with RGPV
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
