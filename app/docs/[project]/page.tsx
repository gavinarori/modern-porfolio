import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CodeTabs } from "@/components/code-tabs"
import { Contents } from "@/components/contents"
import { OpenTarget } from "@/components/open-target"
import { docs, type Endpoint } from "@/data/docs"
import { systems } from "@/data/systems"
import { highlight } from "@/lib/highlight"
import styles from "../docs.module.css"

type Props = { params: Promise<{ project: string }> }

export const dynamicParams = false
export const generateStaticParams = () => docs.map((d) => ({ project: d.slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { project } = await params
  const doc = docs.find((x) => x.slug === project)
  return doc ? { title: `${doc.name} API`, description: doc.description } : {}
}

const idFor = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

async function EndpointBlock({ endpoint: e }: { endpoint: Endpoint }) {
  const samples = await Promise.all(e.codeSamples.map(async (c) => ({ label: c.label, html: await highlight(c.code, c.language) })))
  const response = await highlight(e.responseExample, e.responseExample.trim().startsWith("{") || e.responseExample.trim().startsWith("[") ? "json" : "text")
  return (
    <details className={styles.endpoint} id={e.id}>
      <summary>
        <span className={styles.method} data-method={e.method}>{e.method}</span>
        <code>{e.path}</code>
        <span className={styles.summary}>{e.summary}</span>
      </summary>
      <div className={styles.detail}>
        <p>{e.description}</p>
        {e.params && e.params.length > 0 && (
          <div className="scroller" tabIndex={0} role="region" aria-label={`Parameters: ${e.summary}`}>
            <table className={styles.params}>
              <thead><tr><th>Name</th><th>Type</th><th>Sent in</th><th>What it does</th></tr></thead>
              <tbody>
                {e.params.map((p) => (
                  <tr key={p.in + p.name}>
                    <td><code>{p.name}</code>{p.required && <span className={styles.required}>required</span>}</td>
                    <td>{p.type}</td><td>{p.in}</td><td>{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <CodeTabs samples={samples} name={e.id} />
        <p className={styles.label}>Response</p>
        <div dangerouslySetInnerHTML={{ __html: response }} />
      </div>
    </details>
  )
}

export default async function ProjectDocs({ params }: Props) {
  const { project } = await params
  const d = docs.find((x) => x.slug === project)
  if (!d) notFound()
  const built = systems.find((s) => s.docs === d.slug)
  const sections = [
    { id: "start", text: "Before you call it" },
    ...(d.localSetup ? [{ id: "setup", text: "Run it locally" }] : []),
    ...d.groups.map((g) => ({ id: idFor(g.name), text: g.name })),
    ...(d.architecture ? [{ id: "design", text: "How it's built" }] : []),
  ]

  return (
    <div className={`wrap ${styles.page}`}>
      <aside className={styles.side}><OpenTarget /><Contents headings={sections} label="On this page" /></aside>
      <div className={styles.main}>
        <h1>{d.name} API</h1>
        <p className="lead">{d.description}</p>
        <p className="links">
          {built && <Link className="link" href={`/work/${built.slug}`}>The case study</Link>}
          {d.githubUrl && <a className="link" href={d.githubUrl} target="_blank" rel="noreferrer">Source on GitHub</a>}
        </p>

        <section id="start">
          <h2>Before you call it</h2>
          <p>{d.auth.description}</p>
          <pre tabIndex={0}><code>{d.auth.header.length > 2 ? `${d.baseUrl}\n${d.auth.header}` : d.baseUrl}</code></pre>
        </section>

        {d.localSetup && (
          <section id="setup">
            <h2>Run it locally</h2>
            {d.localSetup.intro && <p>{d.localSetup.intro}</p>}
            <ol className={styles.steps}>
              {d.localSetup.steps.map((s) => (
                <li key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  {s.command && <pre tabIndex={0}><code>{s.command}</code></pre>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {d.groups.map((g) => (
          <section key={g.name} id={idFor(g.name)}>
            <h2>{g.name}</h2>
            {g.description && <p>{g.description}</p>}
            <div className={styles.endpoints}>{g.endpoints.map((e) => <EndpointBlock key={e.id} endpoint={e} />)}</div>
          </section>
        ))}

        {d.architecture && (
          <section id="design">
            <h2>How it's built</h2>
            <p>{d.architecture.intro}</p>
            <div className={styles.endpoints}>
              {d.architecture.sections.map((s) => (
                <details key={s.heading} className={styles.endpoint}>
                  <summary><strong>{s.heading}</strong></summary>
                  <div className={styles.detail}>
                    <p>{s.body}</p>
                    {s.bullets && <ul className={styles.bullets}>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
                  </div>
                </details>
              ))}
            </div>
            <h3>Trade-offs</h3>
            <ul className={styles.bullets}>{d.architecture.tradeoffs.map((t) => <li key={t}>{t}</li>)}</ul>
          </section>
        )}
      </div>
    </div>
  )
}
