// The drawings on each plate under the interface, 1000 x 567 units each.
import type { ReactNode } from "react"

const ink = "var(--ink)"
const mute = "var(--mute)"
const line = "var(--line)"
const blue = "var(--fill)"
const red = "var(--red)"
const quiet = "var(--faint)"

function Plate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 1000 567" aria-hidden style={{ width: "100%", height: "100%" }}>
      <text x="56" y="84" fontSize="34" fontWeight="600" letterSpacing="-1" fill={ink}>{title}</text>
      {children}
    </svg>
  )
}

function Access() {
  const rows = [
    ["POST /register", "a new app", true],
    ["GET /authorize", "a person signing in", true],
    ["POST /token", "code with PKCE", true],
    ["POST /mcp", "a valid token", true],
    ["POST /mcp", "no token", false],
    ["POST /mcp", "a forged token", false],
  ] as const
  return (
    <Plate title="Access">
      {rows.map(([route, who, ok], i) => {
        const y = 128 + i * 68
        return (
          <g key={i} fontSize="25" letterSpacing="-0.5">
            <path d={`M56 ${y}H944`} stroke={line} strokeWidth="2" />
            <text x="56" y={y + 43} fontWeight="500" fill={ink}>{route}</text>
            <text x="390" y={y + 43} fill={mute}>{who}</text>
            <text x="944" y={y + 43} textAnchor="end" fontWeight="600" fill={ok ? blue : red}>{ok ? "Allowed" : "Refused"}</text>
          </g>
        )
      })}
    </Plate>
  )
}

function Connections() {
  const cx = 500
  const cy = 296
  const rings = [[14, 122], [22, 172], [30, 222]] as const
  const nodes = rings.flatMap(([count, r], k) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + k * 0.21
      return { x: +(cx + Math.cos(a) * r * 1.86).toFixed(1), y: +(cy + Math.sin(a) * r).toFixed(1), r: 8.5 - k * 1.2 }
    }),
  )
  return (
    <Plate title="Connections">
      <path d={nodes.map((n) => `M${cx} ${cy}L${n.x} ${n.y}`).join("")} stroke={line} strokeWidth="1.6" />
      {nodes.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={n.r} fill={i % 9 === 4 ? blue : "var(--dim)"} />)}
      <circle cx={cx} cy={cy} r="50" fill={blue} />
      <text x={cx} y={cy + 10} textAnchor="middle" fontSize="28" fontWeight="600" fill="#fff">Hub</text>
    </Plate>
  )
}

function Jobs() {
  const lanes = [
    [104, 74, 130, 90, 62, 118, 84],
    [66, 142, 80, 110, 96, 70, 92],
    [120, 62, 98, 134, 72, 88, 70],
  ]
  const running = [4, 3, 5]
  return (
    <Plate title="Jobs">
      {["A", "B", "C"].map((n, i) => {
        const y = 138 + i * 132
        const lead = i === 1
        const down = i === 0
        let x = 236
        return (
          <g key={n}>
            <rect x="56" y={y} width="128" height="96" rx="24" fill={lead ? blue : down ? "none" : quiet} stroke={down ? red : "none"} strokeWidth="3" strokeDasharray="7 7" />
            <text x="120" y={y + 45} textAnchor="middle" fontSize="28" fontWeight="600" fill={lead ? "#fff" : down ? red : ink}>{n}</text>
            <text x="120" y={y + 73} textAnchor="middle" fontSize="19" fill={lead ? "#fff" : down ? red : mute}>{lead ? "Leading" : down ? "Down" : "Standby"}</text>
            {lanes[i].map((w, k) => {
              const at = x
              x += w + 12
              const state = k < running[i] ? "done" : k === running[i] ? "now" : "next"
              return (
                <rect key={k} x={at} y={y + 22} width={Math.min(w, 944 - at)} height="52" rx="14"
                  fill={state === "done" ? ink : state === "now" ? blue : quiet} />
              )
            })}
          </g>
        )
      })}
    </Plate>
  )
}

function Data() {
  const rows = [
    ["A12", "Sold", ink],
    ["A13", "Held for 4:32", blue],
    ["A14", "Available", mute],
    ["A15", "Sold", ink],
    ["A12", "Rejected: already sold", red],
  ] as const
  return (
    <Plate title="Data">
      <g fontSize="22" fill={mute}><text x="56" y="140">Seat</text><text x="260" y="140">Status</text></g>
      {rows.map(([seat, status, tone], i) => {
        const y = 164 + i * 74
        return (
          <g key={i} fontSize="27" letterSpacing="-0.5">
            <path d={`M56 ${y}H944`} stroke={line} strokeWidth="2" />
            <text x="56" y={y + 47} fontWeight="600" fill={tone === red ? red : ink}>{seat}</text>
            <text x="260" y={y + 47} fontWeight="500" fill={tone}>{status}</text>
          </g>
        )
      })}
    </Plate>
  )
}

function Operations() {
  return (
    <Plate title="Operations">
      {["Test", "Build", "Deploy", "Watch"].map((n, i) => {
        const x = 56 + i * 228
        return (
          <g key={n}>
            <rect x={x} y="136" width="204" height="132" rx="26" fill={i === 3 ? blue : quiet} />
            <text x={x + 28} y="236" fontSize="30" fontWeight="600" letterSpacing="-0.8" fill={i === 3 ? "#fff" : ink}>{n}</text>
            <path d={`M${x + 30} 177l9 9 17-18`} fill="none" stroke={i === 3 ? "#fff" : blue} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
      <path d="M56 412H232l22-52 34 118 34-150 30 84H520l18-34 26 34H716l20-60 34 122 32-140 28 78H944" fill="none" stroke={blue} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </Plate>
  )
}

export const plates: Record<string, () => ReactNode> = { access: Access, connections: Connections, jobs: Jobs, data: Data, operations: Operations }
