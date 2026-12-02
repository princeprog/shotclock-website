'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import organizer from '@/assets/landing/organizer.webp'
import youth from '@/assets/landing/youth.webp'
import scorer from '@/assets/landing/scorer.webp'
import fans from '@/assets/landing/fans.webp'

const steps = [
  { title: 'Build your roster', detail: 'Set up a season, choose divisions and register teams and players.', image: organizer, alt: 'An organizer checking a tablet beside the court.' },
  { title: 'Set the schedule', detail: 'Generate a round robin and playoffs around venues, rest days and team availability.', image: youth, alt: 'Two youth teams meeting on the court.' },
  { title: 'Work the table', detail: 'Record plays live or enter the final score. Results feed the standings and team statistics.', image: scorer, alt: 'A volunteer keeping score on a laptop.' },
  { title: 'Publish the season', detail: 'Give families one link for tip-off times, results and standings in your published league.', image: fans, alt: 'Families following a game from the bleachers.' },
]
export function HowItWorks() {
  const [active, setActive] = useState(0)
  return <div className="playbook">
    <div className="playbook-photo"><Image src={steps[active].image} alt={steps[active].alt} fill sizes="(max-width:700px) 92vw, 42vw" className="object-cover" /></div>
    <div>{steps.map((step, i) => <div className="playbook-step" key={step.title}>
      <h3><button type="button" aria-expanded={active === i} aria-controls={`step-${i}`} onClick={() => setActive(i)}>
        <span className="index">0{i + 1}</span>{step.title}{active === i ? <Minus /> : <Plus />}</button></h3>
      <p hidden={active !== i} id={`step-${i}`}>{step.detail}</p>
    </div>)}</div>
  </div>
}
