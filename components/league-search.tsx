import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function LeagueSearch({ query = '' }: { query?: string }) {
  return (
    <form action="/leagues" role="search" className="league-search">
      <label htmlFor="league-search" className="sr-only">
        League, team or city
      </label>
      <div>
        <Search aria-hidden="true" size={16} />
        <Input
          id="league-search"
          type="search"
          name="q"
          defaultValue={query}
          maxLength={80}
          placeholder="League, team or city"
        />
      </div>
      <Button type="submit">Search</Button>
    </form>
  )
}
