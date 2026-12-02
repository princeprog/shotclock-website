import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="wrap fallback-page">
      <h1 className="error-title">Page not found</h1>
      <p className="mt-3 text-muted-foreground">This league or season isn’t published, or the address has changed.</p>
      <Button asChild className="mt-8"><Link href="/leagues">Find your league</Link></Button>
    </main>
  )
}
