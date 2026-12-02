'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { seasonHref } from '@/lib/routes'

const TABS = [['', 'Overview'], ['schedule', 'Schedule'], ['standings', 'Standings'], ['stats', 'Stats'], ['teams', 'Teams']] as const

export function LeagueTabs({ league, season }: { league: string; season: string }) {
  const pathname = usePathname()
  const division = useSearchParams().get('division') ?? undefined
  const section = pathname.slice(`/leagues/${league}/${season}`.length).split('/')[1] ?? ''
  return (
    <nav aria-label="Season" className="wrap season-tabs">
      {TABS.map(([tab, label]) => (
        <Link key={tab} href={seasonHref(league, season, tab, { division })}
          aria-current={section === tab || (section === 'games' && tab === 'schedule') ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
