import Link from "next/link"
import { site } from "@/data/site"
import { CopyEmail } from "./copy-email"
import styles from "./site-footer.module.css"

export function SiteFooter() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={`wrap ${styles.contact} settle`}>
        <h2>Let’s talk.</h2>
        <p className="lead">I’m open to engineering roles, and to projects through Sitecraft. I read every message myself.</p>
        <div className={styles.actions}>
          <a className="button" href={`mailto:${site.email}`}>{site.email}</a>
          <CopyEmail email={site.email} />
        </div>
      </div>
      <div className={`wrap ${styles.base}`}>
        <p>{site.name}. Nairobi, Kenya, working remotely worldwide.</p>
        <ul>
          {site.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>)}
          <li><Link href="/docs">API docs</Link></li>
          <li><a href="/feed.xml">RSS</a></li>
        </ul>
      </div>
    </footer>
  )
}
