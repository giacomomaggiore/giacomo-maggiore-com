import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { NextRequest } from 'next/server'
import { GET } from 'app/api/blog-search/[language]/route'
import { middleware } from 'middleware'
import { getAllSlugs, getBlogPosts, getBlogPostsByLang, getPost } from './utils'

test('unfinished draft is excluded from the blog', () => {
  const slug = '22-how-to-value-job-position'
  assert.equal(getPost(slug, 'en'), null)
  assert.ok(!getAllSlugs().includes(slug))
  assert.ok(!getBlogPosts().some(post => post.slug.startsWith(slug)))
})

test('single-language articles are accessible regardless of cookie', () => {
  const post = getPost('13-vivo-in-una-bolla', 'en')
  assert.equal(post?.lang, 'it')
  assert.equal(post?.metadata.title, 'Vivo in una bolla?')
})

test('the same public URL rewrites to a separate static path for each language', () => {
  const url = 'https://example.com/blog/21-economy-ai-ubi?ref=blog'
  for (const language of ['en', 'it']) {
    const response = middleware(new NextRequest(url, { headers: { cookie: `lang=${language}` } }))
    assert.equal(response.headers.get('x-middleware-rewrite'), `https://example.com/blog-render/${language}/21-economy-ai-ubi?ref=blog`)
    assert.equal(response.headers.get('set-cookie'), null)
  }
})

test('a first visit keeps the English response and remembers the browser language', () => {
  const response = middleware(new NextRequest('https://example.com/blog', { headers: { 'accept-language': 'it-IT,it;q=0.9' } }))
  assert.equal(response.headers.get('x-middleware-rewrite'), 'https://example.com/blog-render/en')
  assert.match(response.headers.get('set-cookie') ?? '', /\blang=it\b/)
})

test('the search payload contains the complete published text for the requested language only', async () => {
  const slug = '21-economy-ai-ubi'
  const url = 'https://example.com/api/blog-search/it'
  const response = GET(new Request(url), { params: { language: 'it' } })
  const contents = await response.json()
  assert.equal(contents[slug], getPost(slug, 'it')?.content)
  assert.notEqual(contents[slug], getPost(slug, 'en')?.content)
  assert.deepEqual(Object.keys(contents).sort(), getBlogPostsByLang('it').map(post => post.slug).sort())
})
