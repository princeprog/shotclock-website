import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import { getDirectory, getUpcoming, type DirectoryLeague, type UpcomingGame } from '@/lib/api'
import { LeagueSearch } from '@/components/league-search'
import { EmptyState } from '@/components/empty-state'
import { FollowMark } from '@/components/follow-mark'
import { FollowedNextGame } from '@/components/followed-next-game'
import { SectionHeading } from '@/components/section-heading'
import { StatusPill } from '@/components/status-pill'
import { TeamBadge } from '@/components/team-badge'
import { When } from '@/components/when'
import { adminUrl } from '@/lib/site'
import { seasonHref } from '@/lib/routes'

type Props = { searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q
  return typeof q === 'string' && q.trim() ? { title: `Search: ${q.trim()}`, robots: { index: false } } : { title: 'Find your league' }
}

function LeagueRow({ league }: { league: DirectoryLeague }) {
  const { season, teamCount, divisionCount } = league
  return (
    <li>
      <Link className="directory-row" href={seasonHref(league.slug, season.slug)}>
        <div><h3>{league.name}</h3><p>{[league.location, league.organization].filter(Boolean).join(' · ')}</p></div>
        <div><strong>{season.name}</strong><p>{teamCount} {teamCount === 1 ? 'team' : 'teams'} · {divisionCount} {divisionCount === 1 ? 'division' : 'divisions'}</p></div>
        <StatusPill status={season.status} /><ArrowUpRight aria-hidden="true" />
      </Link>
    </li>
  )
}

function UpcomingTile({ game }: { game: UpcomingGame }) {
  return (
    <li className="tile relative w-72 shrink-0 p-4">
      <p className="truncate text-[0.8125rem] font-semibold text-muted-foreground">
        <Link href={seasonHref(game.league.slug, game.season.slug, 'schedule', { division: game.division.id })} className="after:absolute after:inset-0 after:rounded-[18px]">{game.league.name}</Link>
      </p>
      <p className="mt-0.5 text-sm font-semibold text-ink tabular">{game.scheduledAt && <When iso={game.scheduledAt} timeZone={game.league.timeZone} />}</p>
      <div className="mt-3 space-y-1">
        {[game.home, game.away].map((side) => (
          <p key={side.id} data-team={side.teamId} className="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1 text-[0.9375rem] font-semibold text-ink">
            <TeamBadge name={side.name} abbreviation={side.abbreviation} size="sm" /><span className="truncate">{side.name}</span><FollowMark teamId={side.teamId} />
          </p>
        ))}
      </div>
      <p className="mt-2 truncate text-sm text-muted-foreground">{game.division.name}{game.venue ? ` · ${game.venue.name}` : ''}</p>
    </li>
  )
}

export default async function DirectoryPage({ searchParams }: Props) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 80) : ''
  const page = Math.max(1, Math.min(10000, Number.parseInt(typeof params.page === 'string' ? params.page : '1', 10) || 1))
  const [directory, upcoming] = await Promise.all([getDirectory(q || undefined, page), !q && page === 1 ? getUpcoming(8) : Promise.resolve([])])
  const pageHref = (target: number) => `/leagues?${new URLSearchParams({ ...(q ? { q } : {}), ...(target > 1 ? { page: String(target) } : {}) })}`
  return (
    <main className="directory">
      <header className="directory-head">
        <div className="wrap directory-intro">
          <h1 className="directory-title">League directory</h1>
          <p>Schedules, scores and standings from published basketball leagues.</p>
          <LeagueSearch query={q} />
        </div>
      </header>
      <div className="wrap directory-body">

      <FollowedNextGame games={upcoming} />

      {upcoming.length > 0 && (
        <section aria-labelledby="coming-up" className="mt-8">
          <SectionHeading id="coming-up" title="Coming up this week" />
          <ul className="scroll-rail -mx-4 flex gap-3.5 px-4 pb-1 sm:mx-0 sm:px-0">{upcoming.map((game) => <UpcomingTile key={game.id} game={game} />)}</ul>
        </section>
      )}

      <section aria-labelledby="leagues" className="mt-8">
        <SectionHeading id="leagues" title={q ? `Leagues matching “${q}”` : 'Leagues'}>
          {q && <Link href="/leagues" className="text-sm font-semibold text-orange-ink hover:underline">Clear search</Link>}
        </SectionHeading>
        {directory.items.length ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{directory.total} {directory.total === 1 ? 'league' : 'leagues'}</p>
            <ul className="directory-list">{directory.items.map((league) => <LeagueRow key={league.slug} league={league} />)}</ul>
            {directory.totalPages > 1 && (
              <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4 text-sm">
                {page > 1 ? <Link href={pageHref(page - 1)} className="rounded-xl bg-surface px-4 py-2.5 font-semibold hover:bg-wash">Previous</Link> : <span />}
                <span className="text-muted-foreground tabular">Page {page} of {directory.totalPages}</span>
                {page < directory.totalPages ? <Link href={pageHref(page + 1)} className="rounded-xl bg-surface px-4 py-2.5 font-semibold hover:bg-wash">Next</Link> : <span />}
              </nav>
            )}
          </>
        ) : q ? (
          <EmptyState title="No leagues found">Check the spelling, or search for a team or city instead.</EmptyState>
        ) : (
          <EmptyState title="No leagues are published yet">
            Organizers can publish a league from <a href={adminUrl} className="font-semibold text-orange-ink underline">Shotclock</a> under Leagues → Website settings.
          </EmptyState>
        )}
      </section>
      </div>
    </main>
  )
}
