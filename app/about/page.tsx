import type { Metadata } from "next"
import Link from "next/link"
import { Portrait } from "@/components/portrait"
import { education, jobs, skills } from "@/data/career"
import { system } from "@/data/systems"
import styles from "./about.module.css"

export const metadata: Metadata = {
  title: "About",
  description: "Gavin Arori's story, experience, education, and every skill next to the place he used it.",
}

export default function About() {
  return (
    <div className="wrap">
      <section className={styles.intro}>
        <div>
          <h1>I kept following the work down.</h1>
          <div className={styles.story}>
            <p>I was studying telecommunication and information engineering when I started on the frontend. By 2023 I had shipped Sitecraft, and learned that I could take an idea from nothing to something people use.</p>
            <p>Each job after that took me one layer deeper. A freelancer marketplace taught me performance. Full-stack work taught me schemas. A healthcare product taught me that access control is the job, not the polish.</p>
            <p>Now I work at both ends. I still design interfaces, and I build what runs underneath: schedulers, queues and backends that many customers share. I like to build a thing, load it until something gives, and publish what I find.</p>
          </div>
        </div>
        <Portrait className={styles.photo} sizes="(max-width: 860px) 90vw, 480px" priority />
      </section>

      <section className={styles.part} aria-labelledby="experience">
        <h2 id="experience">Experience</h2>
        <ol className={styles.jobs}>
          <li>
            <p>2023 to now</p>
            <div><h3>Sitecraft</h3><p className="mute">Founder. Studio and component library</p><ul><li>I design, build and run all of it: 46 components, seven website templates, a theme studio and a motion system. <Link href="/sitecraft" className="link inline">See Sitecraft</Link></li></ul></div>
          </li>
          {jobs.map((j) => (
            <li key={j.company}>
              <p>{j.dates}</p>
              <div>
                <h3>{j.company}</h3>
                <p className="mute">{j.role}. {j.what}</p>
                <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.part} aria-labelledby="skills">
        <div><h2 id="skills">Skills</h2><p className={styles.aside}>Each one next to the place I used it.</p></div>
        <div className={styles.skills}>
          {skills.map((g) => (
            <div key={g.group}>
              <h3>{g.group}</h3>
              <dl>
                {g.items.map((s) => (
                  <div key={s.name}>
                    <dt>{s.name}</dt>
                    <dd>
                      {s.systems?.map((slug, i) => <span key={slug}>{i > 0 && ", "}<Link className="link inline" href={`/work/${slug}`}>{system(slug)!.name}</Link></span>)}
                      {s.also && <span>{s.systems ? ", " : ""}{s.also}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.part} aria-labelledby="education">
        <h2 id="education">Education</h2>
        <ul className={styles.jobs}>
          {education.map((e) => <li key={e.title}><p>{e.dates}</p><div><h3>{e.title}</h3><p className="mute">{e.where}</p></div></li>)}
        </ul>
      </section>
      <p className={styles.credit}>The photo on the home page was taken by Pixie Pixels.</p>
    </div>
  )
}
