/* Shared SEO helpers: canonical metadata, social cards, breadcrumbs and
   schema.org JSON-LD builders. Page files stay declarative by calling these. */

import type { Metadata } from 'next'
import {
  CONTACT_EMAILS,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_LAST_MODIFIED,
  SITE_LOCALE,
  SITE_LOGO_PATH,
  SITE_NAME,
  SITE_OG_IMAGE_PATH,
  SITE_URL,
} from '@/lib/site'

export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const WEBSITE_NAME = SITE_NAME
export const SCHEMA_LANGUAGE = 'en-IN'
export const SCHEMA_DATE_MODIFIED = SITE_LAST_MODIFIED.toISOString()

/** Resolve any site-relative path to an absolute lastoption.in URL. */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${SITE_URL}${normalized}`
}

export interface SeoImage {
  url: string
  width?: number
  height?: number
  alt?: string
}

export const DEFAULT_OG_IMAGE: SeoImage = {
  url: SITE_OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: 'LastOption — RGPV PYQs and repeated important questions, ranked by repeat count',
}

export interface BuildMetadataOptions {
  /** Page title. With `absoluteTitle` false, the root `%s | LastOption` template applies. */
  title: string
  description: string
  /** Canonical site-relative path, e.g. `/rgpv` or `/study/rgpv/cse/sem-7`. */
  path: string
  keywords?: readonly string[]
  type?: 'website' | 'article'
  /** Use when the title already includes the brand name. */
  absoluteTitle?: boolean
  /** Override the Open Graph / Twitter title without changing the document title. */
  socialTitle?: string
  /** Override the Open Graph / Twitter description. */
  socialDescription?: string
  image?: SeoImage | readonly SeoImage[]
  noIndex?: boolean
}

function normalizeImages(
  image?: SeoImage | readonly SeoImage[],
): SeoImage[] {
  if (!image) return [DEFAULT_OG_IMAGE]
  return Array.isArray(image) ? [...image] : [image as SeoImage]
}

/** Build a complete metadata object with canonical, Open Graph and Twitter card. */
export function buildMetadata({
  title,
  description,
  path,
  keywords,
  type = 'website',
  absoluteTitle = false,
  socialTitle,
  socialDescription,
  image,
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const canonical = absoluteUrl(path)
  const images = normalizeImages(image)
  const ogTitle = socialTitle ?? title
  const ogDescription = socialDescription ?? description

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords: [...keywords] } : {}),
    alternates: { canonical },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type,
      images: images.map((img) => ({
        url: img.url,
        ...(img.width ? { width: img.width } : {}),
        ...(img.height ? { height: img.height } : {}),
        ...(img.alt ? { alt: img.alt } : {}),
      })),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: images.map((img) => img.url),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: { index: false, follow: true },
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              'max-image-preview': 'large',
              'max-snippet': -1,
              'max-video-preview': -1,
            },
          },
        }),
  }
}

/* ------------------------------------------------------------------ */
/* JSON-LD builders                                                    */
/* ------------------------------------------------------------------ */

export interface Crumb {
  name: string
  path: string
}

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    alternateName: 'lastoption',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl(SITE_LOGO_PATH),
      width: 512,
      height: 512,
    },
    email: CONTACT_EMAILS.general,
    sameAs: [REPO_URL],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: CONTACT_EMAILS.general,
        url: absoluteUrl('/contact'),
        availableLanguage: ['English', 'Hindi'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'content submissions',
        email: CONTACT_EMAILS.papers,
        url: absoluteUrl('/contact'),
        availableLanguage: ['English', 'Hindi'],
      },
    ],
  }
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: 'lastoption',
    description: SITE_DESCRIPTION,
    inLanguage: SCHEMA_LANGUAGE,
    publisher: { '@id': ORGANIZATION_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function breadcrumbSchema(crumbs: readonly Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  }
}

export function webPageSchema({
  path,
  name,
  description,
  type = 'WebPage',
}: {
  path: string
  name: string
  description: string
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'ProfilePage'
}) {
  const url = absoluteUrl(path)
  return {
    '@type': type,
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORGANIZATION_ID },
    inLanguage: SCHEMA_LANGUAGE,
    dateModified: SCHEMA_DATE_MODIFIED,
  }
}

export interface ItemListEntry {
  name: string
  path: string
  description?: string
}

export function itemListSchema({
  name,
  path,
  items,
}: {
  name: string
  path: string
  items: readonly ItemListEntry[]
}) {
  return {
    '@type': 'ItemList',
    '@id': `${absoluteUrl(path)}#item-list`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  }
}

/** Educational resource schema for a subject tab (PYQ, syllabus, notes, etc.). */
export function learningResourceSchema({
  path,
  name,
  description,
  resourceType,
  teaches,
  aboutName,
  courseName,
  coursePath,
}: {
  path: string
  name: string
  description: string
  resourceType: string
  teaches: readonly string[]
  aboutName: string
  courseName: string
  coursePath: string
}) {
  const url = absoluteUrl(path)
  return {
    '@type': 'LearningResource',
    '@id': `${url}#learning-resource`,
    url,
    name,
    description,
    learningResourceType: resourceType,
    educationalLevel: 'Undergraduate (B.Tech)',
    educationalUse: 'Exam preparation',
    inLanguage: ['en-IN', 'hi-IN'],
    isAccessibleForFree: true,
    teaches: [...teaches],
    about: { '@type': 'Thing', name: aboutName },
    provider: { '@id': ORGANIZATION_ID },
    isPartOf: {
      '@type': 'Course',
      '@id': `${absoluteUrl(coursePath)}#course`,
      name: courseName,
      url: absoluteUrl(coursePath),
      provider: { '@id': ORGANIZATION_ID },
    },
    dateModified: SCHEMA_DATE_MODIFIED,
  }
}

/** Practice-question quiz schema for the Important Questions tab. */
export function quizSchema({
  path,
  name,
  description,
  aboutName,
  questions,
}: {
  path: string
  name: string
  description: string
  aboutName: string
  questions: readonly {
    question: string
    answer: string
  }[]
}) {
  const url = absoluteUrl(path)
  return {
    '@type': ['Quiz', 'LearningResource'],
    '@id': `${url}#quiz`,
    url,
    name,
    description,
    learningResourceType: ['Important questions', 'Exam practice'],
    educationalLevel: 'Undergraduate (B.Tech)',
    educationalUse: 'Exam preparation',
    inLanguage: ['en-IN', 'hi-IN'],
    isAccessibleForFree: true,
    about: { '@type': 'Thing', name: aboutName },
    provider: { '@id': ORGANIZATION_ID },
    hasPart: questions.map((item, index) => ({
      '@type': 'Question',
      position: index + 1,
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
    dateModified: SCHEMA_DATE_MODIFIED,
  }
}

/** Web application schema for Panic Mode and other interactive tools. */
export function webApplicationSchema({
  path,
  name,
  description,
  featureList,
}: {
  path: string
  name: string
  description: string
  featureList: readonly string[]
}) {
  const url = absoluteUrl(path)
  return {
    '@type': 'WebApplication',
    '@id': `${url}#webapp`,
    name,
    url,
    description,
    applicationCategory: 'EducationalApplication',
    applicationSubCategory: 'Exam revision planner',
    operatingSystem: 'Any modern web browser',
    browserRequirements: 'Requires JavaScript',
    inLanguage: SCHEMA_LANGUAGE,
    isAccessibleForFree: true,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: [...featureList],
    publisher: { '@id': ORGANIZATION_ID },
    dateModified: SCHEMA_DATE_MODIFIED,
  }
}

/** Serialize a schema graph as a top-level JSON-LD document. */
export function jsonLdGraph(nodes: readonly unknown[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}
