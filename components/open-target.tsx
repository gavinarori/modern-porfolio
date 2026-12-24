"use client"

import { useEffect } from "react"

/** Opens the folded section a link points at. */
export function OpenTarget() {
  useEffect(() => {
    const open = () => {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
      if (!(el instanceof HTMLDetailsElement)) return
      el.open = true
      el.scrollIntoView()
    }
    open()
    addEventListener("hashchange", open)
    return () => removeEventListener("hashchange", open)
  }, [])
  return null
}
