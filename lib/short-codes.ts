// The scheme from "50 Servers, Zero Collisions": a private counter, the
// server's own number in the last six bits, then a reversible shuffle.

const BITS = 41n // 7 base62 characters hold a little over 41 bits
const MASK = (1n << BITS) - 1n
const ODD = 1_580_030_173_459n // any odd number is reversible mod 2^41
const SALT = 987_654_321_987n
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"

export const SERVERS = 50

export function shortCode(server: number, counter: number, shuffle = true) {
  let n = (BigInt(counter) << 6n) | BigInt(server)
  if (shuffle) n = ((n * ODD) & MASK) ^ SALT
  let out = ""
  for (let i = 0; i < 7; i++) {
    out = ALPHABET[Number(n % 62n)] + out
    n /= 62n
  }
  return out
}
