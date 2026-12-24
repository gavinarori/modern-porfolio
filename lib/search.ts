// The search behind the search box: every word has to match somewhere, and
// where it matches decides the order. Small typos are forgiven.

export const kinds = ["Articles", "Inside articles", "Projects", "Sitecraft", "Skills", "Pages", "On X", "Videos", "API docs"] as const
export type Kind = (typeof kinds)[number]

export type Entry = {
  kind: Kind
  title: string
  /** A short line under the title. */
  line?: string
  href: string
  /** Extra words that should find it. */
  words?: string
  /** Longer text, searched last and quoted from. */
  text?: string
  /** Colours of a cover, for articles. */
  cover?: [ground: string, light: string, accent: string]
}
export type Hit = Entry & { score: number; quote?: string }

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
export const split = (q: string) => fold(q).split(/[^a-z0-9+#.]+/).map((w) => w.replace(/^\.+|\.+$/g, "")).filter(Boolean)

/** One letter wrong, missing, extra or swapped with its neighbour. */
export function nearly(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (i === a.length && i === b.length) return true
  if (a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1)) return true
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
}

/** "retries" and "retry" are the same search. */
const root = (word: string) => (word.length > 4 ? word.replace(/(?:ies|y|es|s|ing|ed)$/, "") : word)

/** How well one word matches a piece of text, 0 to 1. */
function match(word: string, text: string, loose: boolean) {
  let i = text.indexOf(word)
  if (i < 0 && root(word) !== word) {
    i = text.indexOf(root(word))
    if (i >= 0 && (i === 0 || !/[a-z0-9]/.test(text[i - 1]))) return 0.6
    i = -1
  }
  if (i >= 0) {
    const starts = i === 0 || !/[a-z0-9]/.test(text[i - 1])
    if (!starts) return word.length > 2 ? 0.35 : 0
    const ends = !/[a-z0-9]/.test(text[i + word.length] ?? " ")
    return ends ? 1 : 0.8
  }
  return loose && word.length > 4 && split(text).some((w) => nearly(word, w) || nearly(word, w.slice(0, word.length))) ? 0.3 : 0
}

function quoteFrom(text: string, words: string[]) {
  const low = fold(text)
  const at = Math.min(...words.flatMap((w) => [low.indexOf(w), low.indexOf(root(w))]).filter((i) => i >= 0))
  if (!Number.isFinite(at)) return undefined
  const from = at < 44 ? 0 : text.indexOf(" ", at - 44) + 1
  const to = text.length <= from + 130 ? text.length : text.lastIndexOf(" ", from + 130)
  return `${from ? "…" : ""}${text.slice(from, to)}${to < text.length ? "…" : ""}`
}

const lift: Partial<Record<Kind, number>> = { Articles: 1.35, Projects: 1.2, Pages: 1.1, "Inside articles": 0.8, "API docs": 0.75 }

/** Looks for exact words first, and only guesses at typos when that finds nothing. */
export const search = (entries: Entry[], query: string, limit = 24): Hit[] => {
  const exact = find(entries, query, false)
  return (exact.length ? exact : find(entries, query, true)).slice(0, limit)
}

function find(entries: Entry[], query: string, loose: boolean): Hit[] {
  const words = split(query)
  if (!words.length) return []
  const hits: Hit[] = []
  for (const e of entries) {
    const title = fold(e.title)
    const extra = fold(`${e.line ?? ""} ${e.words ?? ""}`)
    const body = fold(e.text ?? "")
    let score = 0
    for (const w of words) {
      const best = Math.max(match(w, title, loose) * 10, match(w, extra, loose) * 5, match(w, body, loose) * 2)
      if (!best) {
        score = 0
        break
      }
      score += best
    }
    if (!score) continue
    if (title.startsWith(words.join(" "))) score += 6
    hits.push({ ...e, score: score * (lift[e.kind] ?? 1), quote: e.text && quoteFrom(e.text, words) })
  }
  return hits.sort((a, b) => b.score - a.score)
}

/** Splits text into matched and unmatched pieces, for showing why something was found. */
export function pieces(text: string, query: string): { text: string; hit: boolean }[] {
  const words = split(query).filter((w) => w.length > 1).sort((a, b) => b.length - a.length)
  if (!words.length) return [{ text, hit: false }]
  const low = fold(text)
  if (low.length !== text.length) return [{ text, hit: false }]
  const out: { text: string; hit: boolean }[] = []
  let i = 0
  let from = 0
  while (i < low.length) {
    const starts = i === 0 || !/[a-z0-9]/.test(low[i - 1])
    const w = starts ? words.find((x) => low.startsWith(x, i)) : undefined
    if (!w) {
      i++
      continue
    }
    if (i > from) out.push({ text: text.slice(from, i), hit: false })
    out.push({ text: text.slice(i, i + w.length), hit: true })
    i = from = i + w.length
  }
  if (from < text.length) out.push({ text: text.slice(from), hit: false })
  return out
}
