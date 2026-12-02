'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import layup from '@/assets/landing/hero-day.webp'
import huddle from '@/assets/landing/huddle.webp'
import outdoor from '@/assets/landing/outdoor.webp'

const frames = [
  { image: layup, name: 'Above the rim', alt: 'A player extends the ball toward the rim in a sunlit gym.', position: '74% 40%' },
  { image: huddle, name: 'Inside the huddle', alt: 'A coach and players lean in during a timeout.', position: '50% 45%' },
  { image: outdoor, name: 'Last light', alt: 'A jumper goes up on the outdoor court at sunset.', position: '50% 46%' },
]

export function Courtside() {
  const [index, setIndex] = useState(0)
  const frame = frames[index]
  return <figure className="courtside">
    <div className="court-photo"><Image key={frame.name} src={frame.image} alt={frame.alt} fill preload={index === 0} sizes="(max-width: 700px) 100vw, 55vw" quality={85} style={{ objectFit: 'cover', objectPosition: frame.position }} /></div>
    <figcaption><span className="frame-count">{String(index + 1).padStart(2, '0')} / {String(frames.length).padStart(2, '0')}</span><span className="frame-name" aria-live="polite">{frame.name}</span>
      <button type="button" aria-label="Previous courtside photo" onClick={() => setIndex((index + frames.length - 1) % frames.length)}><ArrowLeft /></button>
      <button type="button" aria-label="Next courtside photo" onClick={() => setIndex((index + 1) % frames.length)}><ArrowRight /></button>
    </figcaption>
  </figure>
}
