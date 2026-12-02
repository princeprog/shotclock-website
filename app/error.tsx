'use client'

import { Button } from '@/components/ui/button'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="wrap fallback-page">
      <h1 className="error-title">League data didn’t load</h1>
      <p className="mt-3 text-muted-foreground">Shotclock couldn’t be reached just now. Try again in a moment.</p>
      <Button type="button" onClick={reset} className="mt-8">Try again</Button>
    </main>
  )
}
