import type { Metadata } from 'next'
import { TermsDocument } from '@/components/legal/legal-content'

export const metadata: Metadata = {
  title: 'Terms of Use — LastOption',
  description:
    'The plain-English terms for using LastOption: academic fair use, no login, local progress storage, acceptable use, accuracy, and takedowns.',
  alternates: { canonical: '/terms' },
  openGraph: {
    title: 'Terms of Use — LastOption',
    description:
      'Academic fair use, local-first progress, no login, and honest disclaimers.',
    url: '/terms',
    type: 'website',
  },
}

export default function TermsPage() {
  return <TermsDocument />
}
