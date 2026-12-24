// One quiet drawing per system. Each shows how that system behaves, in ink, grey and one blue.
import type { SystemSlug } from "@/data/systems"
import { rng } from "@/lib/random"

const grey = "var(--faint)"
const box = { width: "100%", height: "auto", overflow: "visible" } as const

/** Measured: 6.1 MB at 500 connections, 49.8 MB at 4,000, and a hard stop near 4,096. */
function Connections() {
  const x = (n: number) => 20 + (n / 4600) * 500
  const y = (mb: number) => 232 - (mb / 56) * 190
  const label = { fontSize: 15, fill: "var(--ink)" }
  return (
    <svg viewBox="0 0 540 270" style={box} role="img" aria-label="Memory grows in a straight line, from 6.1 megabytes at 500 connections to 49.8 at 4,000. At about 4,096 the system refuses more.">
      <path d="M20 232H540" stroke={grey} strokeWidth="1.5" />
      <path d={`M${x(4096)} 20V232`} stroke="var(--mute)" strokeWidth="1.5" strokeDasharray="4 6" />
      <path d={`M${x(0)} ${y(0)}L${x(500)} ${y(6.1)}L${x(4000)} ${y(49.8)}`} fill="none" stroke="var(--blue)" strokeWidth="4" strokeLinecap="round" />
      <circle cx={x(500)} cy={y(6.1)} r="7" fill="var(--blue)" stroke="var(--tile)" strokeWidth="3" />
      <circle cx={x(4000)} cy={y(49.8)} r="7" fill="var(--blue)" stroke="var(--tile)" strokeWidth="3" />
      <text x={x(500) - 6} y={y(6.1) - 20} textAnchor="middle" {...label} fontWeight="600">6.1 MB</text>
      <text x={x(4000) - 16} y={y(49.8) - 2} textAnchor="end" {...label} fontWeight="600">49.8 MB</text>
      <text x={x(500)} y="256" textAnchor="middle" {...label} fill="var(--mute)">500</text>
      <text x={x(4000)} y="256" textAnchor="middle" {...label} fill="var(--mute)">4,000 connections</text>
      <text x={x(4096) - 12} y="200" textAnchor="end" {...label} fill="var(--mute)">too many open files</text>
    </svg>
  )
}

function Seats() {
  const r = rng(9)
  const rows = [9, 11, 13, 13, 15, 15]
  return (
    <svg viewBox="0 0 540 270" style={box} role="img" aria-label="A seating plan. Dark seats are sold, blue seats are on hold, pale seats are free.">
      <path d="M150 26Q270 6 390 26" fill="none" stroke="var(--mute)" strokeWidth="3" strokeLinecap="round" />
      {rows.flatMap((count, row) =>
        Array.from({ length: count }, (_, i) => {
          const off = i - (count - 1) / 2
          const v = r()
          return (
            <rect key={`${row}-${i}`} x={270 + off * 33 - 11.5} y={58 + row * 36 - off * off * 0.36 + 0.5} width="23" height="23" rx="7.5"
              fill={v < 0.46 ? "var(--ink)" : v < 0.6 ? "var(--blue)" : grey} />
          )
        }),
      )}
    </svg>
  )
}

function Instances() {
  const tall = 25
  const stops = [52, 135, 218]
  return (
    <svg viewBox="0 0 540 270" style={box} role="img" aria-label="Twenty-five requests arrive together and spread across three server instances.">
      {Array.from({ length: tall }, (_, i) => {
        const y = 15 + i * 10
        const to = stops[(i * 7) % 3]
        return (
          <g key={i}>
            <path d={`M30 ${y}C230 ${y} 240 ${to} 410 ${to}`} fill="none" stroke={(i * 7) % 3 === 1 ? "var(--blue)" : grey} strokeWidth="1.8" />
            <circle cx="26" cy={y} r="3.6" fill="var(--ink)" />
          </g>
        )
      })}
      {stops.map((y, i) => (
        <g key={y}>
          <rect x="406" y={y - 30} width="108" height="60" rx="18" fill={i === 1 ? "var(--fill)" : "var(--ink)"} />
          <text x="460" y={y + 6} textAnchor="middle" fontSize="17" fontWeight="600" fill={i === 1 ? "#fff" : "var(--paper)"}>{["A", "B", "C"][i]}</text>
        </g>
      ))}
    </svg>
  )
}

function Farms() {
  const r = rng(4)
  return (
    <svg viewBox="0 0 540 270" style={box} role="img" aria-label="Eleven farms, each kept separate from the others.">
      {Array.from({ length: 11 }, (_, i) => {
        const top = i < 6
        const x = top ? 6 + i * 90 : 51 + (i - 6) * 90
        const y = top ? 44 : 140
        const here = i === 7
        return (
          <g key={i}>
            <rect x={x} y={y} width="78" height="78" rx="22" fill={here ? "var(--fill)" : "var(--faint)"} />
            {Array.from({ length: 9 }, (_, k) => (r() < 0.62 || here) && (
              <circle key={k} cx={x + 21 + (k % 3) * 18} cy={y + 21 + Math.floor(k / 3) * 18} r="4.4" fill={here ? "#fff" : "var(--mute)"} />
            ))}
          </g>
        )
      })}
    </svg>
  )
}

function TwoSpeeds() {
  const r = rng(21)
  return (
    <svg viewBox="0 0 540 270" style={box} role="img" aria-label="One stream of events splits into a fast, scattered path and a slow, evenly ordered one.">
      <path d="M10 135H112C170 135 166 66 226 66H530M112 135C170 135 166 204 226 204H530" fill="none" stroke={grey} strokeWidth="2" />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={14 + i * 13} cy={135} r="4.5" fill="var(--ink)" />)}
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={+(236 + r() * 290).toFixed(1)} cy={+(66 + (r() - 0.5) * 62).toFixed(1)} r={+(2.4 + r() * 3).toFixed(1)} fill="var(--blue)" />)}
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={240 + (i % 15) * 20} cy={177 + Math.floor(i / 15) * 18} r="4.6" fill="var(--ink)" />)}
    </svg>
  )
}

const art: Partial<Record<SystemSlug, () => React.ReactNode>> = {
  "websocket-gateway": Connections, ticketing: Seats, "mcp-server": Instances, herd: Farms, "analytics-pipeline": TwoSpeeds,
}

export function Art({ slug }: { slug: SystemSlug }) {
  const Drawing = art[slug]
  return Drawing ? <Drawing /> : null
}
