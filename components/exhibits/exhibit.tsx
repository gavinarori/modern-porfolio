import type { ReactNode } from "react"
import styles from "./exhibits.module.css"

/** The frame every interactive figure sits in. */
export function Exhibit({ title, children, note }: { title: string; children: ReactNode; note?: ReactNode }) {
  return (
    <figure className={styles.exhibit} data-exhibit="">
      <figcaption className={styles.title}>{title}</figcaption>
      {children}
      {note && <p className={styles.note}>{note}</p>}
    </figure>
  )
}
