import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

const questions = [
  [
    'Do fans need an account?',
    'Anyone can browse published leagues, find games, check standings and follow a team on this device.',
  ],
  [
    'Which seasons are public?',
    'Organizers choose which leagues to publish. Visitors can browse active and completed public seasons.',
  ],
  [
    'Can I manage more than one league?',
    'An organization can run several leagues, each with its own divisions, seasons, teams and schedules.',
  ],
  [
    'How are standings calculated?',
    'Final regular-season scores determine the table using the league’s tiebreakers. Forfeits count toward team records.',
  ],
]

export function Faq1() {
  return (
    <section id="faq" className="faq-block">
      <h2>Frequently asked questions</h2>
      <Accordion type="single" collapsible>
        {questions.map(([question, answer]) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="min-h-14">{question}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
