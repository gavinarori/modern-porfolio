"use client"

import { useState } from "react"
import { SERVERS } from "@/lib/short-codes"
import { bits, compose } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

export function TwoNumbers() {
  const [ids, setIds] = useState([7, 12])
  const [counts, setCounts] = useState([5, 5])
  const numbers = ids.map((id, i) => compose(id, counts[i]))
  const same = numbers[0] === numbers[1]
  const set = (list: number[], i: number, v: number) => list.map((o, k) => (k === i ? v : o))

  return (
    <Exhibit title="Try to make them clash" note="The last six bits hold the server’s ID, which is room for 64 servers. Everything before them is that server’s private counter.">
      {ids.map((id, i) => (
        <div key={i} className={sims.machine}>
          <div className={sims.dials}>
            <label>Server <input type="number" min={0} max={SERVERS - 1} value={id} onChange={(e) => setIds(set(ids, i, Math.min(SERVERS - 1, Math.max(0, Math.round(Number(e.target.value))))))} /></label>
            <label>Counter <input type="number" min={0} max={1023} value={counts[i]} onChange={(e) => setCounts(set(counts, i, Math.min(1023, Math.max(0, Math.round(Number(e.target.value))))))} /></label>
            <output>makes {numbers[i]}</output>
          </div>
          <div className={sims.bits} role="img" aria-label={`In binary: counter ${bits(counts[i], 10)}, server ${bits(id, 6)}`}>
            {[...bits(counts[i], 10)].map((b, k) => <span key={k} aria-hidden>{b}</span>)}
            {[...bits(id, 6)].map((b, k) => <span key={`s${k}`} data-id="" aria-hidden>{b}</span>)}
          </div>
        </div>
      ))}
      <p className={styles.verdict} data-tone={same ? "bad" : "good"} aria-live="polite">
        {same
          ? "They clash, because you gave two servers the same ID. That’s the one mistake this design can’t survive, so IDs are handed out once, at deploy."
          : ids[0] === ids[1]
            ? "Two servers with the same ID. Now match the counters too."
            : `The blue bits differ, so these can never be equal. No counter you type will change that.`}
      </p>
    </Exhibit>
  )
}
