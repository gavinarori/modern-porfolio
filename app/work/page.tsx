import type { Metadata } from "next"
import Link from "next/link"
import { WorkTiles } from "@/components/work-tiles"
import { interfaces } from "@/data/interfaces"
import shared from "../pages.module.css"
import styles from "./work.module.css"

export const metadata: Metadata = {
  title: "Work",
  description: "Backend systems and interfaces by Gavin Arori, with what was measured and what each one gives up.",
}

export default function Work() {
  return (
    <div className="wash bleed">
      <header className={`wrap ${shared.top}`}>
        <h1>Work</h1>
        <p className="lead">Six systems, with what I measured and what each one gives up. For websites and components, see <Link href="/sitecraft" className="link inline">Sitecraft</Link>.</p>
      </header>
      <div className="wrap"><WorkTiles level="h2" /></div>
      <section className={`wrap ${styles.more} ${shared.after}`} aria-labelledby="interfaces">
        <h2 id="interfaces">More interfaces</h2>
        <ul>
          {interfaces.map((p) => (
            <li key={p.name}>
              <h3><a href={p.live} target="_blank" rel="noreferrer">{p.name}</a></h3>
              <p>{p.line}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
