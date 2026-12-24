import assert from "node:assert/strict"
import { test } from "node:test"
import { acceptKey, appendTurn, asking, bits, capacity, clientFrame, compose, crash, deliver, freshCounter, inWindow, issue, repeats, signIns, signing, xor } from "../lib/sims.ts"

test("the handshake matches the worked example in RFC 6455", async () => {
  assert.equal(await acceptKey("dGhlIHNhbXBsZSBub25jZQ=="), "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=")
})

test("a masked “Hello” matches the frame in RFC 6455, and unmasks again", () => {
  const f = clientFrame("Hello", [0x37, 0xfa, 0x21, 0x3d])
  assert.deepEqual([...f.head, ...f.mask, ...f.masked], [0x81, 0x85, 0x37, 0xfa, 0x21, 0x3d, 0x7f, 0x9f, 0x4d, 0x51, 0x58])
  assert.equal(new TextDecoder().decode(new Uint8Array(xor(f.masked, f.mask))), "Hello")
})

test("the file limit bites first, then memory, and tuning everything passes a million on 16 GB", () => {
  assert.deepEqual([capacity({ memory: 16, pooled: false, kernel: false, files: false }).holds, capacity({ memory: 16, pooled: false, kernel: false, files: false }).stoppedBy], [4096, "files"])
  assert.equal(capacity({ memory: 16, pooled: false, kernel: false, files: true }).stoppedBy, "memory")
  assert.ok(capacity({ memory: 16, pooled: true, kernel: false, files: true }).holds < 1_000_000)
  assert.ok(capacity({ memory: 16, pooled: true, kernel: true, files: true }).holds > 1_000_000)
})

test("asking a database stops growing, and signing doesn't", () => {
  assert.equal(asking(10, true), signing(10))
  assert.equal(asking(50, true), asking(40, true))
  assert.equal(asking(50, false), 0)
  assert.ok(signing(50) > signing(40))
})

test("numbers from different servers never meet", () => {
  const seen = new Set<number>()
  for (let s = 0; s < 50; s++) for (let c = 0; c < 200; c++) seen.add(compose(s, c))
  assert.equal(seen.size, 50 * 200)
  assert.equal(bits(compose(7, 5), 6), bits(7, 6))
})

test("only skipping ahead survives a crash at any moment", () => {
  for (let used = 1; used < 60; used++) {
    const after = (p: "memory" | "resume" | "skip") => repeats(issue(crash(issue(freshCounter, used), p), 25).issued)
    assert.ok(after("memory") > 0)
    assert.equal(after("skip"), 0)
    if (used % 10) assert.ok(after("resume") > 0)
  }
})

test("a counter that skips ahead survives several crashes in a row", () => {
  let c = issue(freshCounter, 14)
  for (let i = 0; i < 6; i++) c = issue(crash(c, "skip"), 6)
  assert.equal(repeats(c.issued), 0)
})

test("a repeated write is saved once when it carries a key", () => {
  const turn = { key: "a", text: "Hi" }
  const once = appendTurn([], turn, true).history
  assert.equal(appendTurn(once, turn, true).history.length, 1)
  assert.equal(appendTurn(once, turn, false).history.length, 2)
})

test("a changed field passes through JSON as null and is stopped by Thrift", () => {
  assert.equal(deliver("json", "rename").got?.price, null)
  assert.equal(deliver("json", "drop").got?.userId, null)
  assert.ok(deliver("thrift", "rename").stopped)
  assert.ok(deliver("thrift", "drop").stopped)
  assert.equal(deliver("thrift", "none").stopped, undefined)
})

test("the window counts only what is inside it", () => {
  assert.equal(inWindow([0, 500, 1000, 1500], 1500, 1000), 2)
})

test("registering once lets everyone in", () => {
  assert.deepEqual(signIns(25, false), { registrations: 20, refused: 5, in: 20 })
  assert.deepEqual(signIns(25, true), { registrations: 1, refused: 0, in: 25 })
})
