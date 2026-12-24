import assert from "node:assert/strict"
import { test } from "node:test"
import { makeCovers } from "../lib/covers.ts"
import { addMark, parseMarks, removeMarks } from "../lib/marks.ts"
import { defaults, parse } from "../lib/reading.ts"
import { nearly, pieces, search, type Entry } from "../lib/search.ts"
import { drawSkeleton } from "../lib/skeleton.ts"

const entries: Entry[] = [
  { kind: "Articles", title: "Designing an MCP Server for Real Traffic", line: "Two bugs and a burst", href: "/a", words: "oauth typescript" },
  { kind: "Inside articles", title: "Layer 1", href: "/a#1", text: "Every append call takes an idempotency key, because retries happen." },
  { kind: "Projects", title: "Job scheduler", href: "/b", words: "Go Kafka etcd" },
]
const found = (q: string) => search(entries, q).map((h) => h.href)

test("search needs every word, in any order", () => {
  assert.deepEqual(found("mcp server"), ["/a"])
  assert.deepEqual(found("traffic mcp"), ["/a"])
  assert.deepEqual(found("mcp kafka"), [])
  assert.deepEqual(found("   "), [])
})

test("search finds text inside articles, other word endings, and small typos", () => {
  assert.deepEqual(found("idempotency"), ["/a#1"])
  assert.deepEqual(found("retry"), ["/a#1"])
  assert.deepEqual(found("idempotncy retry"), ["/a#1"])
  assert.deepEqual(found("sheduler"), ["/b"])
  assert.match(search(entries, "retry")[0].quote ?? "", /retries happen/)
})

test("one slip is forgiven, two are not", () => {
  assert.ok(nearly("kafka", "kafak"))
  assert.ok(nearly("kafka", "kafa"))
  assert.ok(!nearly("kafka", "kfkaa"))
})

test("highlighting keeps the text whole", () => {
  for (const q of ["mcp", "real t", "zzz", "a"]) {
    assert.equal(pieces(entries[0].title, q).map((p) => p.text).join(""), entries[0].title)
  }
  assert.deepEqual(pieces("Job scheduler", "sched").filter((p) => p.hit).map((p) => p.text), ["sched"])
})

test("damaged settings fall back, and wild numbers are pulled into range", () => {
  assert.deepEqual(parse(null), defaults)
  assert.deepEqual(parse("not json"), defaults)
  assert.deepEqual(parse("null"), defaults)
  const r = parse(JSON.stringify({ face: "toString", size: 900, leading: "x", page: "paper", justify: 1 }))
  assert.equal(r.face, defaults.face)
  assert.equal(r.size, 28)
  assert.equal(r.leading, defaults.leading)
  assert.equal(r.page, "paper")
  assert.equal(r.justify, false)
})

test("highlights that touch become one, and can be taken away", () => {
  const two = addMark(addMark([], { block: 2, from: 5, to: 10 }), { block: 2, from: 8, to: 20 })
  assert.deepEqual(two, [{ block: 2, from: 5, to: 20 }])
  assert.equal(addMark(two, { block: 3, from: 5, to: 20 }).length, 2)
  assert.deepEqual(removeMarks(two, { block: 2, from: 6, to: 7 }), [])
  assert.deepEqual(parseMarks('[{"block":1,"from":4,"to":2},{"block":-1}]'), [])
  assert.deepEqual(parseMarks("{"), [])
})

test("covers next to each other never match, and older ones never change", () => {
  const list = Array.from({ length: 14 }, (_, i) => ({ slug: `article-${i}` }))
  const all = makeCovers(list)
  for (let i = 1; i < all.length; i++) {
    assert.notEqual(all[i].ground, all[i - 1].ground)
    assert.notEqual(all[i].lines[0].d, all[i - 1].lines[0].d)
  }
  assert.equal(new Set(all.slice(0, 8).map((c) => c.ground)).size, 8)
  assert.deepEqual(makeCovers(list.slice(0, 5)), all.slice(0, 5))
})

test("the map keeps every block inside its frame", () => {
  const s = drawSkeleton([{ kind: "h2", top: 0, height: 40, last: 0.5 }, { kind: "text", top: 60, height: 940, last: 0.4 }], 100, 500, 1000)
  const ys = [...(s.heads + s.lines).matchAll(/M[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]))
  assert.ok(ys.length > 20)
  assert.ok(Math.min(...ys) >= 0 && Math.max(...ys) <= 500)
})
