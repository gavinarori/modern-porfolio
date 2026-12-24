"use client"

import { useState } from "react"
import styles from "./code-tabs.module.css"

export function CodeTabs({ samples, name }: { samples: { label: string; html: string }[]; name: string }) {
  const [open, setOpen] = useState(0)
  if (!samples.length) return null
  return (
    <div className={styles.tabs}>
      <div role="group" aria-label="Language">
        {samples.map((s, i) => (
          <button key={s.label} type="button" aria-pressed={i === open} aria-controls={`${name}-code`} onClick={() => setOpen(i)}>{s.label}</button>
        ))}
      </div>
      <div id={`${name}-code`} dangerouslySetInnerHTML={{ __html: samples[open].html }} />
    </div>
  )
}
