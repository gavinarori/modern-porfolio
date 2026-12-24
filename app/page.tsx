import Link from "next/link"
import { Books } from "@/components/books"
import { Feel } from "@/components/feel"
import { Gallery } from "@/components/gallery"
import { Layers } from "@/components/layers/layers"
import { Portrait } from "@/components/portrait"
import { WorkTiles } from "@/components/work-tiles"
import { jobs } from "@/data/career"
import { layers } from "@/data/layers"
import { site } from "@/data/site"
import { templates } from "@/data/sitecraft"
import { getArticles } from "@/lib/articles"
import styles from "./home.module.css"

export default function Home() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: "Software Engineer",
    url: site.url,
    image: `${site.url}/portrait.jpg`,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
    sameAs: site.links.map((l) => l.url),
    founder: { "@type": "Organization", name: "Sitecraft", url: site.sitecraft },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />

      <Layers layers={layers}>
        <h1 style={{ maxWidth: "11.5em" }}>What you see, and what holds it up.</h1>
        <p className="lead" style={{ maxWidth: "31em", marginTop: 20 }}>
          I’m Gavin Arori, a software engineer in Nairobi and the founder of Sitecraft. I design the interface and build the system underneath it.
        </p>
      </Layers>

      <section className="dark chapter" aria-labelledby="sitecraft">
        <div className={`wrap ${styles.center}`}>
          <h2 id="sitecraft">Sitecraft</h2>
          <p className="lead">The studio I founded in 2023. Components, complete websites and motion, made for people who care about the details.</p>
          <p className="links">
            <Link href="/sitecraft" className="button">Look inside</Link>
            <a href={site.sitecraft} className="link" target="_blank" rel="noreferrer">Visit the site</a>
          </p>
        </div>
        <div className={styles.gallery}><Gallery slides={templates} label="Sitecraft templates" /></div>
        <div className={`wrap ${styles.feel} settle`}>
          <h3>Five numbers decide how it feels.</h3>
          <p className="lead">Every Sitecraft component moves by the same five values. Change them, and the same screen has a different mood.</p>
          <Feel />
        </div>
      </section>

      <section className="chapter wash" aria-labelledby="work">
        <div className="wrap">
          <div className={`${styles.head} settle`}>
            <h2 id="work">Built, then pushed until something gave.</h2>
            <p className="lead">I’d rather measure a system than argue about it. Here’s my job scheduler, simulated in your browser. Go ahead, crash it.</p>
          </div>
          <WorkTiles show={["job-scheduler", "websocket-gateway", "ticketing", "mcp-server", "herd"]} />
          <p className={styles.more}><Link href="/work" className="link">All work</Link></p>
        </div>
      </section>

      <section className="chapter" aria-labelledby="writing">
        <div className="wrap">
          <div className={`${styles.head} settle`}>
            <h2 id="writing">Then I write down what I learned.</h2>
            <p className="lead">System design, from things I built and ran first. Every article has simulations you can take apart.</p>
          </div>
          <Books articles={getArticles().slice(0, 4)} />
          <p className={styles.more}><Link href="/blog" className="link">All writing</Link></p>
        </div>
      </section>

      <section className={`wrap ${styles.about}`} style={{ paddingBottom: "var(--chapter)" }} aria-labelledby="about">
        <Portrait className={`${styles.photo} drift`} sizes="(max-width: 860px) 90vw, 500px" />
        <div>
          <h2 id="about">I taught myself to build before I understood why it worked.</h2>
          <p className="lead">I’ve spent the years since closing that gap, one shipped project at a time. It started with the frontend and kept going down.</p>
          <ul className={styles.jobs}>
            {jobs.map((j) => <li key={j.company}><strong>{j.company}</strong><span>{j.dates}</span><span>{j.role}</span></li>)}
          </ul>
          <p className={styles.more}><Link href="/about" className="link">More about me</Link></p>
        </div>
      </section>
    </>
  )
}
