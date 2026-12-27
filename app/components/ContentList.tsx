'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeRaw from 'rehype-raw'
import { getContentPreview } from 'lib/content-preview'

type Item = {
  slug: string
  formattedDate: string
  metadata: {
    title: string
    publishedAt: string
    }
  } & ({ content: string } | { preview: string })

type ContentListProps = {
  items: Item[]
  heading: string
  // URL prefix of each item page, e.g. "/blog"
  basePath: string
  searchId: string
  searchLabel: string
  placeholder: string
  searchUrl?: string
}

// Searchable list of posts or notes, shared by /blog and /notes
export function ContentList({ items, heading, basePath, searchId, searchLabel, placeholder, searchUrl }: ContentListProps) {
  const [query, setQuery] = useState('')
  const [searchData, setSearchData] = useState<{ url: string; contents: Record<string, string> }>()
  const [failedUrl, setFailedUrl] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const fullText = searchData?.url === searchUrl ? searchData?.contents : undefined
  const pendingUrl = normalizedQuery && !fullText ? searchUrl : undefined

  useEffect(() => {
    if (!pendingUrl) return

    const controller = new AbortController()
    setFailedUrl(undefined)
    async function load(url: string) {
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok) throw new Error(`Blog search returned ${response.status}`)
        const contents: Record<string, string> = await response.json()
        if (!controller.signal.aborted) setSearchData({ url, contents })
      } catch {
        if (!controller.signal.aborted) setFailedUrl(url)
      }
    }
    void load(pendingUrl)
    return () => controller.abort()
  }, [pendingUrl, attempt])

  const filteredItems = useMemo(() => {
    if (!normalizedQuery || pendingUrl) return items

    return items.filter((item) => {
      const content = 'content' in item ? item.content : fullText?.[item.slug]
      return `${item.metadata.title} ${content}`.toLocaleLowerCase().includes(normalizedQuery)
    })
  }, [items, normalizedQuery, pendingUrl, fullText])

  return (
    <div>
      <h1 className="sr-only">{heading}</h1>
      <label className="sr-only" htmlFor={searchId}>
        {searchLabel}
      </label>
      <input
        id={searchId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className="mb-12 w-full rounded border border-neutral-200 bg-transparent p-2 text-sm text-black placeholder:text-neutral-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-neutral-700 dark:text-white"
      />
      {pendingUrl && (failedUrl === pendingUrl ? (
        <p role="alert">
          Search is temporarily unavailable.{' '}
          <button type="button" className="underline" onClick={() => setAttempt(value => value + 1)}>Retry</button>
        </p>
      ) : <p className="sr-only" role="status">Loading search...</p>)}

      <div>
        {filteredItems.map((item) => (
          <article key={item.slug} className="border-b border-neutral-200 pt-5 pb-4 first:pt-0 dark:border-neutral-800">
            <div className="flex items-baseline justify-between gap-6">
              <Link
                href={`${basePath}/${item.slug}`}
                className="text-lg font-semibold tracking-tight text-black dark:text-white"
              >
                {item.metadata.title}
              </Link>
              <time className="shrink-0 text-base font-normal tracking-tight text-black dark:text-white">
                {item.formattedDate}
              </time>
            </div>
            <div
              className="mt-2 text-xs leading-4 text-neutral-500 dark:text-neutral-400"
              style={{
                display: '-webkit-box',
                WebkitBoxOrient: 'vertical',
                WebkitLineClamp: 2,
                overflow: 'hidden',
              }}
            >
              <ReactMarkdown
                rehypePlugins={[rehypeRaw]}
                components={{ p: ({ children }) => <>{children} </> }}
              >
                {'preview' in item ? item.preview : getContentPreview(item.content)}
              </ReactMarkdown>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
