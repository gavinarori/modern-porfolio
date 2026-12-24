import { renderMermaidSVG } from "beautiful-mermaid"
import { Enlarge } from "./enlarge"

/** Draws a mermaid diagram on the server. The colours come from .diagram in globals.css. */
export function Diagram({ source }: { source: string }) {
  const svg = renderMermaidSVG(source, { font: "Inter", transparent: true }).replace(/<style>[\s\S]*?<\/style>/, "")
  const width = Number(svg.match(/<svg[^>]* width="([\d.]+)"/)?.[1] ?? svg.match(/viewBox="0 0 ([\d.]+)/)?.[1] ?? 0)
  const people = [...source.matchAll(/(?:participant \S+ as|participant) (.+)/g)].map((m) => m[1])
  const parts = [...source.matchAll(/[[(]"?([^"[\]()]+)/g)].map((m) => m[1].replace(/<br\s*\/?>|\\n/g, " ").trim()).filter(Boolean)
  const label = people.length ? `Sequence diagram: ${people.join(", ")}` : `Diagram: ${parts.join(", ")}`
  return (
    <figure className="diagram">
      <div className="canvas" tabIndex={0} role="region" aria-label={label} dangerouslySetInnerHTML={{ __html: svg }} />
      {width > 560 && <Enlarge width={width} label={label} />}
    </figure>
  )
}
