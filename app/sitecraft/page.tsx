import type { Metadata } from "next"
import Image from "next/image"
import { Feel } from "@/components/feel"
import { site } from "@/data/site"
import { parts, templates } from "@/data/sitecraft"
import shared from "../pages.module.css"
import styles from "./sitecraft.module.css"

export const metadata: Metadata = {
  title: "Sitecraft",
  description: "The studio and component library founded by Gavin Arori: 46 components, seven website templates, a theme studio and a motion system.",
}

export default function Sitecraft() {
  return (
    <div className="dark bleed">
      <header className={`wrap ${shared.top} ${shared.center}`}>
        <h1>Sitecraft</h1>
        <p className="lead">I founded Sitecraft in 2023, while I was still a student. It’s where I design, build and sell components and complete websites.</p>
        <p className="links"><a href={site.sitecraft} className="button" target="_blank" rel="noreferrer">Visit Sitecraft</a></p>
      </header>

      <div className={`wrap ${styles.hero}`}>
        <Image src="/sitecraft/sepia-room.webp" alt="Sepia, a Sitecraft template: a glowing table lamp behind the words Light for every room" width={2200} height={1248} priority sizes="(max-width: 1300px) 92vw, 1240px" />
      </div>

      <section className="wrap chapter" aria-labelledby="templates">
        <div className={styles.head}>
          <h2 id="templates">Whole websites, each with its own mood.</h2>
          <p className="lead">Seven templates in Next.js and Tailwind CSS. None of them looks like another.</p>
        </div>
        <ul className={styles.grid}>
          {templates.map((t, i) => (
            <li key={t.name} data-wide={i === 0 || i === 3 || i === 6 || undefined}>
              <a href={t.url} target="_blank" rel="noreferrer">
                <span className={styles.shot}><Image src={t.image} alt={`${t.name} template`} fill sizes="(max-width: 860px) 92vw, 1240px" /></span>
                <span className={styles.caption}><strong>{t.name}.</strong> {t.line}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${styles.feel}`} aria-labelledby="motion">
        <div className={styles.middle}>
          <h2 id="motion">Five numbers decide how it feels.</h2>
          <p className="lead">Ease, duration, stagger, distance and blur. Every component moves by the same five, so a whole page can change mood at once.</p>
        </div>
        <Feel />
      </section>

      <section className="wrap chapter" aria-labelledby="inside">
        <h2 id="inside" className={styles.narrow}>What’s inside.</h2>
        <dl className={styles.parts}>
          {parts.map((p) => (
            <div key={p.name}>
              <dt>{p.name}</dt>
              <dd>{p.text} <a className="link inline" href={p.url} target="_blank" rel="noreferrer">Open<span className="hidden"> {p.name}</span></a></dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`wrap ${styles.under}`} aria-labelledby="under">
        <h2 id="under">And under the surface.</h2>
        <p>
          The shop is engineered with the same care. When a payment comes in, the server checks that the amount covers the price
          before it unlocks anything. Downloads use signed links that expire and have a limit, and a refund switches them off.
        </p>
      </section>
    </div>
  )
}
