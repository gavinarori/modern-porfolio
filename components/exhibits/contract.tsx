"use client"

import { useState } from "react"
import { deliver, type Change } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const changes: { id: Change; label: string }[] = [
  { id: "none", label: "changes nothing" },
  { id: "rename", label: "renames price to amount" },
  { id: "drop", label: "forgets userId" },
]

function Fields({ of }: { of: Record<string, unknown> }) {
  return <dl className={sims.fields}>{Object.entries(of).map(([k, v]) => <div key={k} data-null={v === null || undefined}><dt>{k}</dt><dd>{v === null ? "null" : String(v)}</dd></div>)}</dl>
}

export function Contract() {
  const [format, setFormat] = useState<"json" | "thrift">("json")
  const [change, setChange] = useState<Change>("rename")
  const { sent, got, stopped } = deliver(format, change)
  const quiet = !stopped && change !== "none"

  return (
    <Exhibit title="Change one field. Who finds out?" note="A cut-down version of the Event above, with three fields. The same change goes through both formats.">
      <fieldset className={styles.choice}>
        <legend>A developer on the producer</legend>
        {changes.map((c) => <label key={c.id} className={styles.check}><input type="radio" name="change" checked={change === c.id} onChange={() => setChange(c.id)} />{c.label}</label>)}
      </fieldset>
      <fieldset className={styles.choice}>
        <legend>Events are sent as</legend>
        <label className={styles.check}><input type="radio" name="format" checked={format === "json"} onChange={() => setFormat("json")} />JSON</label>
        <label className={styles.check}><input type="radio" name="format" checked={format === "thrift"} onChange={() => setFormat("thrift")} />Thrift</label>
      </fieldset>
      <div className={sims.pair}>
        <div><p className={sims.label}>Python producer sends</p><Fields of={sent} /></div>
        <div data-stopped={stopped ? "" : undefined}><p className={sims.label}>{stopped ? "Nothing arrives" : "Scala consumer reads"}</p>{got ? <Fields of={got} /> : <p className={sims.stop}>{stopped}</p>}</div>
      </div>
      <p className={styles.verdict} data-tone={quiet ? "bad" : "good"} aria-live="polite">
        {change === "none" ? "Both sides agree." : quiet ? "No error anywhere. You find out when a report looks strange, or at 2am." : "Caught before a single event is sent, by the person who made the change."}
      </p>
    </Exhibit>
  )
}
