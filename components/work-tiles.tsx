import Link from "next/link"
import { systems, type SystemSlug } from "@/data/systems"
import { Art } from "./art"
import { SchedulerDemo } from "./scheduler-demo"
import styles from "./work-tiles.module.css"

/** The first tile runs live. The rest are drawings that lead to a case study. */
export function WorkTiles({ show, level: Heading = "h3" }: { show?: SystemSlug[]; level?: "h2" | "h3" }) {
  return (
    <ul className={styles.tiles}>
      {systems.filter((s) => !show || show.includes(s.slug)).map((s) => {
        const live = s.slug === "job-scheduler"
        return (
          <li key={s.slug} className={`${live ? styles.live : styles.tile} settle`}>
            <div className={styles.words}>
              <Heading className={styles.name}><Link href={`/work/${s.slug}`}>{s.name}</Link></Heading>
              <p>{s.line}</p>
              {live && <p className="small mute">{s.stack.slice(0, 4).join(", ")}</p>}
              {!live && s.links && <a href={s.links[0].url} className={`link ${styles.site}`} target="_blank" rel="noreferrer">{s.links[0].label}</a>}
              {live && <Link href={`/work/${s.slug}`} className={`link ${styles.more}`}>How it works</Link>}
            </div>
            <div className={styles.art}>{live ? <SchedulerDemo /> : <Art slug={s.slug} />}</div>
          </li>
        )
      })}
    </ul>
  )
}
