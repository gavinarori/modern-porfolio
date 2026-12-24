# Gavin Arori, portfolio

```bash
npm install
npm run dev      # http://localhost:3000
```

Needs Node 22 or newer. `npm run build` makes the production version. `npm test` checks the rules behind
the simulations, the search, the covers and the reading settings.

To put it online, push this folder to the repository your Vercel project already uses. There are no
settings or environment variables to add.

## Things you'll change

| To change | Do this |
| --- | --- |
| **Your photo** | Replace `public/portrait.jpg` (`.png`, `.webp` and `.avif` work too). A 4:5 portrait fits best. |
| **The photo on the phone** | `public/hero`. Three pictures work together, so change them as a set: `phone-on.webp` (the hand, with the photo on the screen), `phone-off.webp` (the same, with a black screen) and `photo.webp` (the photo alone, which lifts out of the phone on scroll). |
| **An article** | Copy `content/articles/_template.mdx`, rename it without the `_`, and write. The file name becomes the link. |
| **A post on X** | Paste its link and first line at the top of `posts` in `data/elsewhere.ts`. It appears as a real embed, and the date is read from the link. |
| **A video** | Add it to `videos` in the same file. |
| **Sitecraft templates** | `data/sitecraft.ts`, with the screenshot in `public/sitecraft`. |
| **The opening layers** | `data/layers.ts` for the words, `components/layers/plates.tsx` for the drawings. |
| **A system or case study** | `data/systems.ts`. Add `source: "https://github.com/..."` to show a GitHub link, or `links` for live pages. |
| **Jobs, education, skills** | `data/career.ts` |
| **Email, links, site address** | `data/site.ts` |

## Articles

Articles can hold tables, highlighted code, `mermaid` diagrams (drawn when the site builds, so they cost
readers nothing) and simulations. Put any of these on a line of its own:

| Article | Simulations |
| --- | --- |
| WebSockets | `<Handshake />` `<HubRoom />` `<ConnectionCost />` `<RoadToMillion />` |
| Unique IDs | `<AskTheDatabase />` `<TwoNumbers />` `<CodeFactory />` `<CrashCounter />` |
| Data pipeline | `<Replay />` `<Contract />` `<FraudWindow />` `<WatermarkTradeoff />` |
| MCP server | `<LostReply />` `<TwoSessions />` `<SignIns />` `<RoutingBug />` |
| Job scheduler | `<SchedulerDemo />` |

A new one is a component in `components/exhibits`, added to the list in `lib/mdx.tsx`.

**Covers.** Every article gets its own cover without you doing anything, and it never matches the one before
it. To choose instead, add a line to the top of the article:

```yaml
cover: { art: "waves", ground: "#005f4d" }
```

`art` can be `waves`, `hub`, `lanes`, `split`, `rings` or `steps`. `ground`, `light` and `accent` take any
colour. The cover is the book in the lists, the top of the article and the picture people see when it's shared.

Search, the link preview, the RSS feed and the sitemap pick up a new article by themselves.

## Design

One typeface (Inter), one blue, and greys. Screenshots and article covers bring all the other colour. The site
moves by the same numbers as Sitecraft's Editorial preset. Everything, including dark mode, is set at the top
of `app/globals.css`.

- `components/layers` is the opening scene: the phone, the photo and the layers. It follows the scroll, and lies flat for people who ask for less motion.
- `components/reader` is everything around an article: the map, text settings, listening, focus, highlights
  and picking up where you left off. A reader's choices stay in their own browser.
- `components/search` is the search box. `lib/search-index.ts` decides what it can find.
- `lib/sims.ts` and `lib/scheduler-sim.ts` are the simulations' rules with no browser code, so they can be tested.

The fonts are under the Open Font License (`app/fonts/LICENSES.txt`).
