import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { getDirectory, getGames, getStandings } from '@/lib/api'
import { requestTime } from '@/lib/clock'
import { accessLink, loginUrl } from '@/lib/site'
import { Button } from '@/components/ui/button'
import { LeagueSearch } from '@/components/league-search'
import { HowItWorks } from '@/components/landing/how-it-works'
import { LeagueShowcase } from '@/components/landing/league-showcase'
import { CourtsideGallery } from '@/components/landing/courtside-gallery'
import { SeasonPreview } from '@/components/landing/season-preview'
import { Faq1 } from '@/components/faq1'

export const metadata: Metadata = {
  title: { absolute: 'Shotclock — Local basketball leagues' },
  description: 'Find your basketball league, see final scores and follow the standings on Shotclock.',
}

export default async function LandingPage() {
  const directory = await getDirectory(undefined, 1).catch(() => null)
  const league = directory?.items[0]
  const [games, standings] = league?.divisionCount
    ? await Promise.all([
        getGames(league.slug, league.season.slug, {}).catch(() => null),
        getStandings(league.slug, league.season.slug).catch(() => null),
      ])
    : [null, null]
  const now = requestTime()
  const result = games?.games.findLast((game) => game.status === 'completed')
  const fixture = games?.games.find(
    (game) => game.status === 'scheduled' && game.scheduledAt && Date.parse(game.scheduledAt) >= now,
  )

  return (
    <main>
      <section className="landing-hero" aria-labelledby="hero-heading">
        <div className="wrap hero-intro">
          <SeasonPreview
            league={league}
            result={result}
            fixture={fixture}
            directoryAvailable={!!directory}
            gamesAvailable={!league?.divisionCount || !!games}
            standingsAvailable={!league?.divisionCount || !!standings}
            leaders={
              standings?.rows.slice(0, 3).map(({ rank, team, wins, losses }) => ({ rank, team, wins, losses })) ?? []
            }
            division={standings?.division.name}
          />
          <h1 id="hero-heading">
            A home for
            <br />
            your basketball league.
          </h1>
          <p>Schedules, scores and standings for the people who play, run and follow local basketball.</p>
          <div className="hero-actions">
            <Button asChild variant="secondary" className="rounded-full">
              <a href={accessLink.href}>
                {accessLink.label} <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
              </a>
            </Button>
            <Button asChild className="rounded-full">
              <Link href="/leagues">
                Find a league <ArrowUpRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
        <CourtsideGallery teams={standings?.rows.map(({ team }) => team) ?? []} />
      </section>
      <section id="for-families" className="league-band">
        <div className="wrap landing-section">
          <div className="section-bar">
            <div>
              <h2>Find your league</h2>
              <p>Search by league, team or city.</p>
            </div>
            <LeagueSearch />
          </div>
          {directory ? (
            <LeagueShowcase leagues={directory.items.slice(0, 6)} />
          ) : (
            <p className="empty-line">League listings are temporarily unavailable.</p>
          )}
          <Link href="/leagues" className="inline-action">
            Full directory <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <section id="how-it-works" className="wrap landing-section">
        <div className="section-bar">
          <h2>League management tools</h2>
          <a href={accessLink.href} className="inline-action">
            {accessLink.label} <ArrowUpRight aria-hidden="true" size={16} />
          </a>
        </div>
        <HowItWorks />
        <p id="organizer-access" tabIndex={-1} className="mt-6 scroll-mt-6 text-muted-foreground">
          Organizer access is by invitation. Follow the link in your invitation email to set up your account.{' '}
          Already have access? <a href={loginUrl} className="font-semibold text-ink underline">Log in</a>
        </p>
      </section>
      <Faq1 />
    </main>
  )
}
