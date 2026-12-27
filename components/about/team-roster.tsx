'use client'

import DuotoneTeamRoster, {
  type RosterLink,
  type RosterPalette,
  type TeamMember as RosterMember,
} from '@/components/ui/duotone-team-roster'
import { TEAM, type TeamMember } from '@/lib/team'

export interface TeamRosterMember extends TeamMember {
  craft?: string
}

/* Editable placeholder portraits for the four sample (non-founder) members.
   A real photo in `member.photo` always wins; leave `photo: null` and remove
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

const NUMBER_WORDS: Record<number, string> = {
  1: 'One student.',
  2: 'Two students.',
  3: 'Three students.',
  4: 'Four students.',
  5: 'Five students.',
  6: 'Six students.',
  7: 'Seven students.',
  8: 'Eight students.',
  9: 'Nine students.',
  10: 'Ten students.',
}

export function TeamRoster({ members = TEAM }: { members?: TeamRosterMember[] }) {
  const rosterMembers: RosterMember[] = members.map((member) => {
    const profileHref =
      member.links.github ?? member.links.linkedin ?? member.links.website ?? member.links.x ?? '/contact'
    const linkLabel = member.links.github
      ? 'GitHub'
      : member.links.linkedin
        ? 'LinkedIn'
        : member.links.website
          ? 'Website'
          : member.links.x
            ? 'X'
            : 'Say hello'
    return {
      name: member.name,
      role: member.role,
      craft: member.craft ?? CRAFT_BY_ID[member.id] ?? member.role,
      bio: member.ownership,
      photo: member.photo ?? PLACEHOLDER_PHOTOS[member.id],
      focus: '50% 25%',
      href: profileHref,
      linkLabel,
    }
  })

  const headingCount = NUMBER_WORDS[rosterMembers.length] ?? `${rosterMembers.length} students.`

  return (
    <DuotoneTeamRoster
      className="lo-roster"
      eyebrow="02 / The builders"
      title={`${headingCount}\nOne shared desk.`}
      intro="We write what each person owns right next to their name. If something on this site is broken, one of us is responsible for fixing it."
      members={rosterMembers}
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
