import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react'
import type { Metadata } from 'next'
import { getDirectory, getUpcoming } from '@/lib/api'
import { Courtside } from '@/components/landing/courtside'
import { HowItWorks } from '@/components/landing/how-it-works'
import { LeagueShowcase } from '@/components/landing/league-showcase'
import { When } from '@/components/when'
import { seasonHref } from '@/lib/routes'
import { signupUrl } from '@/lib/site'

export const metadata: Metadata = { title: { absolute: 'Shotclock — Local basketball leagues' }, description: 'Run your basketball league, find the next tip-off and follow every result on Shotclock.' }

const questions = [
  ['Do fans need an account?', 'Anyone can browse published leagues, find games and check standings. Follow a team to highlight its games on this browser.'],
  ['Which seasons are public?', 'The organizer chooses when to publish a league. Visitors can browse its active and completed public seasons.'],
  ['Can I manage more than one league?', 'Yes. One organization can manage several leagues, each with its own divisions, seasons, teams and schedules.'],
  ['How are standings calculated?', 'Final regular-season scores determine the table, using the league’s tiebreakers. Forfeits count toward team records.'],
]

export default async function LandingPage() {
  const [directory, upcoming] = await Promise.all([getDirectory(undefined, 1).catch(() => null), getUpcoming(1).catch(() => [])])
  const game = upcoming[0]
  return <main>
    <section className="wrap cover">
      <div className="cover-copy">
        <p className="kicker"><span className="stripes" aria-hidden="true" /> Community basketball</p>
        <h1>Meet you<br />at <em>tip-off.</em></h1>
        <p className="cover-summary">Run the league. Follow your team. Get every schedule, score and standing straight from the scorer’s table.</p>
        <div className="hero-actions"><Link href="/leagues" className="button primary">Find a league <ArrowRight /></Link><a className="button outline" href={signupUrl}>Run a league <ArrowUpRight /></a></div>
      </div>
      <Courtside />
    </section>
    <section className="finder-band" id="for-families"><div className="wrap finder-inner">
      <div><h2>Find your team.</h2><p>Search by league, team or city.</p></div>
      <form action="/leagues" role="search"><label htmlFor="cover-search" className="sr-only">League, team or city</label><Search aria-hidden="true" /><input id="cover-search" name="q" type="search" maxLength={80} placeholder="League, team or city" /><button aria-label="Search leagues"><ArrowRight /></button></form>
    </div></section>
    <section className="wrap feature-section">
      <div className="section-line"><h2>Around the leagues</h2><Link href="/leagues" className="text-action">Full directory <ArrowUpRight /></Link></div>
      {game?.scheduledAt && <Link className="up-next" href={seasonHref(game.league.slug, game.season.slug, 'schedule', { division: game.division.id })}><span className="kicker">Next tip-off</span><strong>{game.home.name} <small>vs</small> {game.away.name}</strong><span><When iso={game.scheduledAt} timeZone={game.league.timeZone} /> · {game.league.name}</span><ArrowRight /></Link>}
      {directory ? <LeagueShowcase leagues={directory.items.slice(0, 6)} /> : <p className="empty-line">League listings are temporarily unavailable.</p>}
    </section>
    <section className="organizers" id="how-it-works"><div className="wrap feature-section">
      <p className="kicker">For organizers</p><div className="section-line"><h2>From roster to results.</h2><a href={signupUrl} className="text-action">Start a league <ArrowUpRight /></a></div>
      <HowItWorks />
    </div></section>
    <section id="faq" className="wrap faq feature-section"><h2>Good to know.</h2><div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
  </main>
}
