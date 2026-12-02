import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeftIcon } from 'lucide-react'
import { getSeason, getTeam } from '@/lib/api'
import { formatAverage, formatPct, formatSignedAverage } from '@/lib/format'
import { requestTime } from '@/lib/clock'
import { FollowButton } from '@/components/follow'
import { FormGuide, Streak } from '@/components/form-guide'
import { GameList } from '@/components/game-row'
import { PlayerStatsTable } from '@/components/player-stats'
import { TeamBadge } from '@/components/team-badge'
import { TileHeader } from '@/components/tile-header'
import { ordinal } from '@/lib/ordinal'
import { gameHref, seasonHref, teamHref } from '@/lib/routes'

type Props = { params: Promise<{ league: string; season: string; team: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { league, season, team } = await params
  const [detail, data] = await Promise.all([getSeason(league, season), getTeam(league, season, team)])
  return { title: `${data.team.name} · ${detail.season.name} · ${detail.league.name}` }
}

export default async function TeamPage({ params }: Props) {
  const { league: leagueSlug, season: seasonSlug, team: teamId } = await params
  const [{ league, season }, data] = await Promise.all([getSeason(leagueSlug, seasonSlug), getTeam(leagueSlug, seasonSlug, teamId)])
  const { team, standing, stats, games, division, players } = data
  const now = requestTime()
  const upcoming = games.filter((game) => game.status !== 'completed')
  const results = games.filter((game) => game.status === 'completed').reverse()
  const ranked = standing.gamesPlayed > 0
  const facts: [string, React.ReactNode][] = [
    ['Record', `${stats.wins}–${stats.losses}`],
    ['Win %', formatPct(stats.winPct)],
    ['Points per game', formatAverage(stats.pointsPerGame)],
    ['Allowed per game', formatAverage(stats.allowedPerGame)],
    ['Average margin', formatSignedAverage(stats.averageMargin)],
    ['Home', `${stats.home.wins}–${stats.home.losses}`],
    ['Away', `${stats.away.wins}–${stats.away.losses}`],
    ['Streak', <Streak key="streak" value={stats.streak} />],
  ]
  return (
    <div className="space-y-3.5">
      <Link href={seasonHref(league.slug, season.slug, 'teams', { division: division.id })} className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-ink hover:underline">
        <ArrowLeftIcon aria-hidden="true" className="size-4" />All {division.name} teams
      </Link>
      <section className="team-heading flex flex-wrap items-center gap-4 p-5 sm:p-6">
        <TeamBadge name={team.name} abbreviation={team.abbreviation} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="section-title">{team.name}</h2>
          <p className="mt-1 text-muted-foreground">{division.name}{ranked && <> · {ordinal(standing.rank)} of {division.teamCount}</>}</p>
        </div>
        {stats.lastFive.length > 0 && <div className="text-sm text-muted-foreground"><p className="mb-1">Last five</p><FormGuide results={stats.lastFive} /></div>}
        <FollowButton teamId={team.teamId} teamName={team.name} />
      </section>
      <dl className="team-record grid grid-cols-2 sm:grid-cols-4">
        {facts.map(([label, value]) => (
          <div key={label} className="px-4 py-3.5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-[1.375rem] font-extrabold tracking-[-0.02em] text-ink tabular">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-3.5 lg:grid-cols-2">
        <section aria-labelledby="team-upcoming" className="tile overflow-hidden pt-5">
          <TileHeader id="team-upcoming" title="Upcoming games" className="px-5" />
          <GameList games={upcoming} timeZone={league.timeZone} now={now} teamHref={(id) => teamHref(league.slug, season.slug, id)} gameHref={(id) => gameHref(league.slug, season.slug, id)} empty="No upcoming games are scheduled." />
        </section>
        <section aria-labelledby="team-results" className="tile overflow-hidden pt-5">
          <TileHeader id="team-results" title="Results" className="px-5" />
          <GameList games={results} timeZone={league.timeZone} now={now} teamHref={(id) => teamHref(league.slug, season.slug, id)} gameHref={(id) => gameHref(league.slug, season.slug, id)} empty="No final scores yet." />
        </section>
      </div>
      {players.length > 0 && <PlayerStatsTable players={players} league={league.slug} season={season.slug} title="Player stats" showTeam={false} />}
    </div>
  )
}
