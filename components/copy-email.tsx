"use client"

import { useState } from "react"

export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle")
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setState("done")
    } catch {
      setState("failed")
    }
    setTimeout(() => setState("idle"), 2200)
  }
  return (
    <button type="button" className="button soft" onClick={copy}>
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? email : "Copy address"}</span>
    </button>
  )
}
