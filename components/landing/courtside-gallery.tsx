'use client'

import Image from 'next/image'
import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  Pause,
  Play,
  Trophy,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import type { Team } from '@/lib/api'
import { initials } from '@/lib/format'
import gym from '@/assets/landing/gym.webp'
import game from '@/assets/landing/hero.webp'
import huddle from '@/assets/landing/huddle.webp'
import outdoor from '@/assets/landing/outdoor.webp'
import youth from '@/assets/landing/youth.webp'
import fans from '@/assets/landing/fans.webp'
import table from '@/assets/landing/scorer.webp'
import layup from '@/assets/landing/hero-day.webp'

const photos = [
  { src: gym, alt: 'A basketball on the hardwood beneath an empty hoop.', ratio: 0.93, position: '50% 65%' },
  {
    src: game,
    alt: 'A player rises for a one-handed finish under the arena lights.',
    ratio: 0.65,
    position: '75% 35%',
  },
  { src: huddle, alt: 'A coach talks to a team during a timeout.', ratio: 0.93, position: '54% 45%' },
  { src: outdoor, alt: 'Players contest a shot in the evening sun.', ratio: 0.8, position: '50% 48%' },
  { src: youth, alt: 'A guard drives past a defender in a youth game.', ratio: 0.96, position: '50% 48%' },
  { src: fans, alt: 'Spectators watch from the bleachers.', ratio: 0.72, position: '46% 48%' },
  { src: table, alt: 'A volunteer keeps score from courtside.', ratio: 0.91, position: '50% 50%' },
  { src: layup, alt: 'A player stretches toward the basket in a sunlit gym.', ratio: 0.78, position: '76% 40%' },
]
const features = [
  { name: 'Schedules', icon: CalendarDays },
  { name: 'Standings', icon: Trophy },
  { name: 'Team rosters', icon: Users },
  { name: 'Game results', icon: ClipboardList },
  { name: 'Player stats', icon: ChartNoAxesColumnIncreasing },
]
// Covering a tall card with a landscape photo requires more source pixels than the visible width.
function imageSizes(photo: (typeof photos)[number]) {
  const scale = Math.max(1, photo.src.width / photo.src.height / photo.ratio)
  return `(max-width: 600px) ${Math.ceil(58 * scale)}vw, (max-width: 960px) ${Math.ceil(34 * scale)}vw, ${Math.ceil(20 * scale)}vw`
}

const motionQuery = '(prefers-reduced-motion: reduce)'
function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(motionQuery)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}
const readMotion = () => window.matchMedia(motionQuery).matches
const serverMotion = () => true

export function CourtsideGallery({ teams }: { teams: Team[] }) {
  const [api, setApi] = useState<CarouselApi>()
  const reduceMotion = useSyncExternalStore(subscribeMotion, readMotion, serverMotion)
  const [paused, setPaused] = useState(false)
  const playing = !reduceMotion && !paused

  useEffect(() => {
    if (!api || !playing) return
    const timer = window.setInterval(() => {
      if (!document.hidden) api.scrollNext()
    }, 5500)
    const stopOnDrag = () => setPaused(true)
    api.on('pointerDown', stopOnDrag)
    return () => {
      window.clearInterval(timer)
      api.off('pointerDown', stopOnDrag)
    }
  }, [api, playing])

  function step(direction: 'next' | 'previous') {
    setPaused(true)
    if (direction === 'next') api?.scrollNext(reduceMotion)
    else api?.scrollPrev(reduceMotion)
  }

  const marks = teams.length
    ? teams.map((team) => (
        <li key={team.id}>
          <span className="team-initials" aria-hidden="true">
            {initials(team.name, team.abbreviation)}
          </span>
          {team.name}
        </li>
      ))
    : features.map(({ name, icon: Icon }) => (
        <li key={name}>
          <Icon aria-hidden="true" />
          {name}
        </li>
      ))

  return (
    <div className="courtside-gallery" data-playing={playing}>
      <div className="team-marquee">
        <div className="team-marquee-track">
          <ul aria-label={teams.length ? 'Teams in the featured division' : 'League features'}>{marks}</ul>
          <ul aria-hidden="true">{marks}</ul>
        </div>
      </div>
      <Carousel
        setApi={setApi}
        opts={{ align: 'start', loop: true, breakpoints: { [motionQuery]: { duration: 0 } } }}
        aria-label="Courtside photos"
        className="hero-filmstrip"
      >
        <CarouselContent className="filmstrip-track">
          {photos.map((photo, i) => (
            <CarouselItem key={photo.src.src} className="filmstrip-slide" aria-label={`${i + 1} of ${photos.length}`}>
              <div className="filmstrip-photo" style={{ aspectRatio: photo.ratio }}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={imageSizes(photo)}
                  draggable={false}
                  className="object-cover"
                  style={{ objectPosition: photo.position }}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="filmstrip-actions" role="group" aria-label="Gallery controls">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Previous photo"
            onClick={() => step('previous')}
          >
            <ArrowLeft />
          </Button>
          {!reduceMotion && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={playing ? 'Pause gallery motion' : 'Play gallery motion'}
              onClick={() => setPaused(!paused)}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
          )}
          <Button type="button" size="icon" variant="ghost" aria-label="Next photo" onClick={() => step('next')}>
            <ArrowRight />
          </Button>
        </div>
      </Carousel>
    </div>
  )
}
