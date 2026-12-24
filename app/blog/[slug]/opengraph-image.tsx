import { getArticle, getArticles } from "@/lib/articles"
import { coverPreview, previewSize } from "@/lib/preview"

export const size = previewSize
export const contentType = "image/png"
export const alt = "Article by Gavin Arori"
export const generateStaticParams = () => getArticles().map(({ slug }) => ({ slug }))

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return coverPreview(getArticle((await params).slug)!)
}
