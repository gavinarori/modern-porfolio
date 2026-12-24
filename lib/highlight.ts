import { codeToHtml, bundledLanguages } from "shiki"

const alias: Record<string, string> = { js: "javascript", ts: "typescript", py: "python", golang: "go", shell: "bash", curl: "bash" }

export async function highlight(code: string, language: string) {
  const name = alias[language] ?? language
  const html = await codeToHtml(code, { lang: name in bundledLanguages ? name : "text", themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" }, defaultColor: false })
  return html.replace(/<pre[^>]*>/, '<pre tabindex="0">').replace("<code>", '<code data-theme="light dark">')
}
