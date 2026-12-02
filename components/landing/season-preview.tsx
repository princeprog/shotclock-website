'use client'

import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { When } from '@/components/when'
import { seasonHref } from '@/lib/routes'
import type { DirectoryLeague, Game, StandingRow } from '@/lib/api'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverDescription,
} from '@/components/ui/popover'

const views = [
  { title: 'Game results', label: 'Results' },
  { title: 'Division standings', label: 'Standings' },
  { title: 'Upcoming games', label: 'Schedule' },
] as const

type PreviewProps = {
  league?: DirectoryLeague
  result?: Game
  fixture?: Game
  leaders: Pick<StandingRow, 'rank' | 'team' | 'wins' | 'losses'>[]
  division?: string
  directoryAvailable: boolean
  gamesAvailable: boolean
  standingsAvailable: boolean
}

export function SeasonPreview({
  league,
  result,
  fixture,
  leaders,
  division,
  directoryAvailable,
  gamesAvailable,
  standingsAvailable,
}: PreviewProps) {
  const [index, setIndex] = useState(0)
  const selected = views[index]
  const game = index === 0 ? result : fixture
  const section = index === 1 ? 'standings' : 'schedule'
  const href = league
    ? seasonHref(league.slug, league.season.slug, section, { view: index === 0 ? 'results' : undefined })
    : '/leagues'

  const available = directoryAvailable && (index === 1 ? standingsAvailable : gamesAvailable)
  let content: ReactNode
  if (!available || !league) {
    content = (
      <p className="preview-note">
        {available ? 'Published seasons will appear here.' : 'Season details are temporarily unavailable.'}
      </p>
    )
  } else if (index === 1) {
    content = leaders.length ? (
      <ol className="preview-rows">
        {leaders.map((row) => (
          <li key={row.team.id}>
            <span>
              <small>{row.rank}</small>
              {row.team.name}
            </span>
            <b>
              {row.wins}–{row.losses}
            </b>
          </li>
        ))}
      </ol>
    ) : (
      <p className="preview-note">Standings appear once teams register.</p>
    )
  } else if (game) {
    content = (
      <>
        <div className="preview-rows">
          {[game.home, game.away].map((side, i) => (
            <div key={i}>
              <span>{side.name}</span>
              {index === 0 && <b>{side.score ?? '–'}</b>}
            </div>
          ))}
        </div>
        <p className="preview-note">
          {game.scheduledAt && <When iso={game.scheduledAt} timeZone={league.timeZone} />}
          {game.scheduledAt && game.venue && ' · '}
          {game.venue?.name}
        </p>
      </>
    )
  } else {
    content = (
      <p className="preview-note">
        {index === 0 ? 'The first final score will appear here.' : 'No upcoming games scheduled in this division.'}
      </p>
    )
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="secondary"
          size="sm"
          aria-label={league ? `Preview ${league.name}` : 'Preview a season'}
          className="season-pill"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-current" />
          <span className="truncate">{league ? `Preview ${league.name}` : 'Explore the season preview'}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-labelledby="preview-title"
        align="center"
        sideOffset={8}
        collisionPadding={12}
        className="season-popover"
      >
        <PopoverHeader>
          <PopoverTitle id="preview-title">{league?.name ?? 'Season preview'}</PopoverTitle>
          {league && (
            <PopoverDescription>{[league.season.name, division].filter(Boolean).join(' · ')}</PopoverDescription>
          )}
        </PopoverHeader>
        <div className="preview-switcher" role="group" aria-label="Choose season preview">
          {views.map((view, i) => (
            <button
              key={view.label}
              type="button"
              aria-pressed={index === i}
              aria-controls="season-preview"
              onClick={() => setIndex(i)}
            >
              {view.label}
            </button>
          ))}
        </div>
        <div className="preview-sheet" id="season-preview">
          <div aria-live="polite" aria-atomic="true">
            <h3>{selected.title}</h3>
            {content}
          </div>
          <Link className="inline-action" href={href}>
            {league
              ? index === 1
                ? 'Full standings'
                : index === 0
                  ? 'All results'
                  : 'View schedule'
              : 'Explore leagues'}
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}
