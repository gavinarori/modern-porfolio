"use client"

import { useMemo, useState } from "react"
import { rng } from "@/lib/random"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"

const EVENTS = 200

/** How late each event arrives, in seconds. Most are quick, a few straggle. */
function lateness() {
  const r = rng(23)
  return Array.from({ length: EVENTS }, () => -Math.log(1 - r()) * (r() < 0.12 ? 22 : 2.4)).sort((a, b) => a - b)
}

export function WatermarkTradeoff() {
  const late = useMemo(lateness, [])
  const [wait, setWait] = useState(5)
  const counted = late.filter((s) => s <= wait).length
  const missed = EVENTS - counted
  const columns = 40

  return (
    <Exhibit
      title="How long should the live number wait?"
      note="200 made-up events from one window, placed by how late they arrive. The streaming job counts what turns up before it closes the window. The nightly job reads all of them."
    >
      <div className={styles.range}>
        <label htmlFor="watermark">Wait for stragglers: {wait} {wait === 1 ? "second" : "seconds"}</label>
        <input id="watermark" type="range" min={0} max={40} step={1} value={wait}
          aria-valuetext={`${wait} seconds`} onChange={(e) => setWait(Number(e.target.value))} />
      </div>
      <svg className={styles.timeline} viewBox="0 0 800 210" role="img" aria-label={`${counted} events arrive in time and ${missed} arrive after the window closes.`}>
        {Array.from({ length: columns }, (_, c) => {
          const here = late.filter((s) => (c === columns - 1 ? s >= c : s >= c && s < c + 1)).length
          return Array.from({ length: Math.min(here, 60) }, (_, k) => (
            <rect key={`${c}-${k}`} x={c * 20 + 2} y={196 - k * 3.1} width={16} height={2.4} fill={c < wait ? "var(--blue)" : "var(--dim)"} />
          ))
        })}
        <path d="M0 201H800" stroke="var(--ink)" strokeWidth="2" />
        <path d={`M${wait * 20} 0V209`} stroke="var(--ink)" strokeWidth="2.5" />
      </svg>
      <dl className={styles.facts}>
        <div><dt>Live count</dt><dd>{counted}</dd></div>
        <div><dt>Nightly count</dt><dd>{EVENTS}</dd></div>
        <div><dt>Missed for now</dt><dd>{missed}</dd></div>
      </dl>
    </Exhibit>
  )
}
