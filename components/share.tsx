"use client"

import { useState } from "react"
import styles from "./share.module.css"

export function Share({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no")
  const q = encodeURIComponent

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied("yes")
    } catch {
      setCopied("failed")
    }
    setTimeout(() => setCopied("no"), 2500)
  }

  return (
    <div className={styles.share}>
      <a className="button soft" target="_blank" rel="noreferrer" href={`https://x.com/intent/post?text=${q(title)}&url=${q(url)}`}>Share on X</a>
      <a className="button soft" target="_blank" rel="noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`}>Share on LinkedIn</a>
      <button type="button" className="button soft" onClick={copy}>
        <span aria-live="polite">{copied === "yes" ? "Link copied" : copied === "failed" ? "Copy it from the address bar" : "Copy link"}</span>
      </button>
    </div>
  )
}
