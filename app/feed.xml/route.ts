import { site } from "@/data/site"
import { getArticles } from "@/lib/articles"

export const dynamic = "force-static"

const escape = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function GET() {
  const items = getArticles()
    .map((a) => {
      const url = `${site.url}/blog/${a.slug}`
      return `<item><title>${escape(a.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(a.date).toUTCString()}</pubDate><description>${escape(a.hook)}</description></item>`
    })
    .join("")
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(site.name)}</title><link>${site.url}</link><atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/><description>${escape(site.description)}</description><language>en</language>${items}</channel></rss>`
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } })
}
