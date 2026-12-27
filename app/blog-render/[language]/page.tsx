import { ContentList } from 'app/components/ContentList'
import { getContentPreview } from 'lib/content-preview'
import { formatDate } from 'lib/dates'
import { BLOG_LANGUAGES, getBlogPostsByLang, type Lang } from 'app/blog/utils'
import { pageMetadata } from 'lib/seo'

export const metadata = pageMetadata('/blog', 'Blog', 'Thoughts on coding, finance, and life — On spending money; On Spending Time; Surviving in a non-ergodic world.')

export const dynamicParams = false

export function generateStaticParams() {
  return BLOG_LANGUAGES.map(language => ({ language }))
}

export default function Page({ params }: { params: { language: Lang } }) {
  const posts = getBlogPostsByLang(params.language).map(({ slug, metadata, content }) => ({
    slug,
    metadata: { title: metadata.title, publishedAt: metadata.publishedAt },
    formattedDate: formatDate(metadata.publishedAt),
    preview: getContentPreview(content),
  }))

  return (
    <section>
      <ContentList
        heading="Blog"
        items={posts}
        searchUrl={`/api/blog-search/${params.language}`}
        basePath="/blog"
        searchId="blog-search"
        searchLabel="Search journal entries"
        placeholder="Search blog posts..."
      />
    </section>
  )
}
