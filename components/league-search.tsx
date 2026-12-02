import { ArrowRight, Search } from 'lucide-react'

export function LeagueSearch({ query = '' }: { query?: string }) {
  return (
    <form action="/leagues" role="search" className="league-search">
      <label htmlFor="league-search" className="sr-only">League, team or city</label>
      <Search aria-hidden="true" />
      <input id="league-search" name="q" type="search" defaultValue={query} maxLength={80} placeholder="League, team or city" />
      <button aria-label="Search leagues"><ArrowRight aria-hidden="true" /></button>
    </form>
  )
}
