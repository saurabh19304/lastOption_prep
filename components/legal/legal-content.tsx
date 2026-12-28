'use client'

import Link from 'next/link'
import {
  LegalDocumentLayout,
  type LegalSection,
} from '@/components/legal/legal-document'

/* Legal copy lives in a Client Component on purpose: JSX passed from a Server
   Component into LegalDocumentLayout arrives as deserialised RSC arrays, which
   skips React's dev-time key validation and logs a spurious "unique key"
   warning for every multi-child paragraph. Defining the content here keeps
   the static children validated by the client JSX runtime. */

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'scope',
    number: '01',
    title: 'Scope',
    content: (
      <>
        <p>
          These terms govern your use of LastOption (
          <strong>lastoption.in</strong>), a free study aid for RGPV B.Tech
          students. By opening the site you agree to them. If you do not agree,
          please stop using the site.
        </p>
        <p>
          LastOption is an independent student project. It is not affiliated
          with, endorsed by, or operated by Rajiv Gandhi Proudyogiki
          Vishwavidyalaya (RGPV).
        </p>
      </>
    ),
  },
  {
    id: 'fair-use',
    number: '02',
    title: 'Academic Content & Fair Use',
    content: (
      <>
        <p>
          Past papers, syllabus extracts, and question lists are collected
          strictly for academic study and fair educational use by students
          preparing for university examinations. We do not claim ownership of
          RGPV question papers or syllabi; those remain the property of their
          respective owners.
        </p>
        <p>
          You may read, print, and save pages for personal revision. You may not
          resell, re-host, or bundle our rankings, notes, or datasets into a
          commercial product without written permission.
        </p>
      </>
    ),
  },
  {
    id: 'local-data',
    number: '03',
    title: 'No Login & Local Data',
    content: (
      <p>
        LastOption does not require an account. Study progress, solved marks,
        and theme preference are stored in your browser&apos;s{' '}
        <strong>localStorage</strong> on your own device. Clearing site data
        removes them. See our{' '}
        <Link href="/privacy">Privacy Policy</Link> for the full picture.
      </p>
    ),
  },
  {
    id: 'acceptable-use',
    number: '04',
    title: 'Acceptable Use',
    content: (
      <>
        <p>
          Use the site the way a reasonable senior would. Do not attempt to
          scrape it at scale, disrupt it for other students, probe for
          vulnerabilities without permission, or submit spam through our forms.
        </p>
        <p>
          Reports and messages should be truthful and must not contain unlawful,
          abusive, or infringing material.
        </p>
      </>
    ),
  },
  {
    id: 'accuracy',
    number: '05',
    title: 'Accuracy & No Guarantee',
    content: (
      <>
        <p>
          Repeat counts and importance scores are study estimates derived from
          the papers we have indexed. They can be incomplete, out of date, or
          wrong. They are not a guarantee of what will appear in your
          examination.
        </p>
        <p>
          Always confirm your official syllabus, exam pattern, and dates with
          RGPV or your institution.
        </p>
      </>
    ),
  },
  {
    id: 'ip-takedown',
    number: '06',
    title: 'Intellectual Property & Takedowns',
    content: (
      <p>
        The LastOption name, design, copy, and original code are ours. If you
        own rights to material published on this site and believe it has been
        used without permission, write to our Copyright / Removal channel
        through the <Link href="/contact">Contact page</Link> with the URL and
        proof of ownership. We review complete requests promptly and remove or
        credit material where warranted.
      </p>
    ),
  },
  {
    id: 'third-party',
    number: '07',
    title: 'Third-Party Links & Services',
    content: (
      <p>
        Pages may link to external sites, PDFs, or videos that we do not
        control. Their content and privacy practices are their own. We are not
        responsible for material hosted elsewhere.
      </p>
    ),
  },
  {
    id: 'changes',
    number: '08',
    title: 'Changes to the Service',
    content: (
      <p>
        We are actively building LastOption. Features, subjects, and data may
        change or be removed at any time without notice, and we may update these
        terms as the service evolves. The &ldquo;Last Updated&rdquo; date above
        shows when this document last changed.
      </p>
    ),
  },
  {
    id: 'liability',
    number: '09',
    title: 'Limitation of Liability',
    content: (
      <p>
        LastOption is provided on an &ldquo;as is&rdquo; and &ldquo;as
        available&rdquo; basis, without warranties of any kind. To the fullest
        extent permitted by law, we are not liable for any lost marks, missed
        questions, or indirect or consequential loss arising from use of the
        site. Your reliance on any study material is at your own judgement.
      </p>
    ),
  },
  {
    id: 'contact',
    number: '10',
    title: 'Contact',
    content: (
      <p>
        Questions about these terms? Write to us through the{' '}
        <Link href="/contact">Contact page</Link> or email the general inbox
        listed there. Reference: Terms of Use.
      </p>
    ),
  },
]

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'scope',
    number: '01',
    title: 'Scope',
    content: (
      <p>
        This policy explains what LastOption (<strong>lastoption.in</strong>)
        stores, why, and the choices you have. It covers the study site, the
        in-app report popover, and the contact and feedback forms.
      </p>
    ),
  },
  {
    id: 'what-we-dont-collect',
    number: '02',
    title: "What We Don't Collect",
    content: (
      <ul>
        <li>
          No account, name, or phone number is required to use Study Mode or
          Panic Mode.
        </li>
        <li>We do not sell, rent, or trade student data.</li>
        <li>
          This build does not load third-party advertising trackers or
          fingerprinting scripts.
        </li>
      </ul>
    ),
  },
  {
    id: 'local-storage',
    number: '03',
    title: 'Local Storage on Your Device',
    content: (
      <>
        <p>
          Study progress, done-question state, and your light/dark theme choice
          are saved in your browser&apos;s <strong>localStorage</strong> under
          LastOption keys. They stay on your device and are not transmitted to
          us unless you type them into a form yourself.
        </p>
        <p>
          Clearing your browser storage resets them — no server call needed.
        </p>
      </>
    ),
  },
  {
    id: 'what-you-send',
    number: '04',
    title: 'Information You Choose to Send',
    content: (
      <>
        <p>
          When you submit the contact form, feedback form, or the in-app report
          popover, we receive what you type: your message, the category, and any
          optional details such as name, email, subject code, question or paper
          details.
        </p>
        <p>
          For bug reports, the feedback form pre-fills a browser and operating
          system label read from your user agent, which you can edit. Providing
          an email is optional and is used only to reply or notify you when an
          issue is fixed.
        </p>
      </>
    ),
  },
  {
    id: 'delivery-retention',
    number: '05',
    title: 'How Submissions Are Delivered & Retained',
    content: (
      <>
        <p>
          Form submissions are delivered to our team through a transactional
          email provider or a team webhook (for example Resend or Discord). A
          submission generates a reference ID such as{' '}
          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.82em] text-foreground">
            LO-F-XXXXXX
          </code>
          . If no delivery channel is configured, the submission is written only
          to the server log.
        </p>
        <p>
          We keep submissions only as long as needed to handle the report,
          resolve the request, or meet legal obligations.
        </p>
      </>
    ),
  },
  {
    id: 'cookies-analytics',
    number: '06',
    title: 'Cookies & Analytics',
    content: (
      <p>
        LastOption does not set advertising cookies. This build does not include
        third-party analytics or ad scripts. If we add privacy-respecting
        aggregate analytics later, this section will name the tool and what it
        measures before it goes live.
      </p>
    ),
  },
  {
    id: 'security',
    number: '07',
    title: 'Security',
    content: (
      <p>
        Forms are validated on the server, guarded by a hidden honeypot field,
        and delivered over HTTPS in production. No method of transmission is
        completely secure, so we keep collected data minimal in the first place.
      </p>
    ),
  },
  {
    id: 'your-choices',
    number: '08',
    title: 'Your Rights & Choices',
    content: (
      <p>
        Because there are no accounts, we usually hold only the messages you
        chose to send. You can ask us to access, correct, or delete a form
        submission by writing through the{' '}
        <Link href="/contact">Contact page</Link> with its reference ID (or the
        approximate date and subject). We act on reasonable requests within a
        reasonable time.
      </p>
    ),
  },
  {
    id: 'changes',
    number: '09',
    title: 'Changes to This Policy',
    content: (
      <p>
        We will update this page and its &ldquo;Last Updated&rdquo; date
        whenever our practices change. Meaningful changes are noted in the
        changelog on the <Link href="/about#changelog">About page</Link>.
      </p>
    ),
  },
  {
    id: 'contact',
    number: '10',
    title: 'Contact',
    content: (
      <p>
        Questions about privacy? Write through the{' '}
        <Link href="/contact">Contact page</Link> or email the general inbox.
        Reference: Privacy Policy.
      </p>
    ),
  },
]

export function TermsDocument() {
  return (
    <LegalDocumentLayout
      badge="Legal · Document 01"
      title="Terms of Use"
      effectiveDate="December 24, 2026"
      lastUpdated="December 24, 2026"
      readingTime="3 min read"
      tldr={[
        'We don\u2019t require login. Progress is stored locally in your browser via localStorage.',
        'We never sell student data.',
        'Past papers and syllabi are curated strictly for academic study & fair educational use.',
        'Repeat counts are guidance, not a guarantee — always verify with RGPV.',
      ]}
      sections={TERMS_SECTIONS}
      crossLinks={[
        {
          label: 'Privacy Policy',
          href: '/privacy',
          description:
            'What stays on your device, what forms send us, and how to get it deleted.',
        },
        {
          label: 'Contact the team',
          href: '/contact',
          description:
            'Questions or takedown requests? Reach a real inbox, usually within 24 hours.',
        },
      ]}
    />
  )
}

export function PrivacyDocument() {
  return (
    <LegalDocumentLayout
      badge="Legal · Document 02"
      title="Privacy Policy"
      effectiveDate="December 24, 2026"
      lastUpdated="December 24, 2026"
      readingTime="3 min read"
      tldr={[
        'We don\u2019t require login, and study progress lives only in your browser via localStorage.',
        'We never sell student data or run ad trackers.',
        'If you submit a form, we use your message (and email, if given) only to respond and fix issues.',
        'Want a submission deleted? Contact us with the reference ID and we\u2019ll remove it.',
      ]}
      sections={PRIVACY_SECTIONS}
      crossLinks={[
        {
          label: 'Terms of Use',
          href: '/terms',
          description:
            'Fair-use rules for papers and notes, acceptable use, and liability.',
        },
        {
          label: 'Contact the team',
          href: '/contact',
          description:
            'Exercise your data choices or ask a privacy question — usually answered within 24 hours.',
        },
      ]}
    />
  )
}
