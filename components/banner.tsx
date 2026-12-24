import { ViewTransition } from "react"
import { formatDate, type Article } from "@/lib/articles"
import styles from "./banner.module.css"
import { CoverArt } from "./cover"

/** The cover, laid open across the top of the article. */
export function Banner({ article }: { article: Article }) {
  const { cover } = article
  return (
    <ViewTransition name={`cover-${article.slug}`} share="cover" default="none">
      <header className={styles.banner} style={{ background: cover.ground, color: cover.light }}>
        <div className={styles.words}>
          <h1>{article.title}</h1>
          <div>
            <p>{article.description}</p>
            <p className={styles.meta}><time dateTime={article.date}>{formatDate(article.date)}</time>, {article.minutes} min read</p>
          </div>
        </div>
        <CoverArt cover={cover} className={styles.art} />
      </header>
    </ViewTransition>
  )
}
