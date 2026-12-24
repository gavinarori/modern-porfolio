"use client"

import { useState } from "react"
import { crash, freshCounter, issue, repeats, SAVE_EVERY, type Policy } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const policies: { id: Policy; label: string }[] = [
  { id: "memory", label: "Memory only" },
  { id: "resume", label: `Save every ${SAVE_EVERY}, start again from there` },
  { id: "skip", label: `Save every ${SAVE_EVERY}, then skip ${SAVE_EVERY} ahead` },
]

export function CrashCounter() {
  const [policy, setPolicy] = useState<Policy>("memory")
  const [counter, setCounter] = useState(() => issue(freshCounter, 14))
  const [breaks, setBreaks] = useState<number[]>([])
  const doubled = repeats(counter.issued)
  const reset = () => {
    setCounter(issue(freshCounter, 14))
    setBreaks([])
  }

  return (
    <Exhibit title="Crash the server" note="Each square is one counter value, in the order it was used. Saving to disk is the fix from the text. Skipping one whole interval after a crash is what makes it safe, because the server can’t know how far it got after its last save.">
      <fieldset className={styles.choice}>
        <legend>Where the counter lives</legend>
        {policies.map((p) => <label key={p.id} className={styles.check}><input type="radio" name="policy" checked={policy === p.id} onChange={() => { setPolicy(p.id); reset() }} />{p.label}</label>)}
      </fieldset>
      <ol className={sims.strip} aria-label="Counter values used">
        {counter.issued.map((n, i) => <li key={i} data-again={counter.issued.indexOf(n) < i || undefined} data-crash={breaks.includes(i) || undefined}>{n}</li>)}
      </ol>
      <p className={styles.verdict} data-tone={doubled ? "bad" : "good"} aria-live="polite">
        {doubled ? `${doubled} ${doubled === 1 ? "number" : "numbers"} used twice, so ${doubled === 1 ? "one link would now point" : `${doubled} links would now point`} somewhere else.` : breaks.length ? "Nothing used twice. A few numbers were skipped, and there are plenty left." : "Nothing has gone wrong yet."}
      </p>
      <div className={styles.row}>
        <button type="button" className="button" disabled={breaks.length >= 3} onClick={() => { setBreaks([...breaks, counter.issued.length]); setCounter(issue(crash(counter, policy), 6)) }}>Crash and restart it</button>
        <button type="button" className="button soft" disabled={counter.issued.length > 60} onClick={() => setCounter(issue(counter, 5))}>Make five more codes</button>
        <button type="button" className="button soft" onClick={reset}>Start over</button>
      </div>
    </Exhibit>
  )
}
