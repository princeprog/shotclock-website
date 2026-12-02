'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type ReactNode } from 'react'
import { ArrowUpRight, CalendarDays, ListOrdered, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { When } from '@/components/when'
import { seasonHref } from '@/lib/routes'
import type { DirectoryLeague, Game, StandingRow } from '@/lib/api'
import outdoor from '@/assets/landing/outdoor.webp'
import huddle from '@/assets/landing/huddle.webp'
import gym from '@/assets/landing/hero-day.webp'

const views = [
  {
    title: 'Game results',
    text: 'Final scores from the scorer’s table.',
    icon: Trophy,
    image: outdoor,
    alt: 'Evening light across an outdoor basketball court.',
  },
  {
    title: 'Division standings',
    text: 'The table after the latest games.',
    icon: ListOrdered,
    image: huddle,
    alt: 'A team gathers around its coach.',
  },
  {
    title: 'Upcoming games',
    text: 'Tip-off times and venues for your team.',
    icon: CalendarDays,
    image: gym,
    alt: 'A player rises toward the basket.',
  },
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
    <div className="hero-preview">
      <div className="preview-window" id="season-preview">
        <div className="preview-photo">
          <Image
            src={selected.image}
            alt={selected.alt}
            fill
            preload={index === 0}
            sizes="(max-width: 640px) 95vw, 530px"
            quality={85}
            className="object-cover"
          />
        </div>
        <div className="preview-sheet">
          <div className="preview-meta">
            <Badge variant="secondary">{selected.title}</Badge>
            {division && <span>{division}</span>}
          </div>
          <h2>{league?.name ?? 'League preview'}</h2>
          {league && <p className="preview-season">{league.season.name}</p>}
          {content}
          <Link className="inline-action" href={href}>
            {league
              ? index === 1
                ? 'Full standings'
                : index === 0
                  ? 'All results'
                  : 'View schedule'
              : 'Explore leagues'}{' '}
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
      <div className="preview-choices" role="group" aria-label="Choose season preview">
        {views.map((view, i) => (
          <button
            key={view.title}
            type="button"
            aria-pressed={index === i}
            aria-controls="season-preview"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setIndex(i)
            }}
            onClick={() => setIndex(i)}
          >
            <span className="choice-icon">
              <view.icon size={17} />
            </span>
            <span>
              <strong>{view.title}</strong>
              <small>{view.text}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
