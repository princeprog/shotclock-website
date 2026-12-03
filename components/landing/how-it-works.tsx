import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { signupUrl } from '@/lib/site'
import organizer from '@/assets/landing/organizer.webp'
import scorer from '@/assets/landing/scorer.webp'

const tools = [
  {
    title: 'Plan your season',
    copy: 'Register teams, build divisions and schedule games around venues and team availability.',
    image: organizer,
    alt: 'An organizer checking the schedule on a tablet.',
  },
  {
    title: 'Run the scorer’s table',
    copy: 'Track player statistics, record plays and publish final scores from the courtside app.',
    image: scorer,
    alt: 'A volunteer recording the game courtside.',
  },
]

export function HowItWorks() {
  return (
    <div className="feature-pair">
      {tools.map((tool) => (
        <Card key={tool.title} className="product-feature">
          <CardHeader>
            <CardTitle>
              <h3>
                <a href={signupUrl}>
                  {tool.title} <ArrowUpRight size={18} />
                </a>
              </h3>
            </CardTitle>
          </CardHeader>
          <div className="feature-image">
            <Image
              src={tool.image}
              alt={tool.alt}
              fill
              sizes="(max-width:640px) 45vw, 240px"
              className="object-cover"
            />
          </div>
          <CardContent>
            <CardDescription>{tool.copy}</CardDescription>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
