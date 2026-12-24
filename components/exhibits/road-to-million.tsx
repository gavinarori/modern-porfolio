"use client"

import { useState } from "react"
import { capacity, type Tuning } from "@/lib/sims"
import { Exhibit } from "./exhibit"
import styles from "./exhibits.module.css"
import sims from "./sims.module.css"

const number = new Intl.NumberFormat("en-GB")

export function RoadToMillion() {
  const [t, setT] = useState<Tuning>({ memory: 16, pooled: false, kernel: false, files: false })
  const { app, sockets, holds, stoppedBy } = capacity(t)
  const reached = holds >= 1_000_000
  const each = app + sockets

  return (
    <Exhibit title="Get one machine to a million" note="Starts from the measured 12.5 KB in the application and the low end of Linux’s 16 to 64 KB per direction. Tuned means pooled 1 KB buffers, and 4 KB each way in the kernel. It ignores CPU, the operating system’s own memory and the messages themselves, so treat it as a ceiling.">
      <div className={sims.million}>
        <p className={sims.big}>{number.format(holds)}</p>
        <div className={sims.track} aria-hidden><i style={{ width: `${Math.min(100, (holds / 1_000_000) * 100)}%` }} data-done={reached || undefined} /></div>
        <p className={styles.verdict} aria-live="polite">
          {reached ? "A million connections on one machine." : stoppedBy === "files" ? "The file limit stops you first. Memory hasn’t even started to matter." : `${t.memory} GB of memory runs out here.`}
        </p>
      </div>
      <div className={sims.options}>
        <label className={styles.check}><input type="checkbox" checked={t.files} onChange={(e) => setT({ ...t, files: e.target.checked })} />Raise the file limit</label>
        <label className={styles.check}><input type="checkbox" checked={t.pooled} onChange={(e) => setT({ ...t, pooled: e.target.checked })} />Pool and shrink the buffers</label>
        <label className={styles.check}><input type="checkbox" checked={t.kernel} onChange={(e) => setT({ ...t, kernel: e.target.checked })} />Shrink the kernel’s socket buffers</label>
      </div>
      <fieldset className={styles.choice}>
        <legend>Memory in the machine</legend>
        {[16, 32, 64].map((m) => <label key={m} className={styles.check}><input type="radio" name="machine" checked={t.memory === m} onChange={() => setT({ ...t, memory: m })} />{m} GB</label>)}
      </fieldset>
      <div className={sims.weights}>
        <p className={sims.label}>One connection weighs {each} KB</p>
        <div className={sims.weigh}>
          <span style={{ width: `${(app / 44.5) * 100}%` }}>App {app}</span>
          <span data-kernel="" style={{ width: `${(sockets / 44.5) * 100}%` }}>Kernel {sockets}</span>
        </div>
      </div>
    </Exhibit>
  )
}
