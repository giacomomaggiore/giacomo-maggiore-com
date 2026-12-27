import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { articleMetadata } from 'lib/seo'
import { PRODUCTION_URL } from 'lib/site'
import { ArticlePage } from 'app/components/ArticlePage'
import { BLOG_LANGUAGES, getAllSlugs, getPost, type Lang } from 'app/blog/utils'

type Props = { params: { language: Lang; slug: string } }

export const dynamicParams = false

export function generateStaticParams() {
  return getAllSlugs().flatMap(slug => BLOG_LANGUAGES.filter(language => getPost(slug, language)).map(language => ({ language, slug })))
}

export function generateMetadata({ params }: Props): Metadata {
  const post = getPost(params.slug, params.language)
  return post ? articleMetadata(`/blog/${params.slug}`, post.metadata, post.content, post.lang) : {}
}

export default function BlogPage({ params }: Props) {
  const post = getPost(params.slug, params.language)
  if (!post) notFound()

  // Views are always counted on the production URL, also when running locally
  return <ArticlePage post={post} lang={post.lang} pageKey={`/blog/${params.slug}`} viewsUrl={`${PRODUCTION_URL}/blog/${params.slug}`} />
}
