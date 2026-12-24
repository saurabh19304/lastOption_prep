import type { Metadata } from 'next'
import { PrivacyDocument } from '@/components/legal/legal-content'

export const metadata: Metadata = {
  title: 'Privacy Policy — LastOption',
  description:
    'How LastOption handles your data: no login, local-first progress, no ad trackers or data selling, and exactly what the contact and feedback forms send.',
  alternates: { canonical: '/privacy' },
  openGraph: {
    title: 'Privacy Policy — LastOption',
    description:
      'No login, local-first progress, no ad trackers, and no selling of student data.',
    url: '/privacy',
    type: 'website',
  },
}

export default function PrivacyPage() {
  return <PrivacyDocument />
}
