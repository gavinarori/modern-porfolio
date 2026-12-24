import fs from "node:fs"
import path from "node:path"
import GithubSlugger from "github-slugger"
import matter from "gray-matter"
import { makeCovers, type Cover, type CoverChoice } from "./covers"

export type Article = {
  slug: string
  title: string
  /** The part of the title before the first colon, for tight spaces. */
  shortTitle: string
  description: string
  hook: string
  date: string
  tags: string[]
  minutes: number
  headings: { id: string; text: string }[]
  source: string
  cover: Cover
}

const folder = path.join(process.cwd(), "content/articles")

/** Every .mdx file in content/articles, newest first. A leading "_" hides a draft. */
export function getArticles(): Article[] {
  const oldestFirst = fs
    .readdirSync(folder)
    .filter((file) => file.endsWith(".mdx") && !file.startsWith("_"))
    .map(read)
    .sort((a, b) => a.date.localeCompare(b.date) || b.title.localeCompare(a.title))
  const covers = makeCovers(oldestFirst)
  return oldestFirst.map((article, i) => ({ ...article, cover: covers[i] })).reverse()
}

export const getArticle = (slug: string) => getArticles().find((a) => a.slug === slug)

function read(file: string): Omit<Article, "cover"> & { cover?: CoverChoice } {
  const { data, content } = matter(fs.readFileSync(path.join(folder, file), "utf8"))
  const slug = file.replace(/\.mdx$/, "").toLowerCase()
  const title = String(data.title ?? slug)
  const slugger = new GithubSlugger()
  const words = content.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length
  const codeLines = (content.match(/```[\s\S]*?```/g) ?? []).join("\n").split("\n").length

  return {
    slug,
    title,
    shortTitle: title.split(":")[0],
    description: String(data.description ?? ""),
    hook: String(data.hook ?? data.description ?? ""),
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? ""),
    tags: (data.tags ?? []) as string[],
    minutes: Math.max(1, Math.round(words / 230 + codeLines / 60)),
    headings: [...content.replace(/```[\s\S]*?```/g, "").matchAll(/^(#{2,4}) (.+)$/gm)]
      .map(([, level, text]) => {
        const plain = text.replace(/[*_`]/g, "").trim()
        return { level: level.length, text: plain, id: slugger.slug(plain) }
      })
      .filter((h) => h.level === 2),
    source: content,
    cover: data.cover as CoverChoice | undefined,
  }
}

export const formatDate = (date: string | Date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date))
