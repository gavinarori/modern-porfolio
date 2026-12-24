import Link from "next/link"
import { ViewTransition } from "react"
import type { Article } from "@/lib/articles"
import styles from "./books.module.css"
import { CoverArt } from "./cover"

/** Articles as books. Each one turns a little when you reach for it, and opens into its page. */
export function Books({ articles, level: Heading = "h3" }: { articles: Article[]; level?: "h2" | "h3" }) {
  return (
    <ul className={styles.shelf}>
      {articles.map((a) => (
        <li key={a.slug} className="settle">
          <Link href={`/blog/${a.slug}`} className={styles.book}>
            <span className={styles.body}>
              <ViewTransition name={`cover-${a.slug}`} share="cover" default="none">
                <span className={styles.front} style={{ background: a.cover.ground, color: a.cover.light }}>
                  <CoverArt cover={a.cover} className={styles.art} />
                  <Heading className={styles.title} data-long={a.shortTitle.length > 44 || undefined}>{a.shortTitle}</Heading>
                </span>
              </ViewTransition>
              <span className={styles.pages} aria-hidden />
              <span className={styles.back} style={{ background: a.cover.ground }} aria-hidden />
            </span>
          </Link>
          <p className={styles.hook}>{a.hook}</p>
          <p className={styles.meta}>{a.minutes} min read</p>
        </li>
      ))}
    </ul>
  )
}
