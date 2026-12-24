import type { Metadata } from "next"
import Link from "next/link"
import { docs } from "@/data/docs"
import shared from "../pages.module.css"
import styles from "./docs.module.css"

export const metadata: Metadata = {
  title: "API docs",
  description: "Endpoint references, setup steps and code samples for Gavin Arori's job scheduler and ticketing backend.",
}

export default function Docs() {
  return (
    <div className={`wrap ${shared.after}`}>
      <header className={shared.top}>
        <h1>API docs</h1>
        <p className="lead">Every endpoint, with parameters, responses and samples in three languages. Both backends run on your own machine.</p>
      </header>
      <ul className={styles.cards}>
        {docs.map((d) => (
          <li key={d.slug}>
            <Link href={`/docs/${d.slug}`}>
              <h2>{d.name}</h2>
              <p>{d.tagline}. {d.groups.reduce((n, g) => n + g.endpoints.length, 0)} endpoints.</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
