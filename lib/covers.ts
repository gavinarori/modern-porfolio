import { hash, rng } from "./random.ts"

// Every article gets a cover: a bundle of fine lines with one picked out.
// An article can choose its own with `cover:` in its frontmatter, for example
//   cover: { art: "waves", ground: "#005f4d", light: "#e6f7f0", accent: "#ffb648" }
// Anything it leaves out is chosen from its name, so a new article always has one.

export type Look = { ground: string; light: string; accent: string }
export type ArtName = "waves" | "hub" | "lanes" | "split" | "rings" | "steps"
export type CoverChoice = Partial<Look> & { art?: ArtName }
export type Drawing = {
  /** Pale shapes behind the lines. */
  bands: string[]
  lines: { d: string; dash?: string }[]
  dots: [x: number, y: number, r: number][]
  /** The one line that stands out, in the accent colour. */
  picked: { d: string; dots?: [x: number, y: number, r: number][] }
}
export type Cover = Look & Drawing

export const SIZE = 600

export const looks: Look[] = [
  { ground: "#005f4d", light: "#e6f7f0", accent: "#ffb648" },
  { ground: "#1c37a5", light: "#e6ebff", accent: "#ff9474" },
  { ground: "#6d1440", light: "#ffe8f1", accent: "#7fdcff" },
  { ground: "#b8420c", light: "#fff0e2", accent: "#ffd84a" },
  { ground: "#0b5d74", light: "#e1f6fb", accent: "#ffa8a0" },
  { ground: "#47278f", light: "#efe8ff", accent: "#b7f06a" },
  { ground: "#3f5417", light: "#f1f7dc", accent: "#ffb3d1" },
  { ground: "#7a2a1c", light: "#ffebe4", accent: "#8fe3c4" },
]

const n = (v: number) => Math.round(v * 10) / 10
const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`
const between = (r: () => number, lo: number, hi: number) => lo + (hi - lo) * r()

const art: Record<ArtName, (r: () => number, own: boolean) => Drawing> = {
  /** Many callers, one conversation, moving across three instances. */
  waves(r, own) {
    const peaks = own ? [0.02, -0.72, 0.74, -0.1, 0.74, -0.72, 0.02] : Array.from({ length: 7 }, (_, i) => (i % 2 ? -1 : 1) * between(r, 0.15, 0.78))
    const at = (x: number) => {
      const p = Math.min(5.9999, (x / SIZE) * 6)
      const i = Math.floor(p)
      const t = (1 - Math.cos((p - i) * Math.PI)) / 2
      return 300 + 250 * (peaks[i] + (peaks[i + 1] - peaks[i]) * t)
    }
    const line = (shift: number) => Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${n(i * 5)} ${n(at(i * 5) + shift)}`).join("")
    return {
      bands: [box(0, 36, SIZE, 124), box(0, 238, SIZE, 124), box(0, 440, SIZE, 124)],
      lines: [-4, -3, -2, -1, 1, 2, 3, 4].map((i) => ({ d: line(i * 12.5) })),
      dots: [],
      picked: { d: line(0) },
    }
  },

  /** One server holding a crowd of connections open, nearly all of them quiet. */
  hub(r) {
    const count = 76
    const spokes = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2
      const far = [262, 214, 238, 190][i % 4] + between(r, -9, 9)
      const p = (d: number) => [n(300 + Math.cos(a) * d), n(300 + Math.sin(a) * d)] as const
      return { d: `M${p(58).join(" ")}L${p(far).join(" ")}`, end: [...p(far), 5.4] as [number, number, number] }
    })
    const live = 8
    const ring = (o: number, i: number) => `M${300 - o} 300a${o} ${o} 0 1 0 ${o * 2} 0a${o} ${o} 0 1 0 ${-o * 2} 0zM${300 - i} 300a${i} ${i} 0 1 1 ${i * 2} 0a${i} ${i} 0 1 1 ${-i * 2} 0z`
    return {
      bands: [ring(296, 226), ring(160, 92)],
      lines: spokes.filter((_, i) => i !== live).map(({ d }) => ({ d })),
      dots: [...spokes.filter((_, i) => i !== live).map(({ end }) => end), [300, 300, 40]],
      picked: { d: spokes[live].d, dots: [[spokes[live].end[0], spokes[live].end[1], 13]] },
    }
  },

  /** Lanes that turn together and never touch. */
  lanes(r, own) {
    const count = 12
    const gap = 13.5
    const width = (count - 1) * gap
    const [top, foot] = own ? [218, 372] : [between(r, 190, 260), between(r, 320, 400)]
    const lane = (i: number) => {
      const o = i * gap
      const first = 34 + o
      const outer = width + 18 - o
      const second = first + outer * 2
      const inner = 18 + o
      return `M${n(first)} 640V${n(top)}A${n(outer)} ${n(outer)} 0 0 1 ${n(second)} ${n(top)}V${n(foot)}A${n(inner)} ${n(inner)} 0 0 0 ${n(second + inner)} ${n(foot + inner)}H640`
    }
    return {
      bands: [box(20, 0, width + 28, SIZE), box(20 + width + 36, 0, width + 28, SIZE), box(20 + (width + 36) * 2, 0, SIZE, SIZE)],
      lines: Array.from({ length: count }, (_, i) => i).filter((i) => i !== 4).map((i) => ({ d: lane(i) })),
      dots: [],
      picked: { d: lane(4) },
    }
  },

  /** One stream, counted twice: loosely and at once, then exactly and later. */
  split(r, own) {
    const each = 7
    const ease = (t: number) => t * t * (3 - 2 * t)
    const flip = own ? 1 : r() < 0.5 ? -1 : 1
    const wobble = Array.from({ length: each }, () => [between(r, 0, 6), between(r, 0.013, 0.021)])
    const line = (i: number, loose: boolean) => {
      const side = (loose ? -1 : 1) * flip
      const from = 300 + side * (6 + i * 12)
      const to = 300 + side * (46 + i * 33)
      return Array.from({ length: 121 }, (_, k) => {
        const x = k * 5
        const t = ease(Math.min(1, Math.max(0, (x - 130) / 190)))
        const shake = loose ? Math.sin(x * wobble[i][1] * 2.2 + wobble[i][0]) * 12 * Math.max(0, (x - 250) / 350) : 0
        return `${k ? "L" : "M"}${x} ${n(from + (to - from) * t + shake)}`
      }).join("")
    }
    return {
      bands: [box(318, 30, 282, 242), box(318, 328, 282, 242)],
      lines: [
        ...Array.from({ length: each }, (_, i) => ({ d: line(i, true), dash: "13 9" })),
        ...Array.from({ length: each }, (_, i) => i).filter((i) => i !== 2).map((i) => ({ d: line(i, false) })),
      ],
      dots: [],
      picked: { d: line(2, false) },
    }
  },

  rings(r) {
    const [ax, ay, bx, by] = [between(r, 190, 250), between(r, 220, 330), between(r, 350, 410), between(r, 270, 380)]
    const ring = (i: number) => {
      const t = i / 13
      const [x, y, R] = [ax + (bx - ax) * t, ay + (by - ay) * t, 270 - i * 19]
      return `M${n(x - R)} ${n(y)}a${n(R)} ${n(R)} 0 1 1 ${n(R * 2)} 0a${n(R)} ${n(R)} 0 1 1 ${n(-R * 2)} 0z`
    }
    const pick = Math.floor(between(r, 4, 9))
    return {
      bands: [box(0, 90, SIZE, 170), box(0, 350, SIZE, 170)],
      lines: Array.from({ length: 13 }, (_, i) => i).filter((i) => i !== pick).map((i) => ({ d: ring(i) })),
      dots: [],
      picked: { d: ring(pick) },
    }
  },

  steps(r) {
    const rise = between(r, 84, 118)
    const line = (i: number) => {
      const o = i * 14
      let d = `M-20 ${n(560 - o)}`
      for (let k = 0; k < 6; k++) d += `H${n(70 + k * 110 - o * 0.5)}V${n(560 - o - (k + 1) * rise)}`
      return `${d}H640`
    }
    return {
      bands: [box(0, 0, 150, SIZE), box(260, 0, 110, SIZE), box(480, 0, 120, SIZE)],
      lines: [0, 1, 2, 4, 5, 6, 7].map((i) => ({ d: line(i) })),
      dots: [],
      picked: { d: line(3) },
    }
  },
}

const names = Object.keys(art) as ArtName[]

/** The option used longest ago, so covers next to each other never look alike. */
function rested<T>(options: readonly T[], used: T[], start: number) {
  return options
    .map((_, i) => options[(start + i) % options.length])
    .reduce((best, o) => (used.lastIndexOf(o) < used.lastIndexOf(best) ? o : best))
}

/** Covers for a list of articles, oldest first. Adding a newer article never changes an older cover. */
export function makeCovers(articles: { slug: string; cover?: CoverChoice }[]): Cover[] {
  const usedLooks: string[] = []
  const usedArt: ArtName[] = []
  const grounds = looks.map((l) => l.ground)
  return articles.map(({ slug, cover: choice = {} }) => {
    const seed = hash(slug)
    const ground = choice.ground ?? rested(grounds, usedLooks, seed % looks.length)
    const look = looks.find((l) => l.ground === ground) ?? looks[seed % looks.length]
    const name = choice.art && choice.art in art ? choice.art : rested(names, usedArt, (seed >>> 9) % names.length)
    usedLooks.push(ground)
    usedArt.push(name)
    return { ...look, ground, ...(choice.light && { light: choice.light }), ...(choice.accent && { accent: choice.accent }), ...art[name](rng(seed), Boolean(choice.art)) }
  })
}
