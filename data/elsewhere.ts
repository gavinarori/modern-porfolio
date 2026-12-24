// Writing and videos that live on other sites.

/**
 * Posts on X, shown as real embedded posts. To add one, paste its link at the
 * top with its first line. The line is what people see if X is slow or blocked,
 * and it's what search looks through.
 * The date is worked out from the number in the link, so you don't type it.
 */
export const posts: { url: string; text: string }[] = [
  {
    url: "https://x.com/gavinogwanwa/status/2134609564066582560",
    text: "Understanding SOLID: The Five Rules of Flexible Code",
  },
  {
    url: "https://x.com/gavinogwanwa/status/2130010530782105889",
    text: "Simply put, scaling is making room for growth without breaking your application or slowing things down.",
  },
]

/** `id` is the part after `watch?v=` in the link. */
export const videos: { id: string; title: string }[] = [
  { id: "bA9SorKvpXE", title: "Database Sharding: The Technique That Lets Databases Scale" },
  { id: "gyUTU5SVsXs", title: "I Built an MCP Server That Survives Real Traffic (TypeScript)" },
]

export const postId = (url: string) => url.match(/(\d{10,})/)?.[1] ?? ""

// X numbers its posts with Snowflake IDs: the milliseconds since 4 November
// 2010 sit above the lowest 22 bits.
const X_EPOCH = 1_288_834_974_657n

export function postDate(url: string) {
  const id = postId(url)
  return id ? new Date(Number((BigInt(id) >> 22n) + X_EPOCH)) : null
}
