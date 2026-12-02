'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { seasonHref } from '@/lib/routes'
import type { DirectoryLeague } from '@/lib/api'

export function LeagueShowcase({ leagues }: { leagues: DirectoryLeague[] }) {
  const [filter, setFilter] = useState('All')
  const shown = leagues.filter(
    (league) => filter === 'All' || (filter === 'In season') === (league.season.status === 'active'),
  )
  return (
    <>
      {leagues.length > 0 && (
        <div className="filter-bar" aria-label="Filter featured leagues" role="group">
          {['All', 'In season', 'Completed'].map((label) => (
            <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <ul className="league-index">
          {shown.map((league) => (
            <li key={league.slug}>
              <Link href={seasonHref(league.slug, league.season.slug)}>
                <span className="league-index-name">{league.name}</span>
                <span>{league.season.name}</span>
                <span>{league.location ?? league.organization}</span>
                <ArrowUpRight />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-line">
          {leagues.length
            ? 'No featured leagues match this filter.'
            : 'Published leagues will appear here when their seasons open.'}
        </p>
      )}
    </>
  )
}
