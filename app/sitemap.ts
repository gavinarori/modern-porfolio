import type { MetadataRoute } from "next"
import { docs } from "@/data/docs"
import { site } from "@/data/site"
import { systems } from "@/data/systems"
import { getArticles } from "@/lib/articles"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/sitecraft", "/blog", "/docs", "/about", ...systems.map((s) => `/work/${s.slug}`), ...docs.map((d) => `/docs/${d.slug}`)]
  return [
    ...pages.map((p) => ({ url: site.url + p })),
    ...getArticles().map((a) => ({ url: `${site.url}/blog/${a.slug}`, lastModified: a.date })),
  ]
}
