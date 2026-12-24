import fs from "node:fs"
import path from "node:path"
import Image from "next/image"
import { site } from "@/data/site"

const names = ["portrait.jpg", "portrait.jpeg", "portrait.png", "portrait.webp", "portrait.avif"]

/** Shows public/portrait.jpg (or .jpeg, .png, .webp, .avif). Replace the file to change the photo. */
export function Portrait({ sizes, className, priority }: { sizes: string; className?: string; priority?: boolean }) {
  const file = names.find((name) => fs.existsSync(path.join(process.cwd(), "public", name)))
  if (!file) return null
  return (
    <div className={className} style={{ position: "relative", overflow: "hidden" }}>
      <Image src={`/${file}`} alt={`Portrait of ${site.name}`} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
    </div>
  )
}
