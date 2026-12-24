"use client"

import { useEffect, useState } from "react"
import styles from "./contents.module.css"

export function Contents({ headings, label = "In this article" }: { headings: { id: string; text: string }[]; label?: string }) {
  const [here, setHere] = useState("")

  useEffect(() => {
    const marks = headings.map((h) => document.getElementById(h.id)).filter((el) => el !== null)
    const update = () => {
      const passed = marks.filter((el) => el.getBoundingClientRect().top < 160)
      setHere(passed.at(-1)?.id ?? "")
    }
    update()
    addEventListener("scroll", update, { passive: true })
    return () => removeEventListener("scroll", update)
  }, [headings])

  const list = (
    <ul>
      {headings.map((h) => (
        <li key={h.id}><a href={`#${h.id}`} aria-current={here === h.id ? "location" : undefined}>{h.text}</a></li>
      ))}
    </ul>
  )

  // Always open beside the text on wide screens, folded away above it on narrow ones.
  return (
    <div className={styles.contents}>
      <nav aria-label={label} className={styles.wide}><p>{label}</p>{list}</nav>
      <details className={styles.narrow}><summary>{label}</summary><nav aria-label={label}>{list}</nav></details>
    </div>
  )
}
