"use client"

import { useState } from "react"
import { asking, DATABASE, PER_SERVER, signing } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const number = new Intl.NumberFormat("en-GB")
const x = (n: number) => 20 + ((n - 1) / 49) * 640
const y = (v: number) => 250 - (v / 10_000) * 220

export function AskTheDatabase() {
  const [servers, setServers] = useState(12)
  const [up, setUp] = useState(true)
  const line = (f: (n: number) => number) => Array.from({ length: 50 }, (_, i) => `${i ? "L" : "M"}${x(i + 1).toFixed(1)} ${y(f(i + 1)).toFixed(1)}`).join("")
  const [a, b] = [asking(servers, up), signing(servers)]

  return (
    <Exhibit title="Add servers. See who keeps up." note={`The shape is the point, not the numbers. I picked ${PER_SERVER} codes a second for each server, and ${number.format(DATABASE)} checks a second for the database.`}>
      <div className={styles.range}>
        <label htmlFor="ask-servers">Servers: {servers}</label>
        <input id="ask-servers" type="range" min={1} max={50} value={servers} onChange={(e) => setServers(Number(e.target.value))} />
      </div>
      <svg viewBox="0 0 680 268" className={sims.stage} role="img" aria-label={`With ${servers} servers, asking a database gives ${a} codes a second and carrying an ID gives ${b}.`}>
        <path d="M20 250H660" stroke="var(--line)" strokeWidth="2" />
        <path d={`M${x(servers)} 20V250`} stroke="var(--line)" strokeWidth="2" strokeDasharray="4 6" />
        <path d={line(signing)} fill="none" stroke="var(--fill)" strokeWidth="5" strokeLinecap="round" />
        <path d={line((n) => asking(n, up))} fill="none" stroke={up ? "var(--mute)" : "var(--red)"} strokeWidth="5" strokeLinecap="round" />
        <circle cx={x(servers)} cy={y(b)} r="9" fill="var(--fill)" stroke="var(--wash)" strokeWidth="3" />
        <circle cx={x(servers)} cy={y(a)} r="9" fill={up ? "var(--mute)" : "var(--red)"} stroke="var(--wash)" strokeWidth="3" />
      </svg>
      <dl className={styles.facts}>
        <div><dt><i className={sims.key} style={{ background: up ? "var(--mute)" : "var(--red)" }} />Everyone asks the database</dt><dd>{number.format(a)}<small> a second</small></dd></div>
        <div><dt><i className={sims.key} style={{ background: "var(--fill)" }} />Every server signs its own</dt><dd>{number.format(b)}<small> a second</small></dd></div>
      </dl>
      <p className={styles.verdict} data-tone={up ? undefined : "bad"} aria-live="polite">
        {!up ? `One machine is down, and all ${servers} servers stop with it.` : servers * PER_SERVER > DATABASE ? "The database is full. Every server you add now just waits in the same queue." : "So far they’re level. Keep adding servers."}
      </p>
      <label className={styles.check}><input type="checkbox" checked={!up} onChange={(e) => setUp(!e.target.checked)} />Take the database down</label>
    </Exhibit>
  )
}
