import { postDate, postId, posts, videos } from "@/data/elsewhere"
import { formatDate } from "@/lib/articles"
import styles from "./elsewhere.module.css"
import { XPost } from "./x-post"

/** What Gavin publishes on X and YouTube. */
export function Elsewhere() {
  return (
    <>
      <section className={styles.part} aria-labelledby="on-x">
        <div className={styles.head}>
          <h2 id="on-x">Shorter thoughts, on X</h2>
          <a className="link" href="https://x.com/gavinogwanwa" target="_blank" rel="noreferrer">Follow @gavinogwanwa</a>
        </div>
        <div className={styles.posts}>
          {posts.map((p) => {
            const date = postDate(p.url)
            return <XPost key={p.url} id={postId(p.url)} url={p.url} text={p.text} date={date ? formatDate(date) : ""} />
          })}
        </div>
      </section>
      <section className={styles.part} aria-labelledby="on-youtube">
        <div className={styles.head}>
          <h2 id="on-youtube">Longer ones, on YouTube</h2>
          <a className="link" href="https://www.youtube.com/@ssitecraft" target="_blank" rel="noreferrer">See the channel</a>
        </div>
        <ul className={styles.videos}>
          {videos.map((v) => <li key={v.id}><a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer">{v.title}</a></li>)}
        </ul>
      </section>
    </>
  )
}
