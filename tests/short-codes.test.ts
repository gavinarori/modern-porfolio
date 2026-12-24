import assert from "node:assert/strict"
import { test } from "node:test"
import { SERVERS, shortCode } from "../lib/short-codes.ts"

test("fifty servers never hand out the same short code", () => {
  const seen = new Set<string>()
  for (let server = 0; server < SERVERS; server++)
    for (let counter = 0; counter < 2000; counter++) seen.add(shortCode(server, counter))
  assert.equal(seen.size, SERVERS * 2000)
})
