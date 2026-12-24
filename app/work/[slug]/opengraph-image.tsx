import { system, systems } from "@/data/systems"
import { preview, previewSize } from "@/lib/preview"

export const size = previewSize
export const contentType = "image/png"
export const alt = "A system built by Gavin Arori"
export const generateStaticParams = () => systems.map(({ slug }) => ({ slug }))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const s = system((await params).slug)!
  return preview(s.name, s.line)
}
