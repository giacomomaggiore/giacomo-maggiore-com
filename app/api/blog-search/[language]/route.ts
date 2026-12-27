import { BLOG_LANGUAGES, getBlogPostsByLang, type Lang } from 'app/blog/utils'

export const dynamicParams = false

export function generateStaticParams() {
  return BLOG_LANGUAGES.map(language => ({ language }))
}

export function GET(_request: Request, { params }: { params: { language: Lang } }) {
  return Response.json(Object.fromEntries(getBlogPostsByLang(params.language).map(({ slug, content }) => [slug, content])))
}
