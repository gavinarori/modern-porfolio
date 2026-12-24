"use client"

import { useState } from "react"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"

const KB = 12.5 // midpoint of the measured 12.3 to 12.7 KB
const DEFAULT_LIMIT = 4096
const number = new Intl.NumberFormat("en-GB")

const memory = (connections: number) => {
  const mb = (connections * KB) / 1000
  return mb < 1000 ? `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB` : `${(mb / 1000).toFixed(1)} GB`
}

export function ConnectionCost() {
  const [power, setPower] = useState(3.6)
  const raw = 10 ** power
  const step = 10 ** Math.max(0, Math.floor(power) - 1)
  const n = Math.round(raw / step) * step
  const over = n >= DEFAULT_LIMIT

  return (
    <Exhibit
      title="What would your server pay?"
      note="Goroutines follow the measured 4 + 2n. Memory uses the measured average of about 12.5 KB per connection. I tested up to 4,000 connections, so anything above that is the same line carried on, and it leaves out the kernel's own socket buffers."
    >
      <div className={styles.range}>
        <label htmlFor="connections">Open connections: {number.format(n)}</label>
        <input id="connections" type="range" min={2} max={6} step={0.01} value={power}
          aria-valuetext={`${number.format(n)} connections`} onChange={(e) => setPower(Number(e.target.value))} />
      </div>
      <dl className={styles.facts}>
        <div><dt>Goroutines</dt><dd>{number.format(4 + 2 * n)}</dd></div>
        <div><dt>Application memory</dt><dd>{memory(n)}</dd></div>
        <div><dt>File descriptors</dt><dd>{number.format(n)}+</dd></div>
      </dl>
      <p className={styles.verdict} data-tone={over ? "bad" : "good"}>
        {over
          ? "accept4: too many open files. My test machine refused connections past about 4,096, long before memory ran out."
          : "Fits under the file limit my test machine started with."}
      </p>
      <div className={styles.stack} aria-hidden>
        <span style={{ width: "64%", background: "var(--ink)", color: "var(--paper)" }}>Buffers</span>
        <span style={{ width: "32%", background: "var(--tint)" }}>Goroutines</span>
        <span style={{ width: "4%", background: "var(--dim)" }} />
      </div>
      <p className={styles.note} style={{ marginTop: 8 }}>
        Where one connection's 12.5 KB goes: about 8 KB of read and write buffers, up to 4 KB of goroutine stacks, and a little bookkeeping.
      </p>
    </Exhibit>
  )
}
