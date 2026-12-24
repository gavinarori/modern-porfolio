// Highlights a reader makes. Each one is a paragraph number and a range of
// characters inside it, so it survives a change of font, size or width.

export type Mark = { block: number; from: number; to: number }

/** Adds a highlight and joins it to any it touches. */
export function addMark(marks: Mark[], mark: Mark): Mark[] {
  let { from, to } = mark
  const rest = marks.filter((m) => {
    const touches = m.block === mark.block && m.from <= to && m.to >= from
    if (touches) {
      from = Math.min(from, m.from)
      to = Math.max(to, m.to)
    }
    return !touches
  })
  return [...rest, { block: mark.block, from, to }].sort((a, b) => a.block - b.block || a.from - b.from)
}

export const removeMarks = (marks: Mark[], at: Mark) =>
  marks.filter((m) => m.block !== at.block || m.to <= at.from || m.from >= at.to)

export const touches = (marks: Mark[], at: Mark) => marks.some((m) => m.block === at.block && m.to > at.from && m.from < at.to)

export function parseMarks(saved: string | null): Mark[] {
  try {
    const list: unknown = JSON.parse(saved ?? "[]")
    if (!Array.isArray(list)) return []
    return list.filter((m): m is Mark => [m?.block, m?.from, m?.to].every((v) => Number.isInteger(v) && v >= 0) && m.to > m.from)
  } catch {
    return []
  }
}
