import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Banner } from "@/components/banner"
import { Books } from "@/components/books"
import { Portrait } from "@/components/portrait"
import { Reader } from "@/components/reader/reader"
import { Share } from "@/components/share"
import { site } from "@/data/site"
import { systems } from "@/data/systems"
import { getArticle, getArticles } from "@/lib/articles"
import { renderMdx } from "@/lib/mdx"
import styles from "./article.module.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getArticle((await params).slug)
  if (!a) return {}
  return {
    title: a.title,
    description: a.description,
    keywords: a.tags,
    alternates: { canonical: `/blog/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.hook, publishedTime: a.date, authors: [site.name], url: `/blog/${a.slug}` },
    twitter: { card: "summary_large_image", title: a.title, description: a.hook },
  }
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug)
  if (!article) notFound()
  const content = await renderMdx(article.source)
  const built = systems.find((s) => s.article === article.slug)
  const url = `${site.url}/blog/${article.slug}`
  const data = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    url,
    author: { "@type": "Person", name: site.name, url: site.url },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      <article>
        <Banner article={article} />
        <Reader
          slug={article.slug}
          minutes={article.minutes}
          headings={article.headings}
          end={
            <footer className={styles.end}>
              <Portrait className={styles.face} sizes="72px" />
              <div>
                <p><strong>Gavin Arori</strong> designs interfaces and builds the systems underneath them. He’s the founder of Sitecraft.</p>
                <p className="links">
                  <a className="link" href={`mailto:${site.email}?subject=${encodeURIComponent(`About “${article.shortTitle}”`)}`}>Email me about this</a>
                  {built && <Link className="link" href={`/work/${built.slug}`}>See the {built.name === "MCP server" ? built.name : built.name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}</Link>}
                </p>
                <Share title={article.title} url={url} />
              </div>
            </footer>
          }
        >
          {content}
        </Reader>
      </article>
      <section className="wash chapter" aria-labelledby="more">
        <div className="wrap">
          <h2 id="more" className={styles.next}>Read next</h2>
          <Books articles={getArticles().filter((a) => a.slug !== article.slug).slice(0, 3)} />
        </div>
      </section>
    </>
  )
}
