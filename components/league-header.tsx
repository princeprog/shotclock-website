import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Suspense } from 'react'
import type { Division, League, Season } from '@/lib/api'
import { seasonDates } from '@/lib/format'
import { DivisionSelect } from '@/components/division-select'
import { LeagueTabs } from '@/components/league-tabs'
import { SeasonSwitcher } from '@/components/season-switcher'
import { StatusPill } from '@/components/status-pill'

export function LeagueHeader({ league, season, seasons, divisions = [], defaultDivision = null }: {
  league: League
  season?: Season
  seasons: Season[]
  divisions?: Division[]
  defaultDivision?: string | null
}) {
  const details = [league.location, league.organization, season && seasonDates(season.startDate, season.endDate)].filter(Boolean)
  return (
    <header>
      <div className="season-banner">
        <div className="wrap">
          <Link href="/leagues" className="season-back"><ArrowLeft size={15} /> League directory</Link>
          <div className="season-heading">
            <div>
              <h1 className="league-title">{league.name}</h1>
              <p className="season-details">{details.join(' · ')}</p>
            </div>
            {season && <div className="season-controls">
              <SeasonSwitcher league={league.slug} season={season.slug} seasons={seasons} />
              <Suspense fallback={null}><DivisionSelect divisions={divisions} defaultDivision={defaultDivision} /></Suspense>
              <StatusPill status={season.status} />
            </div>}
          </div>
        </div>
      </div>
      {season && <div className="season-nav"><Suspense fallback={<div className="h-14" />}>
        <LeagueTabs league={league.slug} season={season.slug} />
      </Suspense></div>}
    </header>
  )
}
