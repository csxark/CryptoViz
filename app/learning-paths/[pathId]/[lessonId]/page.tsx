import type { Metadata } from 'next'
import { getLessonById, LEARNING_PATHS } from '@/lib/learning-paths/data'
import { buildPageMetadata } from '@/lib/seo/site'
import LessonDetailClient from './LessonDetailClient'

export function generateStaticParams() {
  return LEARNING_PATHS.flatMap((path) =>
    path.lessons.map((lesson) => ({ pathId: path.id, lessonId: lesson.id })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pathId: string; lessonId: string }>
}): Promise<Metadata> {
  const { pathId, lessonId } = await params
  const match = getLessonById(pathId, lessonId)

  if (!match) {
    return {
      title: 'Lesson Not Found | CryptoViz',
      robots: { index: false, follow: false },
    }
  }

  return buildPageMetadata({
    path: `/learning-paths/${match.path.id}/${match.lesson.id}/`,
    title: `${match.lesson.title} | ${match.path.title} | CryptoViz`,
    description: `${match.lesson.description} Part of the ${match.path.title} learning path (${match.lesson.duration}).`,
    type: 'article',
  })
}

export default function LessonDetailPage({
  params,
}: {
  params: Promise<{ pathId: string; lessonId: string }>
}) {
  return <LessonDetailClient params={params} />
}
