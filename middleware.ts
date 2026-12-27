import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone()
  const preference = req.cookies.get('lang')
  const listing = url.pathname === '/blog' || url.pathname === '/blog/'
  const language = (listing ? preference?.value === 'it' : preference?.value.toLowerCase().startsWith('it')) ? 'it' : 'en'
  url.pathname = `/blog-render/${language}${url.pathname.slice('/blog'.length)}`
  const res = NextResponse.rewrite(url)

  // Keep the first response in English and remember the browser preference for later visits.
  if (!preference) {
    const preferred = req.headers.get('accept-language')?.split(',')[0]?.split('-')[0]
    res.cookies.set('lang', preferred === 'it' ? 'it' : 'en')
  }
  return res
}

export const config = {
  matcher: ['/blog/:path*']
}
