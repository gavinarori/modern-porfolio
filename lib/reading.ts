// How someone likes their articles to look. Saved in their browser, never sent anywhere.

export const faces = {
  inter: { name: "Inter", kind: "Clean", stack: "var(--font-inter), sans-serif" },
  literata: { name: "Literata", kind: "Bookish", stack: "var(--font-literata), Georgia, serif" },
  source: { name: "Source Serif", kind: "Classic", stack: "var(--font-source), Georgia, serif" },
  atkinson: { name: "Atkinson", kind: "Easiest to tell letters apart", stack: "var(--font-atkinson), sans-serif" },
  lexend: { name: "Lexend", kind: "Wide and open", stack: "var(--font-lexend), sans-serif" },
  mono: { name: "JetBrains", kind: "Code", stack: "var(--font-code), monospace" },
} as const
export type Face = keyof typeof faces

export const pages = { site: "Match site", paper: "Paper", slate: "Slate" } as const
export type Page = keyof typeof pages

export type Reading = {
  face: Face
  page: Page
  size: number
  weight: number
  leading: number
  tracking: number
  width: number
  justify: boolean
  indent: boolean
}

export const defaults: Reading = { face: "inter", page: "site", size: 19, weight: 400, leading: 1.62, tracking: -0.014, width: 700, justify: false, indent: false }

export const ranges = {
  size: { label: "Size", min: 15, max: 28, step: 1, show: (v: number) => `${v} px` },
  weight: { label: "Weight", min: 300, max: 700, step: 25, show: (v: number) => (v < 350 ? "Light" : v < 450 ? "Regular" : v < 550 ? "Medium" : v < 650 ? "Semibold" : "Bold") },
  leading: { label: "Line spacing", min: 1.3, max: 2.2, step: 0.02, show: (v: number) => v.toFixed(2) },
  tracking: { label: "Letter spacing", min: -0.03, max: 0.09, step: 0.002, show: (v: number) => `${v > 0 ? "+" : ""}${Math.round(v * 1000) / 10}%` },
  width: { label: "Line width", min: 460, max: 820, step: 10, show: (v: number) => `${v} px` },
} as const
export type Range = keyof typeof ranges

export const STORE = "reading"

/** Checks saved settings, so an old or damaged value can never break the page. */
export function parse(saved: string | null): Reading {
  let raw: Partial<Record<keyof Reading, unknown>> = {}
  try {
    raw = JSON.parse(saved ?? "{}") ?? {}
  } catch {
    return defaults
  }
  const number = (key: Range) => {
    const { min, max } = ranges[key]
    const v = raw[key]
    return typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : defaults[key]
  }
  return {
    face: typeof raw.face === "string" && Object.hasOwn(faces, raw.face) ? (raw.face as Face) : defaults.face,
    page: typeof raw.page === "string" && Object.hasOwn(pages, raw.page) ? (raw.page as Page) : defaults.page,
    size: number("size"), weight: number("weight"), leading: number("leading"), tracking: number("tracking"), width: number("width"),
    justify: raw.justify === true,
    indent: raw.indent === true,
  }
}

export function load(): Reading {
  try {
    return parse(localStorage.getItem(STORE))
  } catch {
    return defaults
  }
}

export function save(r: Reading) {
  try {
    if (JSON.stringify(r) === JSON.stringify(defaults)) localStorage.removeItem(STORE)
    else localStorage.setItem(STORE, JSON.stringify(r))
  } catch {
    // Storage can be off. The settings still last until the page closes.
  }
}

/** Settings live on the page itself, and only articles look at them. */
export function apply(r: Reading) {
  const el = document.documentElement
  const set = (name: string, value: string | number) => el.style.setProperty(name, String(value))
  set("--r-face", faces[r.face].stack)
  set("--r-size", `${r.size}px`)
  set("--r-weight", r.weight)
  set("--r-leading", r.leading)
  set("--r-tracking", `${r.tracking}em`)
  set("--r-width", `${r.width}px`)
  el.dataset.page = r.page
  el.toggleAttribute("data-justify", r.justify)
  el.toggleAttribute("data-indent", r.indent)
}

/** A small copy of `apply` that runs before the page paints, so a saved look never flashes in late. */
export const readingScript = `(function(){try{var r=JSON.parse(localStorage.getItem("${STORE}"));if(!r)return;var d=document.documentElement,f=${JSON.stringify(Object.fromEntries(Object.entries(faces).map(([k, v]) => [k, v.stack])))},s=function(n,v){d.style.setProperty("--r-"+n,v)};if(f[r.face])s("face",f[r.face]);[["size","px"],["weight",""],["leading",""],["tracking","em"],["width","px"]].forEach(function(p){if(typeof r[p[0]]==="number")s(p[0],r[p[0]]+p[1])});if(r.page==="paper"||r.page==="slate")d.dataset.page=r.page;d.toggleAttribute("data-justify",r.justify===true);d.toggleAttribute("data-indent",r.indent===true)}catch(e){}})()`
