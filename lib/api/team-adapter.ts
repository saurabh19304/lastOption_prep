import 'server-only'

import { fetchBackend } from '@/lib/api/backend-client'
import { TEAM, type TeamMember } from '@/lib/team'

export interface LiveTeamMember extends TeamMember {
  craft?: string
}

interface ApiTeamMember {
  id: string
  slug: string
  name: string
  role: string
  craft: string
  ownership: string
  bio: string
  photoUrl: string | null
  initials: string
  tier: 'core' | 'operations'
  links: {
    github?: string | null
    linkedin?: string | null
    x?: string | null
    website?: string | null
  }
}

export async function getLiveTeam(): Promise<LiveTeamMember[]> {
  const res = await fetchBackend<{ members: ApiTeamMember[] }>('/v1/team', {
    tags: ['team'],
    revalidate: 300,
  })

  if (!res.ok) {
    return TEAM
  }

  return res.data.members.map((m) => ({
    id: m.slug,
    name: m.name,
    role: m.role,
    craft: m.craft,
    ownership: m.ownership,
    bio: m.bio,
    photo: m.photoUrl,
    initials: m.initials,
    tier: m.tier,
    links: {
      github: m.links?.github ?? null,
      linkedin: m.links?.linkedin ?? null,
      x: m.links?.x ?? null,
      website: m.links?.website ?? null,
    },
  }))
}
