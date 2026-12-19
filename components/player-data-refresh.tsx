'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// A final score doesn't change, but its players' publication permissions can.
export function PlayerDataRefresh() {
  const router = useRouter()
  useEffect(() => {
    const refresh = () => { if (!document.hidden) router.refresh() }
    const restore = (event: PageTransitionEvent) => { if (event.persisted) refresh() }
    const interval = setInterval(refresh, 15_000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', restore)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', restore)
    }
  }, [router])
  return null
}
