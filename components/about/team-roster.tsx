'use client'

import DuotoneTeamRoster, {
  type RosterLink,
  type RosterPalette,
  type TeamMember as RosterMember,
} from '@/components/ui/duotone-team-roster'
import { TEAM } from '@/lib/team'

/* Editable placeholder portraits for the four sample (non-founder) members.
   A real photo in `TEAM[].photo` always wins; leave `photo: null` and remove
   the entry here to fall back to the monogram plate. */
const PLACEHOLDER_PHOTOS: Partial<Record<string, string>> = {
  'design-lead': '/team/placeholders/aarav.jpg',
  'content-lead': '/team/placeholders/riya.jpg',
  'academics-advisor': '/team/placeholders/kunal.jpg',
  'community-advisor': '/team/placeholders/neha.jpg',
}

/* Short chip label shown on each portrait; falls back to the role string. */
const CRAFT_BY_ID: Partial<Record<string, string>> = {
  saurabh: 'Founder',
  'design-lead': 'Design',
  'content-lead': 'Content',
  'academics-advisor': 'Academics',
  'community-advisor': 'Community',
}

/* LastOption coral-ember field: obsidian edge, coral hot centre, warm ink. */
const PALETTE: RosterPalette = {
  ground: '#0B0908',
  deep: '#35150F',
  hot: '#FF5A36',
  glow: '#FFB07C',
  ink: '#F5F2EB',
  shadow: '#1A0B08',
  highlight: '#FFE3C9',
}

const CTA: RosterLink = { label: 'Report an error', href: '/feedback' }
const SECONDARY_CTA: RosterLink = { label: 'Talk to the team', href: '/contact' }

const MEMBERS: RosterMember[] = TEAM.map((member) => {
  const github = member.links.github
  return {
    name: member.name,
    role: member.role,
    craft: CRAFT_BY_ID[member.id] ?? member.role,
    bio: member.ownership,
    photo: member.photo ?? PLACEHOLDER_PHOTOS[member.id],
    focus: '50% 25%',
    href: github ?? '/contact',
    linkLabel: github ? 'GitHub' : 'Say hello',
  }
})

export function TeamRoster() {
  return (
    <DuotoneTeamRoster
      className="lo-roster"
      eyebrow="02 / The builders"
      title={'Five students.\nOne shared desk.'}
      intro="We write what each person owns right next to their name. If something on this site is broken, one of these five is responsible for fixing it."
      members={MEMBERS}
      cta={CTA}
      secondaryCta={SECONDARY_CTA}
      palette={PALETTE}
      columns={3}
      driftSeconds={9}
      height="min(860px, 96svh)"
      fontFamily="var(--font-display), 'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif"
      uppercase
      grain
      labels={{ team: 'The LastOption team' }}
    />
  )
}
