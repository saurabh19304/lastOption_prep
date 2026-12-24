import {
  OG_IMAGE_CONTENT_TYPE,
  OG_IMAGE_SIZE,
  renderOgImage,
} from '@/lib/og-image'

export const alt =
  'LastOption — RGPV PYQs and repeated important questions, ranked by repeat count'
export const size = OG_IMAGE_SIZE
export const contentType = OG_IMAGE_CONTENT_TYPE

export default function OpengraphImage() {
  return renderOgImage({
    eyebrow: 'RGPV B.TECH · EXAM PREP DESK',
    title: 'Exams aren’t random.',
    highlight: 'They repeat.',
    subtitle:
      'PYQs ranked by repeat count, marks and study time. Important questions, syllabus and revision notes for RGPV B.Tech.',
    chips: ['PYQs 2019–2025', 'Repeat-ranked', 'Free · No login'],
  })
}
