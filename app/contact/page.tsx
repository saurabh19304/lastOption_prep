import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowUpRight,
  FileText,
  MessageSquare,
  Scale,
} from 'lucide-react'
import { JsonLd } from '@/components/seo/json-ld'
import { Container, Eyebrow } from '@/components/ui/section'
import { ContactForm } from '@/components/contact/contact-form'
import { CopyButton } from '@/components/ui/copy-button'
import {
  breadcrumbSchema,
  buildMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'
import { CONTACT_EMAILS, SOCIAL_LINKS } from '@/lib/site'

const CONTACT_TITLE = 'Contact LastOption — Paper Submissions, Partnerships & Support'
const CONTACT_DESCRIPTION =
  'Questions, campus collabs, paper submissions or takedown requests — reach the LastOption team directly. Usually replies within 24 hours.'

export const metadata: Metadata = buildMetadata({
  title: CONTACT_TITLE,
  absoluteTitle: true,
  description: CONTACT_DESCRIPTION,
  path: '/contact',
  keywords: [
    'contact LastOption',
    'submit RGPV question paper',
    'report RGPV paper error',
    'RGPV paper takedown request',
    'lastoption support',
  ],
  socialTitle: 'Contact LastOption — Talk to the team',
  socialDescription:
    'Direct email channels and a short form. Usually replies within 24 hours.',
})

const CONTACT_JSON_LD = jsonLdGraph([
  webPageSchema({
    path: '/contact',
    name: CONTACT_TITLE,
    description: CONTACT_DESCRIPTION,
    type: 'ContactPage',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Contact', path: '/contact' },
  ]),
])

const EMAIL_CHANNELS: {
  icon: typeof Scale
  title: string
  description: string
  email: string
}[] = [
  {
    icon: Scale,
    title: 'General & Partnerships',
    description:
      'Say hello, ask about the product, or bring a campus or club partnership.',
    email: CONTACT_EMAILS.general,
  },
  {
    icon: FileText,
    title: 'Content & PYQ Submissions',
    description:
      'Send official RGPV papers or syllabus updates so we can index them properly.',
    email: CONTACT_EMAILS.papers,
  },
]

export default function ContactPage() {
  return (
    <main className="page-enter w-full overflow-x-clip pb-24 lg:pb-0">
      <JsonLd data={CONTACT_JSON_LD} />
      <section className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_25%_0%,rgba(255,90,54,0.12),transparent_65%)]"
        />

        <Container className="relative pb-16 pt-28 sm:pt-36 lg:pb-24 lg:pt-40">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 xl:gap-16">
            {/* Left — direct channels & expectations */}
            <div>
              <Eyebrow>Contact LastOption</Eyebrow>
              <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-[3.4rem]">
                Talk to the{' '}
                <span className="font-editorial text-[1.1em] font-normal italic tracking-normal text-primary">
                  team.
                </span>
              </h1>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs text-muted-foreground">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7FB685]/60 motion-reduce:hidden" />
                  <span className="lo-status-dot relative inline-flex h-2 w-2 rounded-full bg-[#7FB685]" />
                </span>
                Usually replies within 24h
              </div>

              <p className="mt-5 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
                A wrong paper, a campus collab, or a takedown request — pick the
                channel that fits. Every message reaches a person, not a ticket
                black hole.
              </p>

              <div className="mt-8 space-y-3.5">
                {EMAIL_CHANNELS.map((channel) => {
                  const Icon = channel.icon
                  return (
                    <div
                      key={channel.email}
                      className="lo-panel lo-panel-glow rounded-2xl p-4 sm:p-5"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                            {channel.title}
                          </h2>
                          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                            {channel.description}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <a
                              href={`mailto:${channel.email}`}
                              className="min-w-0 truncate font-mono text-[11px] text-foreground/85 underline-offset-4 transition-colors hover:text-primary hover:underline sm:text-xs"
                            >
                              {channel.email}
                            </a>
                            <CopyButton
                              value={channel.email}
                              label={`Copy ${channel.email}`}
                              className="ml-auto"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}

                {/* Community / socials */}
                <div className="lo-panel lo-panel-glow rounded-2xl p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary"
                    >
                      <MessageSquare className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-[15px] font-semibold tracking-[-0.01em] text-foreground">
                        Community & Socials
                      </h2>
                      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                        Follow the build in the open, file an issue, or see what
                        shipped this week.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {SOCIAL_LINKS.map((link) => (
                          <a
                            key={link.href}
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                            className="lo-copy-btn inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium"
                          >
                            {link.label}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="h-3 w-3"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right — single elevated lamp-lit card */}
            <div className="lg:pt-2">
              <ContactForm />
              <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-foreground">
                By writing to us you agree to our{' '}
                <Link
                  href="/terms"
                  className="underline decoration-border underline-offset-2 transition-colors hover:text-foreground"
                >
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy"
                  className="underline decoration-border underline-offset-2 transition-colors hover:text-foreground"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </Container>
      </section>
    </main>
  )
}
