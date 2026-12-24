import { evaluate } from "@mdx-js/mdx"
import type { ComponentProps } from "react"
import * as runtime from "react/jsx-runtime"
import rehypePrettyCode from "rehype-pretty-code"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import { CodeBlock } from "@/components/reader/code-block"
import { Diagram } from "@/components/diagram"
import { AskTheDatabase } from "@/components/exhibits/ask-the-database"
import { Contract } from "@/components/exhibits/contract"
import { CrashCounter } from "@/components/exhibits/crash-counter"
import { FraudWindow } from "@/components/exhibits/fraud-window"
import { Handshake } from "@/components/exhibits/handshake"
import { HubRoom } from "@/components/exhibits/hub-room"
import { LostReply } from "@/components/exhibits/lost-reply"
import { Replay } from "@/components/exhibits/replay"
import { RoadToMillion } from "@/components/exhibits/road-to-million"
import { SignIns } from "@/components/exhibits/sign-ins"
import { TwoNumbers } from "@/components/exhibits/two-numbers"
import { TwoSessions } from "@/components/exhibits/two-sessions"
import { CodeFactory } from "@/components/exhibits/code-factory"
import { ConnectionCost } from "@/components/exhibits/connection-cost"
import { RoutingBug } from "@/components/exhibits/routing-bug"
import { WatermarkTradeoff } from "@/components/exhibits/watermark-tradeoff"
import { SchedulerDemo } from "@/components/scheduler-demo"

type Tree = { type: string; lang?: string; value?: string; children?: Tree[] }

/** Turns ```mermaid blocks into <Diagram source="..." /> before code highlighting sees them. */
function remarkDiagrams() {
  const walk = (node: Tree) => {
    node.children = node.children?.map((child) => {
      if (child.type === "code" && child.lang === "mermaid") {
        return {
          type: "mdxJsxFlowElement", name: "Diagram", children: [],
          attributes: [{ type: "mdxJsxAttribute", name: "source", value: child.value }],
        } as Tree
      }
      walk(child)
      return child
    })
  }
  return walk
}

const components = {
  Diagram, SchedulerDemo,
  AskTheDatabase, CodeFactory, ConnectionCost, Contract, CrashCounter, FraudWindow, Handshake, HubRoom, LostReply,
  Replay, RoadToMillion, RoutingBug, SignIns, TwoNumbers, TwoSessions, WatermarkTradeoff,
  a: ({ href = "", ...rest }: ComponentProps<"a">) =>
    /^https?:/.test(href) ? <a href={href} target="_blank" rel="noreferrer" {...rest} /> : <a href={href} {...rest} />,
  pre: CodeBlock,
  h2: ({ children, ...rest }: ComponentProps<"h2">) => <h2 {...rest}>{children}<a className="anchor" href={`#${rest.id}`} aria-label="Link to this section" /></h2>,
  h3: ({ children, ...rest }: ComponentProps<"h3">) => <h3 {...rest}>{children}<a className="anchor" href={`#${rest.id}`} aria-label="Link to this section" /></h3>,
  // An empty corner cell isn't a heading, and shouldn't be announced as one.
  th: ({ children, ...rest }: ComponentProps<"th">) => (children ? <th {...rest}>{children}</th> : <td {...rest} />),
  table: (props: ComponentProps<"table">) => <div className="scroller" tabIndex={0} role="region" aria-label="Table"><table {...props} /></div>,
}

export async function renderMdx(source: string) {
  const { default: Content } = await evaluate(source, {
    ...(runtime as unknown as Parameters<typeof evaluate>[1]),
    remarkPlugins: [remarkGfm, remarkDiagrams],
    rehypePlugins: [
      rehypeSlug,
      [rehypePrettyCode, { theme: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" }, keepBackground: false, defaultLang: "text" }],
    ],
  })
  return <Content components={components} />
}
