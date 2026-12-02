'use client'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap fallback-page">
      <h1 className="error-title">League data didn’t load</h1>
      <p className="mt-3 text-muted">Shotclock couldn’t be reached just now. Try again in a moment.</p>
      <button type="button" onClick={reset} className="button primary mt-8">Try again</button>
    </main>
  )
}
