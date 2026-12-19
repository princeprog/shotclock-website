import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findLegalDocument, legalDocuments, legalVersion, privacyContact, references } from '@/lib/legal'
import { loginUrl } from '@/lib/site'

type Props = { params: Promise<{ document: string }> }

async function current(params: Props['params']) {
  const document = findLegalDocument((await params).document)
  if (!document) notFound()
  return document
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const document = await current(params)
  return { title: document.title + ' (draft)', description: document.summary, robots: { index: false } }
}

export default async function LegalPage({ params }: Props) {
  const document = await current(params)
  const contact = privacyContact(process.env.PRIVACY_CONTACT_EMAIL)
  return (
    <main className="wrap grid items-start gap-10 py-10 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-14 md:py-16">
      <nav aria-label="Legal documents" className="order-last border-t pt-5 md:order-first md:border-none md:pt-0">
        <p className="mb-3 text-sm font-semibold">Legal and privacy</p>
        <ul className="space-y-1">
          {legalDocuments.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={'/legal/' + slug} aria-current={slug === document.slug ? 'page' : undefined}
                className="block rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:text-foreground">
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <article className="min-w-0 max-w-[68ch]">
        <header className="space-y-4 border-b pb-7">
          <p className="text-sm font-medium text-muted-foreground">Philippines · Version {legalVersion}</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{document.title}</h1>
          <p className="text-lg leading-relaxed text-pretty">{document.summary}</p>
          <p className="rounded-lg bg-[var(--orange-wash)] px-4 py-3 text-sm leading-relaxed text-[var(--orange-ink)]">
            <strong>Draft for review.</strong> This text awaits Philippine legal review and confirmation of the operator’s identity, privacy contacts and processing arrangements.
          </p>
        </header>
        {document.sections.map(([title, body]) => (
          <section key={title} className="mt-8 space-y-2">
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="leading-7 text-pretty">{body}</p>
          </section>
        ))}
        <section className="mt-9 space-y-3 border-y py-6">
          <h2 className="text-xl font-semibold">Need help with your information?</h2>
          <p className="leading-7">Contact your league organizer through the channel you used to register.{' '}
            {contact && <>For operator privacy questions, contact <a className="underline wrap-anywhere" href={'mailto:' + contact}>{contact}</a>. </>}
            Keep identity documents out of messages.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
            <a className="py-2 underline" href={new URL('/privacy', loginUrl).href}>Open privacy requests in Shotclock</a>
            {document.slug !== 'requests' && <Link className="py-2 underline" href="/legal/requests">How to make a request</Link>}
          </div>
        </section>
        <section className="mt-7">
          <h2 className="mb-2 font-semibold">Philippine privacy resources</h2>
          <ul>
            {document.sources.map((source) => {
              const [label, href] = references[source]
              return <li key={source}><a className="inline-block py-2 text-sm underline" href={href}>{label}</a></li>
            })}
          </ul>
        </section>
      </article>
    </main>
  )
}
