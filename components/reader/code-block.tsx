"use client"

import { useRef, useState, type ComponentProps } from "react"
import styles from "./code-block.module.css"

/** A code block with a copy button. */
export function CodeBlock(props: ComponentProps<"pre">) {
  const pre = useRef<HTMLPreElement>(null)
  const [state, setState] = useState("Copy")
  return (
    <div className={styles.code}>
      <pre ref={pre} {...props} />
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(pre.current!.innerText.replace(/\n$/, ""))
            setState("Copied")
          } catch {
            setState("Select it to copy")
          }
          setTimeout(() => setState("Copy"), 1800)
        }}
      ><span aria-live="polite">{state}</span></button>
    </div>
  )
}
