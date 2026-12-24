"use client"

import type { ReactNode } from "react"
import { openSearch } from "./search"

export function OpenSearch({ className, label, children }: { className?: string; label?: string; children: ReactNode }) {
  return <button type="button" className={className} aria-label={label} title={label} onClick={openSearch}>{children}</button>
}
