import { preview, previewSize } from "@/lib/preview"

export const size = previewSize
export const contentType = "image/png"
export const alt = "Gavin Arori. What you see, and what holds it up."

export default () => preview("What you see, and what holds it up.", "Software engineer and founder of Sitecraft.")
