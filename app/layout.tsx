import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import type { ReactNode } from "react"
import { Search } from "@/components/search/search"
import { SiteFooter } from "@/components/site-footer"
import { SiteNav } from "@/components/site-nav"
import { site } from "@/data/site"
import { readingScript } from "@/lib/reading"
import { themeScript } from "@/lib/theme"
import "./globals.css"

const inter = localFont({
  src: [
    { path: "./fonts/inter.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/inter-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-inter",
})
const code = localFont({ src: "./fonts/jetbrains-mono.woff2", variable: "--font-code", weight: "100 800", preload: false })
// Only fetched once someone opens the text settings of an article.
const literata = localFont({ src: [{ path: "./fonts/literata.woff2", style: "normal" }, { path: "./fonts/literata-italic.woff2", style: "italic" }], variable: "--font-literata", weight: "200 900", preload: false })
const source = localFont({ src: [{ path: "./fonts/source-serif.woff2", style: "normal" }, { path: "./fonts/source-serif-italic.woff2", style: "italic" }], variable: "--font-source", weight: "200 900", preload: false })
const atkinson = localFont({ src: [{ path: "./fonts/atkinson.woff2", style: "normal" }, { path: "./fonts/atkinson-italic.woff2", style: "italic" }], variable: "--font-atkinson", weight: "200 800", preload: false })
const lexend = localFont({ src: "./fonts/lexend.woff2", variable: "--font-lexend", weight: "100 900", preload: false })
const cover = localFont({ src: "./fonts/cover.woff2", variable: "--font-cover", weight: "700" })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { type: "website", siteName: site.name, locale: "en_GB" },
  twitter: { card: "summary_large_image", creator: "@gavinogwanwa" },
}

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={[inter, code, cover, literata, source, atkinson, lexend].map((f) => f.variable).join(" ")} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: `${themeScript};${readingScript}` }} />
        <a href="#main" className="skip">Skip to the content</a>
        <SiteNav name={site.name} />
        <main id="main">{children}</main>
        <SiteFooter />
        <Search />
      </body>
    </html>
  )
}
