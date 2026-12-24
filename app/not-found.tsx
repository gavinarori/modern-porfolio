import Link from "next/link"

export default function NotFound() {
  return (
    <div className="wrap chapter" style={{ textAlign: "center" }}>
      <h1>This page isn’t here.</h1>
      <p className="lead" style={{ margin: "20px auto 0", maxWidth: "28em" }}>The link may be old or mistyped.</p>
      <p style={{ marginTop: 28 }}><Link href="/" className="button">Go to the home page</Link></p>
    </div>
  )
}
