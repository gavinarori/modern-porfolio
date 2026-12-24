import { SIZE, type Cover } from "@/lib/covers"

/** The drawing on a cover. Plain SVG, so the same one works on the page and in shared previews. */
export function CoverArt({ cover, className, width }: { cover: Cover; className?: string; width?: number }) {
  const { light, accent } = cover
  return (
    <svg className={className} width={width} height={width} viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="xMidYMid slice" aria-hidden fill="none">
      {cover.bands.map((d) => <path key={d} d={d} fill={light} fillOpacity={0.13} fillRule="evenodd" />)}
      {cover.lines.map(({ d, dash }) => <path key={d} d={d} stroke={light} strokeWidth={4.4} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />)}
      {cover.dots.map(([x, y, r]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill={light} />)}
      <path d={cover.picked.d} stroke={accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} data-accent="" />
      {cover.picked.dots?.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={accent} />)}
    </svg>
  )
}
