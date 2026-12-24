/* ============================================================
   TEAM — single source of truth for /about#team and Person JSON-LD
   ============================================================

   PLACEHOLDER NOTICE
   Names, bios and photos below are editable sample content. Before launch:
   - Replace names / ownership lines / bios with the real team's details.
   - Drop real portraits into `public/team/` (e.g. `/team/saurabh.jpg`) and set
     `photo` to that path. Leave `photo: null` to keep the monogram portrait.
   - `links`: add only real, checkable URLs. `null` hides the icon so we never
     render a dead or fake profile link.
   ============================================================ */

import type { SiteLink } from '@/lib/site'

export interface TeamMember {
  id: string
  name: string
  /** Concrete role — what this person actually owns. Avoid vague titles. */
  role: string
  /** One-line ownership statement shown under the role. */
  ownership: string
  /** Single sentence of human context. */
  bio: string
  /** Path under /public, e.g. '/team/name.jpg'. null renders initials. */
  photo: string | null
  /** Used for the monogram portrait and as accessible fallback. */
  initials: string
  /** Core team = 2 large featured cards, operations = 3 compact cards. */
  tier: 'core' | 'operations'
  links: {
    github?: string | null
    linkedin?: string | null
    x?: string | null
    website?: string | null
  }
}

/* Founder GitHub is the real repository owner; the other sample members have
   no verified profiles yet, so their links stay null until supplied. */
export const TEAM: TeamMember[] = [
  {
    id: 'saurabh',
    name: 'Saurabh',
    role: 'Founder · Lead Architect & Full-Stack Developer',
    ownership:
      'Owns product architecture, the repeat-rank engine, and the full study workspace.',
    bio: 'Started LastOption after watching the same night-before exam panic repeat every semester.',
    photo: null,
    initials: 'S',
    tier: 'core',
    links: {
      github: 'https://github.com/saurabh19304',
      linkedin: null,
      x: null,
      website: null,
    },
  },
  {
    id: 'design-lead',
    name: 'Aarav Mehta',
    role: 'Co-founder · Design & Frontend Systems',
    ownership:
      'Owns interface design, typography, motion, and the halftone brand system.',
    bio: 'Turns dense question banks into pages you can actually read at 2 AM.',
    photo: null,
    initials: 'AM',
    tier: 'core',
    links: { github: null, linkedin: null, x: null, website: null },
  },
  {
    id: 'content-lead',
    name: 'Riya Verma',
    role: 'Content, Social & Data Manager',
    ownership:
      'Owns PYQ indexing, syllabus mapping, and the social calendar.',
    bio: 'Cross-checks every uploaded paper against the official RGPV pattern.',
    photo: null,
    initials: 'RV',
    tier: 'operations',
    links: { github: null, linkedin: null, x: null, website: null },
  },
  {
    id: 'academics-advisor',
    name: 'Kunal Rao',
    role: 'Advisor · Academics & Exam Patterns',
    ownership:
      'Reviews marking schemes and flags repeat counts that look off.',
    bio: 'Keeps the question tags honest across semesters and branches.',
    photo: null,
    initials: 'KR',
    tier: 'operations',
    links: { github: null, linkedin: null, x: null, website: null },
  },
  {
    id: 'community-advisor',
    name: 'Neha Tiwari',
    role: 'Advisor · Student Community & Suggestions',
    ownership:
      'Collects campus feedback and prioritises missing papers and subjects.',
    bio: 'The reason student reports turn into fixes instead of inbox dust.',
    photo: null,
    initials: 'NT',
    tier: 'operations',
    links: { github: null, linkedin: null, x: null, website: null },
  },
]

export const CORE_TEAM = TEAM.filter((member) => member.tier === 'core')
export const OPERATIONS_TEAM = TEAM.filter(
  (member) => member.tier === 'operations',
)

/** Flatten a member's non-null links for JSON-LD `sameAs` and icon rows. */
export function getMemberLinks(member: TeamMember): SiteLink[] {
  const out: SiteLink[] = []
  if (member.links.github) {
    out.push({ label: 'GitHub', href: member.links.github, external: true })
  }
  if (member.links.linkedin) {
    out.push({ label: 'LinkedIn', href: member.links.linkedin, external: true })
  }
  if (member.links.x) {
    out.push({ label: 'X', href: member.links.x, external: true })
  }
  if (member.links.website) {
    out.push({ label: 'Portfolio', href: member.links.website, external: true })
  }
  return out
}
