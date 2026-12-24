import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Art } from "@/components/art"
import { ConnectionCost } from "@/components/exhibits/connection-cost"
import { RoutingBug } from "@/components/exhibits/routing-bug"
import { WatermarkTradeoff } from "@/components/exhibits/watermark-tradeoff"
import { SchedulerDemo } from "@/components/scheduler-demo"
import { system, systems } from "@/data/systems"
import shared from "../../pages.module.css"
import styles from "./system.module.css"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => systems.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = system((await params).slug)
  return s ? { title: s.name, description: s.line } : {}
}

const exhibits = { connections: ConnectionCost, routing: RoutingBug, watermark: WatermarkTradeoff }

export default async function SystemPage({ params }: Props) {
  const s = system((await params).slug)
  if (!s) notFound()
  const live = s.exhibit === "scheduler"
  const Exhibit = s.exhibit && s.exhibit !== "scheduler" ? exhibits[s.exhibit] : null
  const next = systems[(systems.indexOf(s) + 1) % systems.length]

  return (
    <>
      <header className={`wrap ${shared.top} ${shared.center}`}>
        <h1>{s.name}</h1>
        <p className="lead">{s.line}</p>
        {(s.links || s.article || s.source || s.docs) && (
          <p className="links">
            {s.links?.map((l, i) => <a key={l.url} href={l.url} className={i ? "link" : "button"} target="_blank" rel="noreferrer">{l.label}</a>)}
            {s.article && <Link href={`/blog/${s.article}`} className="link">Read the article</Link>}
            {s.source && <a href={s.source} className="link" target="_blank" rel="noreferrer">Source on GitHub</a>}
            {s.docs && <Link href={`/docs/${s.docs}`} className="link">API docs</Link>}
          </p>
        )}
      </header>

      <div className="wrap">
        <div className={live ? styles.demo : styles.art}>{live ? <SchedulerDemo log /> : <Art slug={s.slug} />}</div>
        {live && <p className={styles.note}>A simulation of the real rules: a 10-second lease, one claim per job, waits that double between tries, three tries at most. It runs at five times real speed and hands out one job at a time, where the real scheduler hands out up to twenty.</p>}
      </div>

      <div className={`wrap ${styles.body}`}>
        <section>
          <h2>The problem</h2>
          <p className={styles.problem}>{s.problem}</p>
        </section>
        <section>
          <h2>How it works</h2>
          <dl className={styles.how}>{s.how.map((h) => <div key={h.title}><dt>{h.title}</dt><dd>{h.text}</dd></div>)}</dl>
        </section>
        {Exhibit && <div className={styles.exhibit}><Exhibit /></div>}
        <section>
          <h2>What I checked</h2>
          <ul className={styles.points}>{s.checked.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>
        <section>
          <h2>What it gives up</h2>
          <ul className={styles.points}>{s.givesUp.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>
        <section>
          <h2>Built with</h2>
          <p className={styles.stack}>{s.stack.join(", ")}</p>
        </section>
      </div>

      <nav className={`wrap ${styles.next}`} aria-label="Next project">
        <Link href={`/work/${next.slug}`}><span>Next</span><strong>{next.name}</strong></Link>
      </nav>
    </>
  )
}
