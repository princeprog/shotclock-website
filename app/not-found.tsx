import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="wrap fallback-page">
      <h1 className="error-title">Page not found</h1>
      <p className="mt-3 text-muted">This league or season isn’t published, or the address has changed.</p>
      <Link href="/leagues" className="button primary mt-8">Find your league</Link>
    </main>
  )
}
