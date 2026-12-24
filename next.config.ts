import type { NextConfig } from "next"

const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { qualities: [75, 90] },
  // Keep links from the previous site working.
  async redirects() {
    return [
      { source: "/library", destination: "/blog", permanent: true },
      { source: "/writing", destination: "/blog", permanent: false },
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/experience", destination: "/about", permanent: true },
      { source: "/resume.pdf", destination: "/about", permanent: false },
      { source: "/contact", destination: "/#contact", permanent: false },
    ]
  },
}

export default config
