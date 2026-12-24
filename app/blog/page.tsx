import type { Metadata } from "next"
import { Books } from "@/components/books"
import { Elsewhere } from "@/components/elsewhere"
import { Icon } from "@/components/reader/icons"
import { OpenSearch } from "@/components/search/open-search"
import { getArticles } from "@/lib/articles"
import shared from "../pages.module.css"
import styles from "./blog.module.css"

export const metadata: Metadata = {
  title: "Writing",
  description: "System design articles by Gavin Arori, each about something he built, ran and measured first.",
}

export default function Blog() {
  return (
    <div className={`wrap ${shared.after}`}>
      <header className={shared.top}>
        <h1>Writing</h1>
        <p className="lead">I build it, run it and measure it before I write about it. Every article has simulations you can take apart.</p>
        <OpenSearch className={styles.search}><Icon name="search" /><span>Search every article</span><kbd>Ctrl K</kbd></OpenSearch>
      </header>
      <Books articles={getArticles()} level="h2" />
      <Elsewhere />
    </div>
  )
}
