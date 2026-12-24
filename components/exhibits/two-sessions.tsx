"use client"

import { useState } from "react"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

type State = { protocol: number | null; cache: number | null; turns: number; opened: number; said: string }
const start: State = { protocol: 1, cache: 2, turns: 2, opened: 1, said: "One conversation is open. Restart the server and see what’s left of it." }

export function TwoSessions() {
  const [s, setS] = useState(start)

  const send = () => {
    const steps: string[] = []
    let { protocol, cache, turns, opened } = s
    if (protocol === null) {
      protocol = ++opened
      steps.push("The client reconnects and shakes hands again.")
    }
    if (cache === null) {
      cache = turns
      steps.push(`The cache misses, so the session is rebuilt from ${turns} saved turns.`)
    }
    turns += 2
    cache = turns
    steps.push(steps.length ? "Then the conversation carries on as if nothing happened." : "One question, one answer. Two more turns saved.")
    setS({ protocol, cache, turns, opened, said: steps.join(" ") })
  }

  const store = (name: string, where: string, value: string, empty: boolean, stamp: string | number) => (
    <div className={sims.store} data-empty={empty || undefined}>
      <p className={sims.label}>{name}</p>
      <p key={stamp} className={sims.value}>{value}</p>
      <p className={sims.where}>{where}</p>
    </div>
  )

  return (
    <Exhibit title="Restart the server. What survives?" note="In the demo server the two stores on the right are in-memory maps standing in for Redis and Postgres. This shows how they behave once they’re real.">
      <div className={sims.stores}>
        {store("Protocol session", "In the server process", s.protocol === null ? "Gone" : `Open, no. ${s.protocol}`, s.protocol === null, `p${s.protocol}`)}
        {store("Session cache", "In Redis", s.cache === null ? "Expired" : `${s.cache} turns`, s.cache === null, `c${s.cache}`)}
        {store("Full history", "In Postgres", `${s.turns} turns`, false, `h${s.turns}`)}
      </div>
      <p className={styles.verdict} aria-live="polite">{s.said}</p>
      <div className={styles.row}>
        <button type="button" className="button" onClick={send}>Send a message</button>
        <button type="button" className="button soft" disabled={s.protocol === null} onClick={() => setS({ ...s, protocol: null, said: "The connection is gone. The conversation isn’t, because it was never in there." })}>Restart the server</button>
        <button type="button" className="button soft" disabled={s.cache === null} onClick={() => setS({ ...s, cache: null, said: "The fast copy has expired. The full history is still there." })}>Expire the cache</button>
      </div>
    </Exhibit>
  )
}
