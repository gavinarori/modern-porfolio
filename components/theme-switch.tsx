"use client"

import { currentTheme, setTheme } from "@/lib/theme"
import styles from "./theme-switch.module.css"

export function ThemeSwitch() {
  return (
    <button
      type="button"
      className={styles.switch}
      aria-label="Switch between light and dark"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        setTheme(currentTheme() === "dark" ? "light" : "dark", { x: box.x + box.width / 2, y: box.y + box.height / 2 })
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
        <mask id="moon"><path d="M0 0h24v24H0z" fill="#fff" /><circle className={styles.bite} cx="12" cy="12" r="6" fill="#000" /></mask>
        <circle className={styles.disc} cx="12" cy="12" r="5" fill="currentColor" mask="url(#moon)" />
        <path className={styles.rays} d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    </button>
  )
}
