import { skills } from "@/data/career"
import { docs } from "@/data/docs"
import { posts, videos } from "@/data/elsewhere"
import { interfaces } from "@/data/interfaces"
import { parts, templates } from "@/data/sitecraft"
import { system, systems } from "@/data/systems"
import { getArticles } from "./articles"
import type { Entry } from "./search"

const plain = (mdx: string) =>
  mdx
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*\|?[-: |]+\|?\s*$/gm, " ")
    .replace(/[*_`#>|]/g, "")
    .replace(/\s+/g, " ")
    .trim()

/** Everything the search box can find. New articles, projects and posts join by themselves. */
export function buildIndex(): Entry[] {
  const articles = getArticles()
  return [
    ...articles.map((a): Entry => ({
      kind: "Articles", title: a.title, line: a.hook, href: `/blog/${a.slug}`, words: `${a.tags.join(" ")} ${a.description}`,
      cover: [a.cover.ground, a.cover.light, a.cover.accent],
    })),
    ...articles.flatMap((a) => {
      const chunks = a.source.replace(/```[\s\S]*?```/g, " ").split(/^## .+$/m).slice(1)
      return a.headings.map((h, i): Entry => ({
        kind: "Inside articles", title: h.text, line: a.shortTitle, href: `/blog/${a.slug}#${h.id}`, text: plain(chunks[i] ?? ""),
        cover: [a.cover.ground, a.cover.light, a.cover.accent],
      }))
    }),
    ...systems.map((s): Entry => ({
      kind: "Projects", title: s.name, line: s.line, href: `/work/${s.slug}`, words: s.stack.join(" "),
      text: [s.problem, ...s.how.map((h) => `${h.title}. ${h.text}`), ...s.checked, ...s.givesUp].join(" "),
    })),
    ...systems.flatMap((s) => (s.links ?? []).map((l): Entry => ({ kind: "Projects", title: l.label, line: s.line, href: l.url, words: `${s.name} live` }))),
    ...interfaces.map((i): Entry => ({ kind: "Projects", title: i.name, line: i.line, href: i.live })),
    { kind: "Sitecraft", title: "Sitecraft", line: "The studio and component library Gavin founded.", href: "/sitecraft", words: "founder studio design system components templates motion" },
    ...templates.map((t): Entry => ({ kind: "Sitecraft", title: t.name, line: t.line, href: t.url, words: "template website" })),
    ...parts.map((p): Entry => ({ kind: "Sitecraft", title: p.name, line: p.text, href: p.url })),
    ...skills.flatMap((g) => g.items.map((s): Entry => ({
      kind: "Skills", title: s.name, line: `Used in ${[...(s.systems ?? []).map((x) => system(x)!.name), ...(s.also ? [s.also] : [])].join(", ")}`,
      href: s.systems?.length ? `/work/${s.systems[0]}` : "/about#skills", words: g.group,
    }))),
    { kind: "Pages", title: "Work", line: "Every system, with what it proves and what it gives up.", href: "/work", words: "projects case studies" },
    { kind: "Pages", title: "Writing", line: "Articles, posts and videos.", href: "/blog", words: "blog articles" },
    { kind: "Pages", title: "About", line: "Experience, skills and education.", href: "/about", words: "career jobs cv resume experience education who" },
    { kind: "Pages", title: "API docs", line: "Reference for the job scheduler and the ticketing backend.", href: "/docs", words: "reference endpoints rest" },
    { kind: "Pages", title: "Contact", line: "Email, GitHub, LinkedIn and X.", href: "#contact", words: "email hire talk message linkedin github" },
    ...posts.map((p): Entry => ({ kind: "On X", title: p.text, href: p.url, words: "twitter post tweet" })),
    ...videos.map((v): Entry => ({ kind: "Videos", title: v.title, href: `https://www.youtube.com/watch?v=${v.id}`, words: "youtube watch" })),
    ...docs.flatMap((d) => d.groups.flatMap((g) => g.endpoints.map((e): Entry => ({
      kind: "API docs", title: `${e.method} ${e.path}`, line: `${e.summary}. ${d.name}`, href: `/docs/${d.slug}#${e.id}`, words: g.name,
    })))),
  ]
}
