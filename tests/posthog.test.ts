import assert from 'node:assert/strict'
import { test } from 'node:test'

test('article views use PostHog path counts and preserve the URL response', async () => {
  const previousKey = process.env.POST_HOG_API_KEY
  const previousFetch = globalThis.fetch
  process.env.POST_HOG_API_KEY = 'local-test-key'

  const article = 'https://giacomomaggiore.com/blog/example'
  const note = 'http://localhost:3000/notes/example'
  const events = [
    ...Array.from({ length: 75 }, () => ({ event: '$pageview', url: article })),
    ...Array.from({ length: 53 }, () => ({ event: '$pageview', url: `${article}?utm_source=test` })),
    ...Array.from({ length: 7 }, () => ({ event: '$pageview', url: `${article}/` })),
    ...Array.from({ length: 4 }, () => ({ event: '$pageview', url: 'https://giacomomaggiore.com/notes/example' })),
    { event: '$pageleave', url: article },
  ]
  let calls = 0
  globalThis.fetch = async (_input, init) => {
    calls++
    const { query } = JSON.parse(String(init?.body))
    assert.match(query.query, /SELECT properties\.\$pathname AS path, count\(\) AS views/)
    assert.match(query.query, /event = '\$pageview'/)
    assert.match(query.query, /GROUP BY path/)
    assert.doesNotMatch(query.query, /\$current_url/)
    const counts = new Map<string, number>()
    for (const event of events) {
      if (event.event !== '$pageview') continue
      const path = new URL(event.url).pathname
      counts.set(path, (counts.get(path) ?? 0) + 1)
    }
    return Response.json({ results: [...counts] })
  }

  try {
    const { POST } = await import('../app/api/posthog/route')
    const request = (urlToCheck: string) => new Request('http://localhost/api/posthog', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ urlToCheck }),
    })

    assert.deepEqual(await (await POST(request(article))).json(), { results: [[article, 128]] })
    assert.deepEqual(await (await POST(request(note))).json(), { results: [[note, 4]] })
    assert.deepEqual(await (await POST(request('https://giacomomaggiore.com/blog/missing'))).json(), { results: [] })
    assert.equal((await POST(request('https://other.example/blog/example'))).status, 400)
    assert.equal(calls, 1)
  } finally {
    if (previousKey === undefined) delete process.env.POST_HOG_API_KEY
    else process.env.POST_HOG_API_KEY = previousKey
    globalThis.fetch = previousFetch
  }
})
