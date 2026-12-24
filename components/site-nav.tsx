"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Icon } from "./reader/icons"
import { OpenSearch } from "./search/open-search"
import { ThemeSwitch } from "./theme-switch"
import styles from "./site-nav.module.css"

const pages = [
  ["/work", "Work"],
  ["/sitecraft", "Sitecraft"],
  ["/blog", "Writing"],
  ["/about", "About"],
] as const

export function SiteNav({ name }: { name: string }) {
  const path = usePathname()
  const menu = useRef<HTMLDivElement>(null)

  // Close the phone menu once a page has been chosen.
  useEffect(() => {
    if (menu.current?.matches(":popover-open")) menu.current.hidePopover()
  }, [path])

  // Match the section passing underneath.
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const chapters = document.querySelectorAll("main .dark")
    const update = () => setDark([...chapters].some((el) => {
      const { top, bottom } = el.getBoundingClientRect()
      return top <= 57 && bottom > 28
    }))
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [path])

  const links = pages.map(([href, label]) => (
    <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>
  ))

  return (
    <header className={`${styles.bar} ${dark ? "dark" : ""}`} style={{ viewTransitionName: "bar" }}>
      <div className={styles.inner}>
        <Link href="/" className={styles.name}>{name}</Link>
        <nav aria-label="Main" className={styles.links}>{links}</nav>
        <div className={styles.tools}>
          <OpenSearch className={styles.search} label="Search"><Icon name="search" size={20} /></OpenSearch>
          <ThemeSwitch />
        </div>
        <a href="#contact" className={styles.contact}>Contact</a>
        <button type="button" className={styles.toggle} popoverTarget="menu" aria-label="Menu">
          <span /><span />
        </button>
      </div>
      <div ref={menu} id="menu" popover="auto" className={styles.menu}>
        <nav aria-label="Menu">{links}<a href="#contact" onClick={() => menu.current?.hidePopover()}>Contact</a></nav>
      </div>
    </header>
  )
}
