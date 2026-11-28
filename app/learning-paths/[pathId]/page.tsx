import type { Metadata } from 'next'
import { getLearningPathById, LEARNING_PATHS } from '@/lib/learning-paths/data'
import { buildPageMetadata, canonicalUrl, SITE_NAME, SITE_URL } from '@/lib/seo/site'
import PathDetailClient from './PathDetailClient'

export function generateStaticParams() {
  return LEARNING_PATHS.map((path) => ({ pathId: path.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pathId: string }>
}): Promise<Metadata> {
  const { pathId } = await params
  const path = getLearningPathById(pathId)

  if (!path) {
    return {
      title: 'Learning Path Not Found | CryptoViz',
      robots: { index: false, follow: false },
    }
  }

  return buildPageMetadata({
    path: `/learning-paths/${path.id}/`,
    title: `${path.title} — Learning Path | CryptoViz`,
    description: `${path.fullDescription} (${path.difficulty} • ${path.estimatedTime} • ${path.lessons.length} lessons).`,
  })
}

export default async function PathDetailPage({ params }: { params: Promise<{ pathId: string }> }) {
  const { pathId } = await params
  const path = getLearningPathById(pathId)

  const courseJsonLd = path
    ? {
        '@context': 'https://schema.org',
        '@type': 'Course',
        '@id': `${canonicalUrl(`/learning-paths/${path.id}/`)}#course`,
        url: canonicalUrl(`/learning-paths/${path.id}/`),
        name: path.title,
        description: path.fullDescription,
        educationalLevel: path.difficulty,
        numberOfCredits: path.lessons.length,
        provider: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: `${SITE_URL}/`,
        },
        offers: {
          '@type': 'Offer',
          category: 'Free',
          price: '0.00',
          priceCurrency: 'USD',
        },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          courseMode: 'online',
        },
      }
    : null

  return (
    <>
      {courseJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
        />
      )}
      <PathDetailClient params={params} />
    </>
  )
}
